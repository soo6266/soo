import { getAppDatabaseAsync } from './database';
import { nowIsoString } from './schema';

const SELECTED_SITE_SETTING_KEY = 'selected_site_name';

type SiteNameRow = {
  site_name: string;
};

type AppSettingRow = {
  value: string;
};

export async function loadSiteNames(): Promise<string[]> {
  const database = await getAppDatabaseAsync();
  const rows = await database.getAllAsync<SiteNameRow>(
    `SELECT DISTINCT site_name
     FROM board_drafts
     WHERE site_name IS NOT NULL AND TRIM(site_name) != ''
     ORDER BY updated_at DESC`,
  );

  return rows.map((row) => row.site_name);
}

export async function loadSelectedSiteName(): Promise<string | null> {
  const database = await getAppDatabaseAsync();
  const row = await database.getFirstAsync<AppSettingRow>(
    'SELECT value FROM app_settings WHERE key = ?',
    SELECTED_SITE_SETTING_KEY,
  );

  return row?.value ?? null;
}

export async function saveSelectedSiteName(siteName: string) {
  const database = await getAppDatabaseAsync();
  const updatedAt = nowIsoString();

  await database.runAsync(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = excluded.updated_at`,
    SELECTED_SITE_SETTING_KEY,
    siteName,
    updatedAt,
  );
}
