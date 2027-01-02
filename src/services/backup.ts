/**
 * Vanhna Hub — Sao lưu & Khôi phục hợp nhất v2 (.vanhnahub.json)
 * - Tự động bao phủ TẤT CẢ ứng dụng khai báo trong `INSTALLED_APPS` (localStorage + IndexedDB).
 * - Tương thích ngược 100% với tệp sao lưu schema v1 cũ.
 * - Hỗ trợ chọn từng ứng dụng khi xuất và mã hóa tùy chọn AES-256-GCM (PBKDF2-SHA256) bằng Web Crypto API.
 * - Xác thực chặt chẽ để chống prototype pollution, khóa lạ hoặc XSS.
 */

import { getAppById, INSTALLED_APPS, matchesAppStorageKey } from '../config/apps.registry';
import {
  DEFAULT_HUB_SETTINGS,
  HubSettings,
  loadHubSettings,
  readIndexedDbStore,
  safeSetItem,
  sanitizeHubSettings,
  saveHubSettings
} from './storage';

export const BACKUP_FORMAT = 'vanhnahub-backup';
export const BACKUP_ENCRYPTED_FORMAT = 'vanhnahub-backup-encrypted';
export const BACKUP_SCHEMA_VERSION = 2;
export const MAX_BACKUP_BYTES = 25 * 1024 * 1024; // 25 MB

export interface AppBackupBucket {
  localStorage: Record<string, string>;
  /** Dữ liệu IndexedDB dạng `${dbName}:${storeName}` -> mảng bản ghi */
  indexedDbs?: Record<string, unknown[]>;
  /** Tương thích ngược với v1 */
  customCards?: unknown[];
}

export interface VanhnaHubBackupPayload {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  exportedAt: string;
  hubSettings: HubSettings;
  apps: Record<string, AppBackupBucket>;
}

export interface EncryptedBackupEnvelope {
  format: typeof BACKUP_ENCRYPTED_FORMAT;
  schemaVersion: number;
  exportedAt: string;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface AppBackupSummary {
  appId: string;
  name: string;
  keyCount: number;
  idbItemCount: number;
}

export interface BackupSummary {
  schemaVersion: number;
  exportedAt: string;
  hasHubSettings: boolean;
  totalKeys: number;
  totalIdbItems: number;
  vanhmicoKeyCount: number;
  vanhmicoCardCount: number;
  cleanboxKeyCount: number;
  apps: AppBackupSummary[];
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeStorageKey(key: string): boolean {
  return key.length > 0 && key.length <= 160 && !FORBIDDEN_KEYS.has(key);
}

function collectLocalKeys(predicate: (key: string) => boolean): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !isSafeStorageKey(key) || !predicate(key)) continue;
      const val = window.localStorage.getItem(key);
      if (typeof val === 'string') {
        result[key] = val;
      }
    }
  } catch {
    return {};
  }
  return result;
}

function isSafeCardObject(card: unknown): card is Record<string, unknown> {
  if (!card || typeof card !== 'object' || Array.isArray(card)) return false;
  const c = card as Record<string, unknown>;
  if (typeof c.id !== 'string' || c.id.length === 0 || c.id.length > 120) return false;
  if (typeof c.imageDataUrl === 'string' && c.imageDataUrl.length > 0) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(c.imageDataUrl)) {
      return false;
    }
  }
  if (typeof c.image === 'string' && c.image.length > 0) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(c.image)) {
      return false;
    }
  }
  return true;
}

