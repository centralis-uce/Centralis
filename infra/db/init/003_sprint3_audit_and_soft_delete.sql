-- CENT-77: Audit fields (created_by, updated_by, updated_at) and soft-delete (deleted_at, status='DELETED')

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'STUDENT'
    CHECK (role IN ('STUDENT', 'ADMIN')),
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'INACTIVE', 'DELETED')),
  ADD COLUMN IF NOT EXISTS created_by uuid,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_by uuid,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

ALTER TABLE subjects
  ADD COLUMN IF NOT EXISTS code text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'DELETED')),
  ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES users (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES users (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

UPDATE subjects SET created_by = owner_id, updated_by = owner_id WHERE created_by IS NULL;

ALTER TABLE documents DROP CONSTRAINT IF EXISTS documents_status_check;
ALTER TABLE documents
  ADD CONSTRAINT documents_status_check
    CHECK (status IN ('UPLOADED', 'PROCESSING', 'READY', 'FAILED', 'DELETED')),
  ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES users (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES users (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

UPDATE documents SET created_by = owner_id, updated_by = owner_id WHERE created_by IS NULL;

CREATE INDEX IF NOT EXISTS idx_documents_active ON documents (owner_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subjects_active ON subjects (owner_id, status) WHERE deleted_at IS NULL;

-- Automatic audit trigger on UPDATE
CREATE OR REPLACE FUNCTION touch_audit_columns() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  IF app_current_user_id() IS NOT NULL THEN
    NEW.updated_by := app_current_user_id();
  END IF;
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS trg_users_audit ON users;
CREATE TRIGGER trg_users_audit BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION touch_audit_columns();

DROP TRIGGER IF EXISTS trg_subjects_audit ON subjects;
CREATE TRIGGER trg_subjects_audit BEFORE UPDATE ON subjects
  FOR EACH ROW EXECUTE FUNCTION touch_audit_columns();

DROP TRIGGER IF EXISTS trg_documents_audit ON documents;
CREATE TRIGGER trg_documents_audit BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION touch_audit_columns();
