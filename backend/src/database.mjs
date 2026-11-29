import pg from 'pg';

export function createPool(databaseUrl) {
  const pool = new pg.Pool({
    connectionString: databaseUrl,
    max: 10, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000,
    statement_timeout: 10000,
  });
  pool.on('error', () => console.error('database_pool_error'));
  return pool;
}

export function createRepository(db) {
  return {
    async publishedContent() {
      const { rows } = await db.query(`SELECT v.version, v.payload
        FROM site_publication p JOIN content_versions v ON v.version = p.version
        WHERE p.singleton = true AND v.published_at IS NOT NULL`);
      if (!rows.length) throw new Error('No published content');
      return rows[0];
    },
    async ready() {
      const { rows } = await db.query("SELECT version FROM schema_migrations WHERE version = '001_foundation.sql'");
      if (!rows.length) throw new Error('Migrations required');
      await this.publishedContent();
    },
  };
}
