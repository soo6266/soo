import * as Camera from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import type { PermissionResponse } from 'expo-modules-core';

import { getAppDatabaseAsync } from './database';
import { nowIsoString } from './schema';

export type AppPermissionKey = 'camera' | 'mediaLibrary';

type PermissionStatusRow = {
  permission_key: AppPermissionKey;
  status: string;
  requested_at: string | null;
  updated_at: string;
};

export type StoredPermissionStatus = {
  permissionKey: AppPermissionKey;
  status: string;
  requestedAt: string | null;
  updatedAt: string;
};

function mapPermissionStatusRow(row: PermissionStatusRow): StoredPermissionStatus {
  return {
    permissionKey: row.permission_key,
    status: row.status,
    requestedAt: row.requested_at,
    updatedAt: row.updated_at,
  };
}

export async function savePermissionStatus(
  permissionKey: AppPermissionKey,
  response: PermissionResponse,
  requestedAt: string | null = null,
) {
  const database = await getAppDatabaseAsync();
  const updatedAt = nowIsoString();

  await database.runAsync(
    `INSERT INTO permission_status (permission_key, status, requested_at, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(permission_key) DO UPDATE SET
       status = excluded.status,
       requested_at = excluded.requested_at,
       updated_at = excluded.updated_at`,
    permissionKey,
    response.status,
    requestedAt,
    updatedAt,
  );
}

export async function loadPermissionStatuses(): Promise<StoredPermissionStatus[]> {
  const database = await getAppDatabaseAsync();
  const rows = await database.getAllAsync<PermissionStatusRow>(
    'SELECT permission_key, status, requested_at, updated_at FROM permission_status',
  );

  return rows.map(mapPermissionStatusRow);
}

export async function requestCapturePermissions() {
  const requestedAt = nowIsoString();
  const cameraPermission = await Camera.Camera.requestCameraPermissionsAsync();
  await savePermissionStatus('camera', cameraPermission, requestedAt);

  const mediaLibraryPermission = await MediaLibrary.requestPermissionsAsync(false, ['photo'])
    .catch((error: unknown) => {
      console.warn('Media library permission is unavailable in this environment.', error);
      return null;
    });

  if (mediaLibraryPermission) {
    await savePermissionStatus('mediaLibrary', mediaLibraryPermission, requestedAt);
  }

  return {
    camera: cameraPermission,
    mediaLibrary: mediaLibraryPermission,
  };
}

export async function requestCameraPermission() {
  const requestedAt = nowIsoString();
  const cameraPermission = await Camera.Camera.requestCameraPermissionsAsync();
  await savePermissionStatus('camera', cameraPermission, requestedAt);

  return cameraPermission;
}

export async function requestMediaLibraryPermission() {
  const requestedAt = nowIsoString();
  const mediaLibraryPermission = await MediaLibrary.requestPermissionsAsync(false, ['photo'])
    .catch((error: unknown) => {
      console.warn('Media library permission is unavailable in this environment.', error);
      return null;
    });

  if (mediaLibraryPermission) {
    await savePermissionStatus('mediaLibrary', mediaLibraryPermission, requestedAt);
  }

  return mediaLibraryPermission;
}

export async function getCapturePermissions() {
  const cameraPermission = await Camera.Camera.getCameraPermissionsAsync();
  const mediaLibraryPermission = await MediaLibrary.getPermissionsAsync(false, ['photo'])
    .catch((error: unknown) => {
      console.warn('Media library permission status is unavailable in this environment.', error);
      return null;
    });

  return {
    camera: cameraPermission,
    mediaLibrary: mediaLibraryPermission,
  };
}

export function hasRequiredCapturePermissions(permissions: Awaited<ReturnType<typeof getCapturePermissions>>) {
  return permissions.camera.granted && Boolean(permissions.mediaLibrary?.granted);
}
