import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { questionsData } from '../../src/data/questionsData.js';
import { resultsData } from '../../src/data/resultsData.js';
import { ruleParameters } from '../../src/domain/ruleParameters.js';

export function baselineContent() {
  return {
    schemaVersion: 1, engineVersion: ruleParameters.version,
    defaultLanguage: 'fa', enabledLanguages: ['fa'],
    questions: questionsData, results: resultsData, parameters: ruleParameters,
  };
}

// db must be one dedicated client for the complete transaction.
export async function migrate(db, directory = new URL('../migrations/', import.meta.url)) {
  await db.query('BEGIN');
  try {
    await db.query('SELECT pg_advisory_xact_lock(62472801)');
    await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version text PRIMARY KEY, checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
    const files = (await readdir(directory)).filter(name => /^\d+_.*\.sql$/.test(name)).sort();
    for (const name of files) {
      const sql = await readFile(new URL(name, directory), 'utf8');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const { rows } = await db.query('SELECT checksum FROM schema_migrations WHERE version = $1', [name]);
      if (rows.length) {
        if (rows[0].checksum !== checksum) throw new Error(`Migration checksum mismatch: ${name}`);
        continue;
      }
      await db.query(sql);
      await db.query('INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2)', [name, checksum]);
    }
    const content = JSON.stringify(baselineContent());
    const { rows } = await db.query('SELECT payload = $2::jsonb AS matches FROM content_versions WHERE version = $1', [ruleParameters.version, content]);
    if (rows.length && !rows[0].matches) throw new Error('Content changed without a new version');
    if (!rows.length) {
      await db.query('INSERT INTO content_versions (version, payload, published_at) VALUES ($1, $2, now())', [ruleParameters.version, content]);
    }
    await db.query('INSERT INTO site_publication (singleton, version) VALUES (true, $1) ON CONFLICT (singleton) DO NOTHING', [ruleParameters.version]);
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  }
}
