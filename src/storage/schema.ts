export type BoardKey =
  | 'quality'
  | 'foundationRebar'
  | 'foundationSlabRebar'
  | 'wallRebar'
  | 'columnRebar'
  | 'beamRebar';

export type PhotoBoardKey =
  | 'qualityPhoto'
  | 'foundationRebarPhoto'
  | 'foundationSlabRebarPhoto'
  | 'wallRebarPhoto'
  | 'columnRebarPhoto'
  | 'beamRebarPhoto';

export const DATABASE_NAME = 'modoo-board.db';

export const SCHEMA_VERSION = 1;

export const CREATE_TABLE_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS board_drafts (
    board_key TEXT PRIMARY KEY NOT NULL,
    site_name TEXT,
    values_json TEXT NOT NULL,
    selected_field_key TEXT,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS recent_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_key TEXT NOT NULL,
    field_key TEXT NOT NULL,
    value TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(board_key, field_key, value)
  );`,

  `CREATE INDEX IF NOT EXISTS idx_recent_records_lookup
    ON recent_records(board_key, field_key, updated_at);`,

  `CREATE TABLE IF NOT EXISTS symbol_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_key TEXT NOT NULL,
    symbol_name TEXT NOT NULL,
    values_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(board_key, symbol_name)
  );`,

  `CREATE INDEX IF NOT EXISTS idx_symbol_records_lookup
    ON symbol_records(board_key, updated_at);`,

  `CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_key TEXT NOT NULL,
    photo_screen_key TEXT NOT NULL,
    site_name TEXT,
    file_name TEXT NOT NULL UNIQUE,
    file_uri TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    metadata_json TEXT,
    created_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_photos_lookup
    ON photos(board_key, site_name, created_at);`,

  `CREATE TABLE IF NOT EXISTS permission_status (
    permission_key TEXT PRIMARY KEY NOT NULL,
    status TEXT NOT NULL,
    requested_at TEXT,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS purchase_status (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
];

export const DEFAULT_RECENT_RECORD_LIMIT = 50;

export function nowIsoString() {
  return new Date().toISOString();
}
