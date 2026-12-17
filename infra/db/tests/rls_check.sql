-- Verifies Row-Level Security. Everything runs in a transaction that is rolled back.
-- Run: docker exec -i centralis-db-test psql -U postgres -d centralis -v ON_ERROR_STOP=1 < tests/rls_check.sql
BEGIN;

INSERT INTO users (id, email, full_name, password_hash) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'a@uce.edu.ec', 'User A', 'x'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@uce.edu.ec', 'User B', 'x');
INSERT INTO documents (owner_id, title, file_name, size_bytes) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'Doc A', 'a.pdf', 100),
  ('00000000-0000-0000-0000-0000000000b2', 'Doc B', 'b.pdf', 200);

SET LOCAL ROLE centralis_app;

-- User A
SELECT set_config('app.current_user_id', '00000000-0000-0000-0000-0000000000a1', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM documents) <> 1 OR (SELECT count(*) FROM users) <> 1
     OR (SELECT count(*) FROM quotas) <> 1 THEN
    RAISE EXCEPTION 'FAIL: user A can see rows that are not theirs';
  END IF;
  RAISE NOTICE 'PASS: user A only sees their own rows';

  BEGIN
    INSERT INTO documents (owner_id, title, file_name, size_bytes)
    VALUES ('00000000-0000-0000-0000-0000000000b2', 'Hack', 'h.pdf', 1);
    RAISE EXCEPTION 'FAIL: user A inserted a row for user B';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'PASS: user A cannot insert rows owned by user B';
  END;
END
$$;

-- User B
SELECT set_config('app.current_user_id', '00000000-0000-0000-0000-0000000000b2', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM documents WHERE title = 'Doc A') <> 0
     OR (SELECT count(*) FROM documents) <> 1 THEN
    RAISE EXCEPTION 'FAIL: user B can see user A documents';
  END IF;
  RAISE NOTICE 'PASS: user B only sees their own documents';
END
$$;

-- No user set: nothing is visible
SELECT set_config('app.current_user_id', '', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM documents) <> 0 THEN
    RAISE EXCEPTION 'FAIL: rows are visible without a current user';
  END IF;
  RAISE NOTICE 'PASS: no current user means no rows';
END
$$;

-- Registration and login functions
DO $$
DECLARE new_id uuid;
BEGIN
  new_id := register_user('Carla@UCE.edu.ec', 'Carla', 'hash');
  IF (SELECT id FROM find_user_for_login('carla@uce.edu.ec')) <> new_id THEN
    RAISE EXCEPTION 'FAIL: login lookup did not return the registered user';
  END IF;
  RAISE NOTICE 'PASS: register_user and find_user_for_login work';
END
$$;

ROLLBACK;
