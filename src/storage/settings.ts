import { getAppDatabaseAsync } from './database';
import { nowIsoString } from './schema';

export async function loadAppSetting(key: string): Promise<string | null> {
  const database = await getAppDatabaseAsync();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_settings WHERE key = ?',
    key,
  );

  return row?.value ?? null;
}

export async function saveAppSetting(key: string, value: string) {
  const database = await getAppDatabaseAsync();
  const updatedAt = nowIsoString();

  await database.runAsync(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = excluded.updated_at`,
    key,
    value,
    updatedAt,
  );
}