export async function createUnifiedBackup(selectedAppIds?: string[]): Promise<VanhnaHubBackupPayload> {
  const hubSettings = loadHubSettings();
  const targetApps =
    selectedAppIds && selectedAppIds.length > 0
      ? INSTALLED_APPS.filter((a) => selectedAppIds.includes(a.id))
      : INSTALLED_APPS;

  const apps: Record<string, AppBackupBucket> = {};

  for (const app of targetApps) {
    const localStorage = collectLocalKeys((k) => matchesAppStorageKey(app, k));
    const bucket: AppBackupBucket = { localStorage };

    if (app.storageKeys.indexedDbs.length > 0) {
      const indexedDbs: Record<string, unknown[]> = {};
      for (const dbSpec of app.storageKeys.indexedDbs) {
        const rows = await readIndexedDbStore(dbSpec.name, dbSpec.store);
        indexedDbs[`${dbSpec.name}:${dbSpec.store}`] = rows;
        if (app.id === 'vanhmico' && dbSpec.name === 'vanhmico_aac_db') {
          bucket.customCards = rows;
        }
      }
      bucket.indexedDbs = indexedDbs;
    }

    apps[app.id] = bucket;
  }

  return {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    hubSettings: {
      ...hubSettings,
      // Không xuất mã băm PIN để khi sang máy mới không bị khóa ngoài ý muốn
      lockPinHash: null,
      lockPinSalt: null
    },
    apps
  };
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(password: string, salt: Uint8Array<ArrayBuffer>, iterations = 210000): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export function isEncryptedBackupJson(rawText: string): boolean {
  if (!rawText) return false;
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    return Boolean(parsed && parsed.format === BACKUP_ENCRYPTED_FORMAT);
  } catch {
    return false;
  }
}

export async function encryptBackupPayload(
  payload: VanhnaHubBackupPayload,
  password: string
): Promise<EncryptedBackupEnvelope> {
  if (!password || password.length < 4) {
    throw new Error('Mật khẩu mã hóa cần tối thiểu 4 ký tự.');
  }
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Trình duyệt hiện tại không hỗ trợ mã hóa AES-GCM cục bộ.');
  }
  const saltBuf = new ArrayBuffer(16);
  const salt = new Uint8Array(saltBuf);
  const ivBuf = new ArrayBuffer(12);
  const iv = new Uint8Array(ivBuf);
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const iterations = 210000;
  const key = await deriveAesKey(password, salt, iterations);
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);

  return {
    format: BACKUP_ENCRYPTED_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: payload.exportedAt,
    kdf: 'PBKDF2-SHA256',
    iterations,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf))
  };
}

export async function decryptBackupEnvelope(rawText: string, password: string): Promise<string> {
  const parsed = JSON.parse(rawText) as Partial<EncryptedBackupEnvelope>;
  if (
    parsed.format !== BACKUP_ENCRYPTED_FORMAT ||
    typeof parsed.salt !== 'string' ||
    typeof parsed.iv !== 'string' ||
    typeof parsed.ciphertext !== 'string'
  ) {
    throw new Error('Tệp sao lưu mã hóa không hợp lệ.');
  }
  const iterations =
    typeof parsed.iterations === 'number' && parsed.iterations >= 10000 && parsed.iterations <= 1000000
      ? parsed.iterations
      : 210000;
  const salt = base64ToBytes(parsed.salt);
  const iv = base64ToBytes(parsed.iv);
  const ciphertext = base64ToBytes(parsed.ciphertext);

  const key = await deriveAesKey(password, salt, iterations);
  try {
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    return new TextDecoder().decode(plainBuf);
  } catch {
    throw new Error('Mật khẩu giải mã không đúng hoặc tệp đã bị thay đổi.');
  }
}

