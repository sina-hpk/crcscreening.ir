CREATE TABLE accounts (
 id uuid PRIMARY KEY, phone_key text NOT NULL, password_hash text NOT NULL,
 encrypted text NOT NULL, roles jsonb NOT NULL DEFAULT '["user"]',
 failures integer NOT NULL DEFAULT 0, locked boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz
);
CREATE UNIQUE INDEX accounts_active_phone ON accounts(phone_key) WHERE deleted_at IS NULL;
CREATE TABLE login_sessions (
 token_hash text PRIMARY KEY, user_id uuid REFERENCES accounts(id), csrf text NOT NULL,
 expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE records (
 id uuid PRIMARY KEY, kind text NOT NULL, owner_id uuid REFERENCES accounts(id),
 guest_hash text, member_id uuid, encrypted text NOT NULL,
 revision integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz,
 CHECK (kind IN ('screening','member','attachment','reminder','export'))
);
CREATE INDEX records_owner ON records(owner_id,kind,created_at DESC);
CREATE TABLE platform_versions (
 id uuid PRIMARY KEY, payload jsonb NOT NULL, created_by uuid REFERENCES accounts(id),
 created_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz, test_report jsonb
);
CREATE TABLE platform_settings (id integer PRIMARY KEY CHECK(id=1), active_version uuid REFERENCES platform_versions(id));
CREATE TABLE audit_log (
 id uuid PRIMARY KEY, actor_id uuid REFERENCES accounts(id), action text NOT NULL,
 subject_id text, detail jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_created ON audit_log(created_at DESC);
CREATE TABLE analytics (
 id uuid PRIMARY KEY, visitor text NOT NULL, user_id uuid REFERENCES accounts(id),
 event text NOT NULL, page text NOT NULL, question text, language text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX analytics_created ON analytics(created_at DESC);
CREATE TRIGGER platform_versions_immutable BEFORE UPDATE OR DELETE ON platform_versions
 FOR EACH ROW EXECUTE FUNCTION protect_published_content();
