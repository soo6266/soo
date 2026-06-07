import { getAppDatabaseAsync } from './database';
import { BoardFieldKey } from './boardDrafts';
import { BoardKey, DEFAULT_RECENT_RECORD_LIMIT, nowIsoString } from './schema';

export type RecentRecord = {
  id: number;
  boardKey: BoardKey;
  fieldKey: BoardFieldKey;
  value: string;
  createdAt: string;
  updatedAt: string;
};

type RecentRecordRow = {
  id: number;
  board_key: BoardKey;
  field_key: BoardFieldKey;
  value: string;
  created_at: string;
  updated_at: string;
};

function mapRecentRecordRow(row: RecentRecordRow): RecentRecord {
  return {
    id: row.id,
    boardKey: row.board_key,
    fieldKey: row.field_key,
    value: row.value,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function saveRecentRecord(
  boardKey: BoardKey,
  fieldKey: BoardFieldKey,
  value: string,
) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return;
  }

  const database = await getAppDatabaseAsync();
  const now = nowIsoString();

  await database.runAsync(
    `INSERT INTO recent_records (board_key, field_key, value, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(board_key, field_key, value) DO UPDATE SET
       updated_at = excluded.updated_at`,
    boardKey,
    fieldKey,
    trimmedValue,
    now,
    now,
  );
}

export async function loadRecentRecords(
  boardKey: BoardKey,
  limit = DEFAULT_RECENT_RECORD_LIMIT,
): Promise<RecentRecord[]> {
  const database = await getAppDatabaseAsync();
  const rows = await database.getAllAsync<RecentRecordRow>(
    `SELECT id, board_key, field_key, value, created_at, updated_at
     FROM recent_records
     WHERE board_key = ?
     ORDER BY updated_at DESC
     LIMIT ?`,
    boardKey,
    limit,
  );

  return rows.map(mapRecentRecordRow);
}

export async function deleteRecentRecords(recordIds: number[]) {
  if (recordIds.length === 0) {
    return;
  }

  const database = await getAppDatabaseAsync();
  const placeholders = recordIds.map(() => '?').join(', ');

  await database.runAsync(
    `DELETE FROM recent_records WHERE id IN (${placeholders})`,
    ...recordIds,
  );
}
