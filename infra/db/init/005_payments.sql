-- CENT-237: sandbox payments. Access is filtered by user_id in the API, because the
-- provider webhook has no logged-in user.
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  provider TEXT NOT NULL,
  provider_session_id TEXT NOT NULL UNIQUE,
  provider_payment_id TEXT,
  plan_id TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'PAID', 'REFUNDED')),
  receipt_id UUID UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ
);
GRANT SELECT, INSERT, UPDATE ON payments TO centralis_app;
