-- CENT-78: Expose user role in login lookup and seed admin capability
DROP FUNCTION IF EXISTS find_user_for_login(text);

CREATE FUNCTION find_user_for_login(p_email text)
RETURNS TABLE (id uuid, email text, full_name text, password_hash text, role text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT u.id, u.email, u.full_name, u.password_hash, u.role FROM users u WHERE u.email = lower(p_email) AND u.deleted_at IS NULL $$;

REVOKE ALL ON FUNCTION find_user_for_login(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION find_user_for_login(text) TO centralis_app;