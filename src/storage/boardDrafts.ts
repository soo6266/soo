import { getAppDatabaseAsync } from './database';
import { BoardKey, nowIsoString } from './schema';

export type BoardFieldKey =
  | 'siteName'
  | 'workType'
  | 'date'
  | 'spec'
  | 'count'
  | 'companyName'
  | 'location'
  | 'symbol'
  | 'longRebar'
  | 'shortRebar'
  | 'verticalRebar'
  | 'horizontalRebar'
  | 'reinforcingRebar'
  | 'mainRebar'
  | 'tieRebar'
  | 'subRebar'
  | 'topRebar'
  | 'bottomRebar'
  | 'shearRebar'
  | 'concreteTemperature'
  | 'airTemperature'
  | 'slump'
  | 'airContent'
  | 'chloride'
  | 'unitWater';

export type BoardDraftValues = Partial<Record<BoardFieldKey, string>>;

export type BoardDraft = {
  boardKey: BoardKey;
  siteName: string | null;
  values: BoardDraftValues;
  selectedFieldKey: BoardFieldKey | null;
  updatedAt: string;
};

export const BOARD_FIELD_KEYS: Record<BoardKey, BoardFieldKey[]> = {
  quality: [
    'siteName',
    'workType',
    'date',
    'spec',
    'count',
    'companyName',
    'concreteTemperature',
    'airTemperature',
    'slump',
    'airContent',
    'chloride',
    'unitWater',
  ],
  foundationRebar: [
    'siteName',
    'workType',
    'date',
    'location',
    'symbol',
    'longRebar',
    'shortRebar',
  ],
  foundationSlabRebar: [
    'siteName',
    'workType',
    'date',
    'location',
    'symbol',
    'longRebar',
    'shortRebar',
  ],
  wallRebar: [
    'siteName',
    'workType',
    'date',
    'location',
    'symbol',
    'verticalRebar',
    'horizontalRebar',
    'reinforcingRebar',
  ],
  columnRebar: [
    'siteName',
    'workType',
    'date',
    'location',
    'symbol',
    'spec',
    'mainRebar',
    'tieRebar',
    'subRebar',
  ],
  beamRebar: [
    'siteName',
    'workType',
    'date',
    'location',
    'symbol',
    'spec',
    'topRebar',
    'bottomRebar',
    'shearRebar',
  ],
};

type BoardDraftRow = {
  board_key: BoardKey;
  site_name: string | null;
  values_json: string;
  selected_field_key: BoardFieldKey | null;
  updated_at: string;
};

function parseDraftValues(valuesJson: string): BoardDraftValues {
  try {
    const parsed = JSON.parse(valuesJson) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as BoardDraftValues
      : {};
  } catch {
    return {};
  }
}

function pickKnownFields(boardKey: BoardKey, values: BoardDraftValues): BoardDraftValues {
  return BOARD_FIELD_KEYS[boardKey].reduce<BoardDraftValues>((result, fieldKey) => {
    const value = values[fieldKey];
    if (typeof value === 'string') {
      result[fieldKey] = value;
    }
    return result;
  }, {});
}

export function createEmptyBoardDraft(boardKey: BoardKey): BoardDraft {
  return {
    boardKey,
    siteName: null,
    values: {},
    selectedFieldKey: null,
    updatedAt: nowIsoString(),
  };
}

export async function loadBoardDraft(boardKey: BoardKey): Promise<BoardDraft> {
  const database = await getAppDatabaseAsync();
  const row = await database.getFirstAsync<BoardDraftRow>(
    'SELECT board_key, site_name, values_json, selected_field_key, updated_at FROM board_drafts WHERE board_key = ?',
    boardKey,
  );

  if (!row) {
    return createEmptyBoardDraft(boardKey);
  }

  return {
    boardKey: row.board_key,
    siteName: row.site_name,
    values: pickKnownFields(row.board_key, parseDraftValues(row.values_json)),
    selectedFieldKey: row.selected_field_key,
    updatedAt: row.updated_at,
  };
}

export async function saveBoardDraft(
  boardKey: BoardKey,
  values: BoardDraftValues,
  selectedFieldKey: BoardFieldKey | null = null,
) {
  const database = await getAppDatabaseAsync();
  const nextValues = pickKnownFields(boardKey, values);
  const siteName = nextValues.siteName ?? null;
  const updatedAt = nowIsoString();

  await database.runAsync(
    `INSERT INTO board_drafts (board_key, site_name, values_json, selected_field_key, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(board_key) DO UPDATE SET
       site_name = excluded.site_name,
       values_json = excluded.values_json,
       selected_field_key = excluded.selected_field_key,
       updated_at = excluded.updated_at`,
    boardKey,
    siteName,
    JSON.stringify(nextValues),
    selectedFieldKey,
    updatedAt,
  );
}

export async function updateBoardDraftValue(
  boardKey: BoardKey,
  fieldKey: BoardFieldKey,
  value: string,
) {
  const draft = await loadBoardDraft(boardKey);
  await saveBoardDraft(
    boardKey,
    {
      ...draft.values,
      [fieldKey]: value,
    },
    fieldKey,
  );
}
