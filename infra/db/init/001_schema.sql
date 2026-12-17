-- CENT-47: relational schema (users, subjects, documents, quotas)

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE
                CHECK (email = lower(email) AND email ~ '^[^@\s]+@uce\.edu\.ec$'),
  full_name     text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE subjects (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id   uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, name)
);

CREATE TABLE documents (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id   uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects (id) ON DELETE SET NULL,
  title      text NOT NULL,
  file_name  text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  status     text NOT NULL DEFAULT 'UPLOADED'
             CHECK (status IN ('UPLOADED', 'PROCESSING', 'READY', 'FAILED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE quotas (
  user_id        uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  max_documents  integer NOT NULL DEFAULT 20 CHECK (max_documents >= 0),
  max_bytes      bigint  NOT NULL DEFAULT 104857600 CHECK (max_bytes >= 0),
  used_documents integer NOT NULL DEFAULT 0 CHECK (used_documents >= 0),
  used_bytes     bigint  NOT NULL DEFAULT 0 CHECK (used_bytes >= 0),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_subjects_owner  ON subjects (owner_id);
CREATE INDEX idx_documents_owner ON documents (owner_id);
CREATE INDEX idx_documents_subject ON documents (subject_id);

-- Every new user gets a default quota row (runs as the table owner, bypassing RLS).
CREATE FUNCTION create_quota_for_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO quotas (user_id) VALUES (NEW.id);
  RETURN NEW;
END
$$;

CREATE TRIGGER users_create_quota
  AFTER INSERT ON users
  FOR EACH ROW EXECUTE FUNCTION create_quota_for_new_user();
