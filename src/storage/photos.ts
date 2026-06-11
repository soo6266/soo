import { BoardKey, PhotoBoardKey, nowIsoString } from './schema';
import { getAppDatabaseAsync } from './database';

export type PhotoRecord = {
  id: number;
  boardKey: BoardKey;
  photoScreenKey: PhotoBoardKey;
  siteName: string | null;
  fileName: string;
  fileUri: string;
  width: number | null;
  height: number | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

export type NewPhotoRecord = {
  boardKey: BoardKey;
  photoScreenKey: PhotoBoardKey;
  siteName?: string | null;
  fileName: string;
  fileUri: string;
  width?: number | null;
  height?: number | null;
  metadata?: Record<string, unknown> | null;
  createdAt?: string;
};

type PhotoRecordRow = {
  id: number;
  board_key: BoardKey;
  photo_screen_key: PhotoBoardKey;
  site_name: string | null;
  file_name: string;
  file_uri: string;
  width: number | null;
  height: number | null;
  metadata_json: string | null;
  created_at: string;
};

function parseMetadata(metadataJson: string | null): Record<string, unknown> | null {
  if (!metadataJson) {
    return null;
  }

  try {
    const parsed = JSON.parse(metadataJson) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function mapPhotoRecordRow(row: PhotoRecordRow): PhotoRecord {
  return {
    id: row.id,
    boardKey: row.board_key,
    photoScreenKey: row.photo_screen_key,
    siteName: row.site_name,
    fileName: row.file_name,
    fileUri: row.file_uri,
    width: row.width,
    height: row.height,
    metadata: parseMetadata(row.metadata_json),
    createdAt: row.created_at,
  };
}

function sanitizePhotoFileNamePart(value: string | null | undefined, fallback: string) {
  const normalized = (value || fallback)
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '');

  return normalized || fallback;
}

function getPhotoDateLabel(createdAt: Date) {
  const year = String(createdAt.getFullYear()).slice(2);
  const month = String(createdAt.getMonth() + 1).padStart(2, '0');
  const day = String(createdAt.getDate()).padStart(2, '0');

  return `${year}${month}${day}`;
}

export async function createPhotoFileName(
  boardName: string,
  siteName: string | null | undefined,
  createdAt = new Date(),
) {
  const database = await getAppDatabaseAsync();
  const dateLabel = getPhotoDateLabel(createdAt);
  const rows = await database.getAllAsync<{ file_name: string }>(
    `SELECT file_name
     FROM photos
     WHERE file_name LIKE ?
     ORDER BY file_name DESC`,
    `modoo_${dateLabel}_%`,
  );
  const latestSequence = rows.reduce((maxSequence, row) => {
    const match = row.file_name.match(/^modoo_\d{6}_(\d{5})_/);
    const sequence = match ? Number(match[1]) : 0;
    return Number.isFinite(sequence) ? Math.max(maxSequence, sequence) : maxSequence;
  }, 0);
  const nextSequence = String(latestSequence + 1).padStart(5, '0');
  const safeBoardName = sanitizePhotoFileNamePart(boardName, '공종명');
  const safeSiteName = sanitizePhotoFileNamePart(siteName, '현장명');

  return `modoo_${dateLabel}_${nextSequence}_${safeBoardName}_${safeSiteName}.jpg`;
}

export async function savePhotoRecord(photo: NewPhotoRecord) {
  const database = await getAppDatabaseAsync();
  const createdAt = photo.createdAt ?? nowIsoString();

  await database.runAsync(
    `INSERT INTO photos (
       board_key,
       photo_screen_key,
       site_name,
       file_name,
       file_uri,
       width,
       height,
       metadata_json,
       created_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    photo.boardKey,
    photo.photoScreenKey,
    photo.siteName ?? null,
    photo.fileName,
    photo.fileUri,
    photo.width ?? null,
    photo.height ?? null,
    photo.metadata ? JSON.stringify(photo.metadata) : null,
    createdAt,
  );
}

export async function loadPhotoRecords(
  boardKey?: BoardKey,
  siteName?: string | null,
): Promise<PhotoRecord[]> {
  const database = await getAppDatabaseAsync();

  if (boardKey && siteName) {
    const rows = await database.getAllAsync<PhotoRecordRow>(
      `SELECT id, board_key, photo_screen_key, site_name, file_name, file_uri, width, height, metadata_json, created_at
       FROM photos
       WHERE board_key = ? AND site_name = ?
       ORDER BY created_at DESC`,
      boardKey,
      siteName,
    );

    return rows.map(mapPhotoRecordRow);
  }

  if (boardKey) {
    const rows = await database.getAllAsync<PhotoRecordRow>(
      `SELECT id, board_key, photo_screen_key, site_name, file_name, file_uri, width, height, metadata_json, created_at
       FROM photos
       WHERE board_key = ?
       ORDER BY created_at DESC`,
      boardKey,
    );

    return rows.map(mapPhotoRecordRow);
  }

  const rows = await database.getAllAsync<PhotoRecordRow>(
    `SELECT id, board_key, photo_screen_key, site_name, file_name, file_uri, width, height, metadata_json, created_at
     FROM photos
     ORDER BY created_at DESC`,
  );

  return rows.map(mapPhotoRecordRow);
}

export async function deletePhotoRecords(photoIds: number[]) {
  if (photoIds.length === 0) {
    return;
  }

  const database = await getAppDatabaseAsync();
  const placeholders = photoIds.map(() => '?').join(', ');

  await database.runAsync(
    `DELETE FROM photos WHERE id IN (${placeholders})`,
    ...photoIds,
  );
}
