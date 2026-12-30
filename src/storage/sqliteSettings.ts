import * as SQLite from 'expo-sqlite';

export interface SettingsRow {
  key: string;
  value: string;
}

const DATABASE_NAME = 'cadence.db';
const TABLE_NAME = 'settings';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME)
      .then(async (database) => {
        await database.execAsync(`
          CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
            key TEXT PRIMARY KEY NOT NULL,
            value TEXT NOT NULL
          )
        `);
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }
  return databasePromise;
}

export async function listSettingsRows(): Promise<SettingsRow[]> {
  const database = await getDatabase();
  return database.getAllAsync<SettingsRow>(
    `SELECT key, value FROM ${TABLE_NAME} ORDER BY key`,
  );
}

export async function getSettingsValue(key: string): Promise<string | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    `SELECT value FROM ${TABLE_NAME} WHERE key = ?`,
    [key],
  );
  return row?.value ?? null;
}

export async function setSettingsValue(
  key: string,
  value: string,
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO ${TABLE_NAME} (key, value) VALUES (?, ?)`,
    [key, value],
  );
}

export async function replaceSettingsRows(
  rows: ReadonlyArray<SettingsRow>,
): Promise<void> {
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync(`DELETE FROM ${TABLE_NAME}`);
    for (const row of rows) {
      await database.runAsync(
        `INSERT INTO ${TABLE_NAME} (key, value) VALUES (?, ?)`,
        [row.key, row.value],
      );
    }
  });
}

export async function clearSettingsRows(): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(`DELETE FROM ${TABLE_NAME}`);
}
