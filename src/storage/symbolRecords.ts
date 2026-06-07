import { BoardDraftValues } from './boardDrafts';
import { getAppDatabaseAsync } from './database';
import { BoardKey, nowIsoString } from './schema';

export type SymbolRecord = {
  id: number;
  boardKey: BoardKey;
  symbolName: string;
  values: BoardDraftValues;
  createdAt: string;
  updatedAt: string;
};

type SymbolRecordRow = {
  id: number;
  board_key: BoardKey;
  symbol_name: string;
  values_json: string;
  created_at: string;
  updated_at: string;
};

function parseValues(valuesJson: string): BoardDraftValues {
  try {
    const parsed = JSON.parse(valuesJson) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as BoardDraftValues
      : {};
  } catch {
    return {};
  }
}

function mapSymbolRecordRow(row: SymbolRecordRow): SymbolRecord {
  return {
    id: row.id,
    boardKey: row.board_key,
    symbolName: row.symbol_name,
    values: parseValues(row.values_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function saveSymbolRecord(
  boardKey: BoardKey,
  symbolName: string,
  values: BoardDraftValues,
) {
  const trimmedSymbolName = symbolName.trim();

  if (!trimmedSymbolName) {
    return;
  }

  const database = await getAppDatabaseAsync();
  const now = nowIsoString();

  await database.runAsync(
    `INSERT INTO symbol_records (board_key, symbol_name, values_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(board_key, symbol_name) DO UPDATE SET
       values_json = excluded.values_json,
       updated_at = excluded.updated_at`,
    boardKey,
    trimmedSymbolName,
    JSON.stringify(values),
    now,
    now,
  );
}

export async function hasSymbolRecord(boardKey: BoardKey, symbolName: string) {
  const trimmedSymbolName = symbolName.trim();

  if (!trimmedSymbolName) {
    return false;
  }

  const database = await getAppDatabaseAsync();
  const row = await database.getFirstAsync<{ id: number }>(
    `SELECT id
     FROM symbol_records
     WHERE board_key = ?
       AND symbol_name = ?
     LIMIT 1`,
    boardKey,
    trimmedSymbolName,
  );

  return !!row;
}

export async function loadSymbolRecords(boardKey: BoardKey): Promise<SymbolRecord[]> {
  const database = await getAppDatabaseAsync();
  const rows = await database.getAllAsync<SymbolRecordRow>(
    `SELECT id, board_key, symbol_name, values_json, created_at, updated_at
     FROM symbol_records
     WHERE board_key = ?
     ORDER BY updated_at DESC`,
    boardKey,
  );

  return rows.map(mapSymbolRecordRow);
}

export async function deleteSymbolRecords(recordIds: number[]) {
  if (recordIds.length === 0) {
    return;
  }

  const database = await getAppDatabaseAsync();
  const placeholders = recordIds.map(() => '?').join(', ');

  await database.runAsync(
    `DELETE FROM symbol_records WHERE id IN (${placeholders})`,
    ...recordIds,
  );
}
