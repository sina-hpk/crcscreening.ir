import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { migrate } from '../src/migrations.mjs';
import { createRepository } from '../src/database.mjs';
import { createApp } from '../src/app.mjs';
import { evaluateSubmission } from '../src/evaluate.mjs';
import { readConfig } from '../src/config.mjs';

const version = 'foundation-1';
const path = [['1','11'], ['11','2'], ['21','2'], ['23','2'], ['31','4'], ['34','4'], ['41','2'], ['46','2'], ['51','2'], ['61','۱۸']];
const submission = (entries = path) => ({ version, responses: entries.map(([questionId, answer]) => ({ questionId, answer })) });

test('server replays a complete path with the same age-18 outcome as the browser', () => {
  const result = evaluateSubmission(submission());
  assert.equal(result.status, 'complete');
  assert.equal(result.result.result, 'age_19_44_low_risk');
});

test('incomplete path returns the next question, not a guessed result', () => {
  const result = evaluateSubmission(submission(path.slice(0, 3)));
  assert.equal(result.status, 'in_progress');
  assert.equal(result.nextQuestionId, '23');
  assert.equal(result.result, null);
});

test('symptom priority uses the same toggle semantics as the browser', () => {
  assert.equal(evaluateSubmission(submission([['1','4'], ['1','1']])).result, 'emergency_visit');
});

test('skipped steps, injected results, invalid choices, and stale versions are rejected', () => {
  for (const input of [submission([['61', '30']]), submission([['1', '99']]),
    { ...submission(), result: 'under_18' }, { ...submission(), version: 'unknown' },
    submission([...path, ['61','30']]), submission([...path.slice(0, -1), ['61','60']])]) {
    assert.throws(() => evaluateSubmission(input));
  }
});

test('missing database configuration never silently switches to memory', () => {
  assert.throws(() => readConfig({}), /DATABASE_URL/);
  assert.throws(() => readConfig({ DATABASE_URL: 'file:test' }), /PostgreSQL/);
  assert.equal(readConfig({ DATABASE_URL: 'postgres://localhost/test' }).host, '127.0.0.1');
});

test('database migration, immutability, publication, and HTTP contract', async t => {
  const pg = new PGlite();
  // PGlite exposes multi-statement simple queries as exec, unlike node-postgres.
  const db = { query: async (sql, params) => params ? pg.query(sql, params) : (await pg.exec(sql)).at(-1) };
  t.after(() => pg.close());
  await migrate(db);
  await migrate(db); // Idempotent startup; never overwrite published content.
  const repository = createRepository(db);
  await repository.ready();
  const content = await repository.publishedContent();
  assert.equal(content.version, version);
  assert.equal(content.payload.questions['11'].options[1].text, 'بین 18 تا 44 سال');
  await assert.rejects(db.query("UPDATE content_versions SET payload = '{}' WHERE version = $1", [version]), /immutable/);
  await assert.rejects(db.query('DELETE FROM content_versions WHERE version = $1', [version]), /immutable/);
  await db.query("INSERT INTO content_versions(version, payload) VALUES ('draft', '{}')");
  await assert.rejects(db.query("UPDATE site_publication SET version = 'draft'"), /published/);

  const errors = [];
  const app = createApp({ repository, logger: { error: value => errors.push(value) } });
  await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => app.close(resolve)));
  const base = `http://127.0.0.1:${app.address().port}/api/v1`;
  assert.equal((await fetch(`${base}/health/ready`)).status, 200);
  const response = await fetch(`${base}/public/config`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).version, version);
  assert.equal((await fetch(`${base}/public/config`, { headers: { 'If-None-Match': response.headers.get('etag') } })).status, 304);
  const post = (body, headers = { 'Content-Type': 'application/json' }) => fetch(`${base}/screenings/evaluate`, {
    method: 'POST', headers, body,
  });
  const evaluated = await post(JSON.stringify(submission()));
  assert.equal(evaluated.status, 200);
  assert.equal((await evaluated.json()).result.result, 'age_19_44_low_risk');
  assert.equal((await post('{')).status, 400);
  assert.equal((await post('x'.repeat(20000))).status, 413);
  assert.equal((await post('{}', { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post(JSON.stringify(submission([['61','30']])))).status, 422);
  assert.equal((await fetch(`${base}/admin/users`)).status, 404);
  assert.deepEqual(errors, []);
  await db.query('DELETE FROM site_publication');
  assert.equal((await fetch(`${base}/health/ready`)).status, 503);
});
