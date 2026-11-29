CREATE TABLE content_versions (
  version text PRIMARY KEY CHECK (length(version) BETWEEN 1 AND 100),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

CREATE TABLE site_publication (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  version text NOT NULL REFERENCES content_versions(version),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION protect_published_content() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.published_at IS NOT NULL THEN
    RAISE EXCEPTION 'Published content is immutable; create a new version';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER content_versions_immutable
BEFORE UPDATE OR DELETE ON content_versions
FOR EACH ROW EXECUTE FUNCTION protect_published_content();

CREATE FUNCTION require_published_content() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM content_versions WHERE version = NEW.version AND published_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Publication must reference a published version';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER site_publication_published
BEFORE INSERT OR UPDATE ON site_publication
FOR EACH ROW EXECUTE FUNCTION require_published_content();

-- No patient records are accepted by this foundation API. Identity and health
-- tables will be migrated together with authenticated, authorized endpoints.
