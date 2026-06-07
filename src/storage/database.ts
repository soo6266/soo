import * as SQLite from 'expo-sqlite';

import { CREATE_TABLE_STATEMENTS, DATABASE_NAME, SCHEMA_VERSION } from './schema';

type AppDatabase = SQLite.SQLiteDatabase;

let databasePromise: Promise<AppDatabase> | undefined;
let initializePromise: Promise<AppDatabase> | undefined;

async function runSchemaAsync(database: AppDatabase) {
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.withTransactionAsync(async () => {
    for (const statement of CREATE_TABLE_STATEMENTS) {
      await database.execAsync(statement);
    }
    await database.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  });
}

export async function getAppDatabaseAsync() {
  databasePromise ??= SQLite.openDatabaseAsync(DATABASE_NAME);
  return databasePromise;
}

export async function initializeAppDatabase() {
  initializePromise ??= getAppDatabaseAsync().then(async (database) => {
    await runSchemaAsync(database);
    return database;
  });

  return initializePromise;
}
