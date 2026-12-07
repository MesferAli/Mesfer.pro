-- Development schema only. Replit Publish manages production schema changes.
CREATE TABLE IF NOT EXISTS market_studies (
  id text PRIMARY KEY,
  phase text NOT NULL CHECK (phase IN ('pilot','final','test')),
  collection_open boolean NOT NULL DEFAULT false,
  privacy_reviewed boolean NOT NULL DEFAULT false,
  contact_verified boolean NOT NULL DEFAULT false,
  retention_verified boolean NOT NULL DEFAULT false,
  delete_after timestamptz,
  report_published_at timestamptz,
  CHECK (phase <> 'pilot' OR delete_after IS NOT NULL),
  CHECK (phase <> 'test' OR delete_after IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS market_invites (
  study_id text NOT NULL REFERENCES market_studies(id) ON DELETE CASCADE,
  digest char(64) NOT NULL,
  used boolean NOT NULL DEFAULT false,
  PRIMARY KEY (study_id,digest)
);
CREATE TABLE IF NOT EXISTS market_responses (
  id uuid PRIMARY KEY,
  study_id text NOT NULL REFERENCES market_studies(id) ON DELETE CASCADE,
  consent boolean NOT NULL CHECK (consent),
  answers jsonb NOT NULL,
  received_on date NOT NULL DEFAULT CURRENT_DATE
);
-- No response id, timestamp, IP or identity is stored with invitation digests.
CREATE TABLE IF NOT EXISTS market_invitation_material (
  study_id text PRIMARY KEY REFERENCES market_studies(id) ON DELETE CASCADE,
  encrypted_bundle text NOT NULL
);
CREATE TABLE IF NOT EXISTS market_rate_limits (
  scope text PRIMARY KEY,
  window_started timestamptz NOT NULL DEFAULT now(),
  requests integer NOT NULL DEFAULT 1
);
