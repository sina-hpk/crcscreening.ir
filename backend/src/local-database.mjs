import { PGlite } from '@electric-sql/pglite';

export async function openLocalDatabase(directory) {
  const pg = new PGlite(directory);
  await pg.waitReady;
  return {
    // Match node-postgres' simple-query behavior for transactional migrations.
    query: async (sql, params) => params ? pg.query(sql, params) : (await pg.exec(sql)).at(-1),
    close: () => pg.close(),
  };
}