export function validateBackupJson(
  rawText: string
):
  | { ok: true; payload: VanhnaHubBackupPayload; summary: BackupSummary }
  | { ok: false; error: string } {
  if (!rawText || typeof rawText !== 'string') {
    return { ok: false, error: 'Tệp sao lưu rỗng hoặc không đọc được.' };
  }
  if (rawText.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Tệp sao lưu vượt quá giới hạn an toàn (25 MB).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Tệp không phải định dạng JSON hợp lệ.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Cấu trúc tệp sao lưu không hợp lệ.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.format !== BACKUP_FORMAT) {
    return { ok: false, error: 'Đây không phải tệp sao lưu của Vanhna Hub (.vanhnahub.json).' };
  }
  if (obj.schemaVersion !== 1 && obj.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Phiên bản sao lưu (${String(obj.schemaVersion)}) chưa được hỗ trợ.`
    };
  }

  const appsRaw = (obj.apps && typeof obj.apps === 'object' ? obj.apps : {}) as Record<string, unknown>;
  const cleanApps: Record<string, AppBackupBucket> = {};

  for (const app of INSTALLED_APPS) {
    cleanApps[app.id] = { localStorage: {} };
  }

  if (obj.schemaVersion === 1) {
    // Tương thích ngược schema v1: tách các khóa của app con cũ khỏi bucket cleanbox
    const vanhRaw = (appsRaw.vanhmico && typeof appsRaw.vanhmico === 'object'
      ? appsRaw.vanhmico
      : {}) as Record<string, unknown>;
    const cbRaw = (appsRaw.cleanbox && typeof appsRaw.cleanbox === 'object'
      ? appsRaw.cleanbox
      : {}) as Record<string, unknown>;

    if (vanhRaw.localStorage && typeof vanhRaw.localStorage === 'object') {
      const vanhApp = getAppById('vanhmico');
      for (const [k, v] of Object.entries(vanhRaw.localStorage as Record<string, unknown>)) {
        if (vanhApp && isSafeStorageKey(k) && matchesAppStorageKey(vanhApp, k) && typeof v === 'string') {
          cleanApps.vanhmico.localStorage[k] = v;
        }
      }
    }
    const cleanCards = Array.isArray(vanhRaw.customCards)
      ? vanhRaw.customCards.filter(isSafeCardObject)
      : [];
    if (cleanCards.length > 0) {
      cleanApps.vanhmico.indexedDbs = { 'vanhmico_aac_db:custom_cards': cleanCards };
      cleanApps.vanhmico.customCards = cleanCards;
    }

    if (cbRaw.localStorage && typeof cbRaw.localStorage === 'object') {
      for (const [k, v] of Object.entries(cbRaw.localStorage as Record<string, unknown>)) {
        if (!isSafeStorageKey(k) || typeof v !== 'string') continue;
        const owner = INSTALLED_APPS.find((a) => matchesAppStorageKey(a, k));
        if (owner) {
          cleanApps[owner.id].localStorage[k] = v;
        }
      }
    }
  } else {
    // Schema v2: duyệt động theo từng ứng dụng khai báo trong INSTALLED_APPS
    for (const app of INSTALLED_APPS) {
      const rawBucket = appsRaw[app.id];
      if (!rawBucket || typeof rawBucket !== 'object') continue;
      const b = rawBucket as Record<string, unknown>;

      if (b.localStorage && typeof b.localStorage === 'object') {
        for (const [k, v] of Object.entries(b.localStorage as Record<string, unknown>)) {
          if (isSafeStorageKey(k) && matchesAppStorageKey(app, k) && typeof v === 'string') {
            cleanApps[app.id].localStorage[k] = v;
          }
        }
      }

      if (app.storageKeys.indexedDbs.length > 0) {
        const cleanIdbs: Record<string, unknown[]> = {};
        const rawIdbs = (b.indexedDbs && typeof b.indexedDbs === 'object'
          ? b.indexedDbs
          : {}) as Record<string, unknown>;

        for (const dbSpec of app.storageKeys.indexedDbs) {
          const idKey = `${dbSpec.name}:${dbSpec.store}`;
          const candidate = rawIdbs[idKey] ?? (app.id === 'vanhmico' ? b.customCards : undefined);
          if (Array.isArray(candidate)) {
            const safeRows =
              dbSpec.store === 'custom_cards' ? candidate.filter(isSafeCardObject) : candidate.filter((r) => Boolean(r && typeof r === 'object'));
            cleanIdbs[idKey] = safeRows;
            if (app.id === 'vanhmico' && dbSpec.store === 'custom_cards') {
              cleanApps[app.id].customCards = safeRows;
            }
          }
        }
        if (Object.keys(cleanIdbs).length > 0) {
          cleanApps[app.id].indexedDbs = cleanIdbs;
        }
      }
    }
  }

  const exportedAt =
    typeof obj.exportedAt === 'string' && !Number.isNaN(Date.parse(obj.exportedAt))
      ? obj.exportedAt
      : new Date().toISOString();

  const appsSummary: AppBackupSummary[] = [];
  let totalKeys = 0;
  let totalIdbItems = 0;

  for (const app of INSTALLED_APPS) {
    const bucket = cleanApps[app.id];
    const keyCount = Object.keys(bucket.localStorage).length;
    const idbItemCount = bucket.indexedDbs
      ? Object.values(bucket.indexedDbs).reduce((sum, rows) => sum + rows.length, 0)
      : 0;
    totalKeys += keyCount;
    totalIdbItems += idbItemCount;
    if (keyCount > 0 || idbItemCount > 0) {
      appsSummary.push({ appId: app.id, name: app.name, keyCount, idbItemCount });
    }
  }

  const payload: VanhnaHubBackupPayload = {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt,
    hubSettings: sanitizeHubSettings(obj.hubSettings || DEFAULT_HUB_SETTINGS),
    apps: cleanApps
  };

  return {
    ok: true,
    payload,
    summary: {
      schemaVersion: Number(obj.schemaVersion),
      exportedAt,
      hasHubSettings: Boolean(obj.hubSettings),
      totalKeys,
      totalIdbItems,
      vanhmicoKeyCount: Object.keys(cleanApps.vanhmico?.localStorage || {}).length,
      vanhmicoCardCount:
        (cleanApps.vanhmico?.indexedDbs?.['vanhmico_aac_db:custom_cards']?.length) ||
        cleanApps.vanhmico?.customCards?.length ||
        0,
      cleanboxKeyCount: Object.keys(cleanApps.cleanbox?.localStorage || {}).length,
      apps: appsSummary
    }
  };
}

async function replaceIndexedDbStore(dbName: string, storeName: string, rows: unknown[]): Promise<void> {
  if (rows.length === 0) return;
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;

  await new Promise<void>((resolve, reject) => {
    const req = window.indexedDB.open(dbName, 1);
    req.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(storeName)) {
        const store = db.createObjectStore(storeName, { keyPath: 'id' });
        if (storeName === 'custom_cards') {
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      }
    };
    req.onerror = () => reject(req.error || new Error(`Không thể mở kho dữ liệu ${dbName}.`));
    req.onsuccess = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.close();
        resolve();
        return;
      }
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.clear();
        for (const row of rows) {
          if (storeName === 'custom_cards' ? isSafeCardObject(row) : row && typeof row === 'object') {
            store.put(row);
          }
        }
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error(`Lỗi khi khôi phục kho dữ liệu ${dbName}.`));
        };
      } catch (err) {
        db.close();
        reject(err);
      }
    };
  });
}

export async function restoreUnifiedBackup(payload: VanhnaHubBackupPayload): Promise<string[]> {
  const current = loadHubSettings();
  saveHubSettings({
    ...payload.hubSettings,
    // Giữ nguyên PIN cục bộ trên thiết bị hiện tại
    lockPinHash: current.lockPinHash,
    lockPinSalt: current.lockPinSalt,
    lastBackupAt: payload.exportedAt
  });

  const restoredAppIds: string[] = [];

  for (const app of INSTALLED_APPS) {
    const bucket = payload.apps[app.id];
    if (!bucket) continue;
    let touched = false;

    for (const [k, v] of Object.entries(bucket.localStorage || {})) {
      if (isSafeStorageKey(k) && matchesAppStorageKey(app, k) && typeof v === 'string') {
        safeSetItem(k, v);
        touched = true;
      }
    }

    if (bucket.indexedDbs) {
      for (const dbSpec of app.storageKeys.indexedDbs) {
        const rows = bucket.indexedDbs[`${dbSpec.name}:${dbSpec.store}`];
        if (Array.isArray(rows) && rows.length > 0) {
          await replaceIndexedDbStore(dbSpec.name, dbSpec.store, rows);
          touched = true;
        }
      }
    } else if (app.id === 'vanhmico' && Array.isArray(bucket.customCards) && bucket.customCards.length > 0) {
      await replaceIndexedDbStore('vanhmico_aac_db', 'custom_cards', bucket.customCards);
      touched = true;
    }

    if (touched) restoredAppIds.push(app.id);
  }

  return restoredAppIds;
}

export function downloadBackupFile(
  payload: VanhnaHubBackupPayload | EncryptedBackupEnvelope,
  encrypted = false
): void {
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vanhnahub-backup-${stamp}${encrypted ? '.enc' : ''}.vanhnahub.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
