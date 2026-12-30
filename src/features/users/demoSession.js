import { AUTH_CONFIG } from '../../config/constants';
import { getAuthToken, getStorage } from '../../utils/storage';

export const ADMIN_SESSION_BACKUP_KEY = 'elyxa_admin_session_backup';

export function backupAdminSession() {
  const token = getAuthToken();
  const user = getStorage(AUTH_CONFIG.USER_KEY);
  if (!token || !user) return false;
  sessionStorage.setItem(
    ADMIN_SESSION_BACKUP_KEY,
    JSON.stringify({ token, user, savedAt: Date.now() })
  );
  return true;
}

export function readAdminSessionBackup() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearAdminSessionBackup() {
  sessionStorage.removeItem(ADMIN_SESSION_BACKUP_KEY);
}

export function hasAdminSessionBackup() {
  return Boolean(readAdminSessionBackup());
}
