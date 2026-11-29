ALTER TABLE login_sessions ADD COLUMN role_preview text CHECK(role_preview IN ('user','manager','exporter'));
