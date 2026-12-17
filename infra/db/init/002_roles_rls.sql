-- CENT-47: application role, auth functions and Row-Level Security policies.
-- The API connects with a LOGIN role that is a member of centralis_app and
-- sets app.current_user_id at the start of every transaction.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'centralis_app') THEN
    CREATE ROLE centralis_app NOLOGIN;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO centralis_app;
GRANT SELECT, UPDATE ON users, quotas TO centralis_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON subjects, documents TO centralis_app;

CREATE FUNCTION app_current_user_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid
$$;

-- Registration and login happen before a user id exists, so they go through
-- SECURITY DEFINER functions instead of direct table access.
CREATE FUNCTION register_user(p_email text, p_full_name text, p_password_hash text)
RETURNS uuid LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO users (email, full_name, password_hash)
  VALUES (lower(p_email), p_full_name, p_password_hash)
  RETURNING id
$$;

CREATE FUNCTION find_user_for_login(p_email text)
RETURNS TABLE (id uuid, email text, full_name text, password_hash text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT u.id, u.email, u.full_name, u.password_hash
  FROM users u WHERE u.email = lower(p_email)
$$;

REVOKE ALL ON FUNCTION register_user(text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION find_user_for_login(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION register_user(text, text, text) TO centralis_app;
GRANT EXECUTE ON FUNCTION find_user_for_login(text) TO centralis_app;

-- Row-Level Security: each user only reaches their own rows.
ALTER TABLE users     ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects  ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotas    ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_self_select ON users FOR SELECT TO centralis_app
  USING (id = app_current_user_id());
CREATE POLICY users_self_update ON users FOR UPDATE TO centralis_app
  USING (id = app_current_user_id()) WITH CHECK (id = app_current_user_id());

CREATE POLICY subjects_owner ON subjects FOR ALL TO centralis_app
  USING (owner_id = app_current_user_id())
  WITH CHECK (owner_id = app_current_user_id());

-- A document may only point to a subject the same user can see.
CREATE POLICY documents_owner ON documents FOR ALL TO centralis_app
  USING (owner_id = app_current_user_id())
  WITH CHECK (
    owner_id = app_current_user_id()
    AND (subject_id IS NULL OR EXISTS (SELECT 1 FROM subjects s WHERE s.id = subject_id))
  );

CREATE POLICY quotas_self_select ON quotas FOR SELECT TO centralis_app
  USING (user_id = app_current_user_id());
CREATE POLICY quotas_self_update ON quotas FOR UPDATE TO centralis_app
  USING (user_id = app_current_user_id()) WITH CHECK (user_id = app_current_user_id());
