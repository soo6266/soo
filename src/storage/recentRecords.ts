import { getAppDatabaseAsync } from './database';
import { BoardFieldKey } from './boardDrafts';
import { BoardKey, DEFAULT_RECENT_RECORD_LIMIT, nowIsoString } from './schema';

const DEFAULT_RECENT_RECORDS_SEEDED_KEY = 'default_recent_records_seeded_v1';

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

type AppSettingRow = {
  value: string;
};

const DEFAULT_RECENT_RECORDS: Array<{
  boardKey: BoardKey;
  fieldKey: BoardFieldKey;
  values: string[];
}> = [
  {
    boardKey: 'quality',
    fieldKey: 'spec',
    values: ['25-27-120', '25-27-150', '25-24-120', '25-24-150', '25-21-120', '25-21-150', '25-18-80', '25-18-120', '25-18-150'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'count',
    values: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'concreteTemperature',
    values: ['12.0', '22.0', '25.0', '30.0'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'airTemperature',
    values: ['12.0', '22.0', '25.0', '30.0'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'slump',
    values: ['80', '100', '120', '150', '160', '170', '180'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'airContent',
    values: ['4.0', '4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8', '4.9', '5.0', '5.1', '5.2', '5.3', '5.4'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'chloride',
    values: ['0.018', '0.019', '0.020', '0.021', '0.022', '0.023', '0.024', '0.025', '0.026', '0.027', '0.028', '0.029', '0.030', '0.031', '0.032', '0.033', '0.034', '0.035', '0.036', '0.037', '0.038', '0.039', '0.040', '0.041', '0.042', '0.043', '0.044', '0.045', '0.046', '0.047'],
  },
  {
    boardKey: 'quality',
    fieldKey: 'unitWater',
    values: ['168.5', '169.5', '170.5', '171.5', '172.5', '173.5', '174.5', '175.5', '176.5'],
  },
  {
    boardKey: 'foundationRebar',
    fieldKey: 'longRebar',
    values: ['T:HD13@300 B:HD13@200'],
  },
  {
    boardKey: 'foundationRebar',
    fieldKey: 'shortRebar',
    values: ['T:HD13@300 B:HD13@200'],
  },
  {
    boardKey: 'foundationSlabRebar',
    fieldKey: 'longRebar',
    values: ['T:HD13@300 B:HD13@200'],
  },
  {
    boardKey: 'foundationSlabRebar',
    fieldKey: 'shortRebar',
    values: ['T:HD13@300 B:HD13@200'],
  },
  {
    boardKey: 'wallRebar',
    fieldKey: 'verticalRebar',
    values: ['HD13@200', 'HD13@300'],
  },
  {
    boardKey: 'wallRebar',
    fieldKey: 'horizontalRebar',
    values: ['HD13@200', 'HD13@300', 'HD10@200', 'HD10@300'],
  },
  {
    boardKey: 'wallRebar',
    fieldKey: 'reinforcingRebar',
    values: ['HD13', 'HD10'],
  },
  {
    boardKey: 'columnRebar',
    fieldKey: 'mainRebar',
    values: ['16-HD22'],
  },
  {
    boardKey: 'columnRebar',
    fieldKey: 'tieRebar',
    values: ['HD13@200,100'],
  },
  {
    boardKey: 'columnRebar',
    fieldKey: 'subRebar',
    values: ['2-HD13@200,100'],
  },
  {
    boardKey: 'columnRebar',
    fieldKey: 'spec',
    values: ['400 x 600', '600 x 600', '600 x 800'],
  },
  {
    boardKey: 'beamRebar',
    fieldKey: 'shearRebar',
    values: ['HD13@200', 'HD13@200,100', '2-HD13@200,100'],
  },
  {
    boardKey: 'beamRebar',
    fieldKey: 'spec',
    values: ['400 x 600', '500 x 600', '600 x 600', '600 x 800'],
  },
];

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

async function hasSeededDefaultRecentRecords() {
  const database = await getAppDatabaseAsync();
  const row = await database.getFirstAsync<AppSettingRow>(
    'SELECT value FROM app_settings WHERE key = ?',
    DEFAULT_RECENT_RECORDS_SEEDED_KEY,
  );

  return row?.value === 'true';
}

async function markDefaultRecentRecordsSeeded() {
  const database = await getAppDatabaseAsync();
  const now = nowIsoString();

  await database.runAsync(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = excluded.updated_at`,
    DEFAULT_RECENT_RECORDS_SEEDED_KEY,
    'true',
    now,
  );
}

export async function seedDefaultRecentRecordsIfNeeded() {
  if (await hasSeededDefaultRecentRecords()) {
    return;
  }

  for (const defaultRecordGroup of DEFAULT_RECENT_RECORDS) {
    for (const value of defaultRecordGroup.values) {
      await saveRecentRecord(
        defaultRecordGroup.boardKey,
        defaultRecordGroup.fieldKey,
        value,
      );
    }
  }

  await markDefaultRecentRecordsSeeded();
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

  await database.runAsync(
    `DELETE FROM recent_records
     WHERE board_key = ?
       AND field_key = ?
       AND id NOT IN (
         SELECT id
         FROM recent_records
         WHERE board_key = ?
           AND field_key = ?
         ORDER BY updated_at DESC, id DESC
         LIMIT ?
       )`,
    boardKey,
    fieldKey,
    boardKey,
    fieldKey,
    DEFAULT_RECENT_RECORD_LIMIT,
  );
}

export async function loadRecentRecords(
  boardKey: BoardKey,
  fieldKey?: BoardFieldKey | null,
  limit = DEFAULT_RECENT_RECORD_LIMIT,
): Promise<RecentRecord[]> {
  const database = await getAppDatabaseAsync();

  if (fieldKey) {
    const rows = await database.getAllAsync<RecentRecordRow>(
      `SELECT id, board_key, field_key, value, created_at, updated_at
       FROM recent_records
       WHERE board_key = ?
         AND field_key = ?
       ORDER BY updated_at DESC, id DESC
       LIMIT ?`,
      boardKey,
      fieldKey,
      limit,
    );

    return rows.map(mapRecentRecordRow);
  }

  const rows = await database.getAllAsync<RecentRecordRow>(
    `SELECT id, board_key, field_key, value, created_at, updated_at
     FROM recent_records
     WHERE board_key = ?
     ORDER BY updated_at DESC, id DESC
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
