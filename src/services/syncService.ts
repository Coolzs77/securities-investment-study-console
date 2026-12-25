import { UserMasteryState } from '../data/types';

export interface SyncStatus {
  account: string;
  autoSyncEnabled: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  statusText: string;
}

export interface CloudSyncResult {
  ok: boolean;
  found?: boolean;
  state?: Partial<UserMasteryState>;
  updatedAt?: number;
  error?: string;
}

type SyncListener = (status: SyncStatus) => void;

const DWEET_WRITE_URL = 'https://dweet.cc/dweet/for/';
const DWEET_READ_URL = 'https://dweet.cc/get/latest/dweet/for/';
const CLOUD_NAMESPACE = 'sec-inv-study-console-nwafu-v3:';
const SYNC_CODE_PREFIX = 'SI3:';
const REQUEST_TIMEOUT_MS = 12000;

function hasLocalStorage(): boolean {
  return typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function';
}

// Pure-JS SHA-256 (works synchronously in HTTP, HTTPS, and Node SSR without crypto.subtle)
const sha256Hex = (input: string): string => {
  const bytes = new TextEncoder().encode(input);
  const words: number[] = [];
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << (24 - (i % 4) * 8));
  }
  const bitLen = bytes.length * 8;
  words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (24 - (bitLen % 32)));
  words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  let H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const rr = (n: number, c: number) => (n >>> c) | (n << (32 - c));
  const w = new Array<number>(64);

  for (let j = 0; j < words.length; j += 16) {
    for (let i = 0; i < 16; i++) w[i] = words[j + i] || 0;
    for (let i = 16; i < 64; i++) {
      const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H = H.map((val, idx) => (val + [a, b, c, d, e, f, g, h][idx]) | 0);
  }

  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
};

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === 'function' ? btoa(binary) : '';
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function sanitizeNumberArray(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(Number).filter((n) => Number.isFinite(n));
}

function sanitizeChoiceMap(raw: unknown): Record<number, 'A' | 'B' | 'C' | 'D'> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<number, 'A' | 'B' | 'C' | 'D'> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    if (Number.isFinite(id) && (v === 'A' || v === 'B' || v === 'C' || v === 'D')) {
      out[id] = v;
    }
  }
  return out;
}

function sanitizeBooleanMap(raw: unknown): Record<number, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<number, boolean> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v === 'boolean') {
      out[id] = v;
    }
  }
  return out;
}

function sanitizeWrongCounts(raw: unknown): Record<number, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<number, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    const count = Number(v);
    if (Number.isFinite(id) && Number.isFinite(count) && count > 0) {
      out[id] = Math.floor(count);
    }
  }
  return out;
}

function compactState(state: UserMasteryState): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (state.memorized?.length) out.m = state.memorized;
  if (state.starred?.length) out.s = state.starred;
  if (state.homeworkCompleted?.length) out.h = state.homeworkCompleted;
  if (state.choiceMemorized?.length) out.cm = state.choiceMemorized;
  if (state.choiceStarred?.length) out.cs = state.choiceStarred;
  if (state.tfMemorized?.length) out.tm = state.tfMemorized;
  if (state.tfStarred?.length) out.ts = state.tfStarred;
  if (state.shortMemorized?.length) out.sm = state.shortMemorized;
  if (state.shortStarred?.length) out.ss = state.shortStarred;
  if (state.calcMemorized?.length) out.km = state.calcMemorized;
  if (state.calcStarred?.length) out.ks = state.calcStarred;
  if (state.compMemorized?.length) out.om = state.compMemorized;
  if (state.compStarred?.length) out.os = state.compStarred;

  if (state.practiceChoiceAnswers && Object.keys(state.practiceChoiceAnswers).length > 0) {
    out.pa = state.practiceChoiceAnswers;
  }
  if (state.practiceChoiceWrongCounts && Object.keys(state.practiceChoiceWrongCounts).length > 0) {
    out.pw = state.practiceChoiceWrongCounts;
  }
  if (state.practiceTfAnswers && Object.keys(state.practiceTfAnswers).length > 0) {
    out.ta = state.practiceTfAnswers;
  }
  if (state.practiceTfWrongCounts && Object.keys(state.practiceTfWrongCounts).length > 0) {
    out.tw = state.practiceTfWrongCounts;
  }

  const att = state.practiceAttempted;
  if (att) {
    const compactAtt: Record<string, number[]> = {};
    if (att.choice?.length) compactAtt.c = att.choice;
    if (att.tf?.length) compactAtt.t = att.tf;
    if (att.short?.length) compactAtt.s = att.short;
    if (att.calc?.length) compactAtt.k = att.calc;
    if (att.comp?.length) compactAtt.o = att.comp;
    if (Object.keys(compactAtt).length > 0) out.at = compactAtt;
  }

  if (state.examHistory?.length) out.eh = state.examHistory;
  return out;
}

function expandCompactState(obj: Record<string, unknown>): UserMasteryState {
  const att = (obj.at && typeof obj.at === 'object' ? obj.at : {}) as Record<string, unknown>;
  return {
    memorized: sanitizeNumberArray(obj.m),
    starred: sanitizeNumberArray(obj.s),
    homeworkCompleted: sanitizeNumberArray(obj.h),
    choiceMemorized: sanitizeNumberArray(obj.cm),
    choiceStarred: sanitizeNumberArray(obj.cs),
    tfMemorized: sanitizeNumberArray(obj.tm),
    tfStarred: sanitizeNumberArray(obj.ts),
    shortMemorized: sanitizeNumberArray(obj.sm),
    shortStarred: sanitizeNumberArray(obj.ss),
    calcMemorized: sanitizeNumberArray(obj.km),
    calcStarred: sanitizeNumberArray(obj.ks),
    compMemorized: sanitizeNumberArray(obj.om),
    compStarred: sanitizeNumberArray(obj.os),
    practiceChoiceAnswers: sanitizeChoiceMap(obj.pa),
    practiceChoiceWrongCounts: sanitizeWrongCounts(obj.pw),
    practiceTfAnswers: sanitizeBooleanMap(obj.ta),
    practiceTfWrongCounts: sanitizeWrongCounts(obj.tw),
    practiceAttempted: {
      choice: sanitizeNumberArray(att.c),
      tf: sanitizeNumberArray(att.t),
      short: sanitizeNumberArray(att.s),
      calc: sanitizeNumberArray(att.k),
      comp: sanitizeNumberArray(att.o),
    },
    examHistory: Array.isArray(obj.eh) ? (obj.eh as UserMasteryState['examHistory']) : [],
  };
}

function normalizeFullState(raw: Partial<UserMasteryState>): UserMasteryState {
  const att = raw.practiceAttempted;
  return {
    memorized: sanitizeNumberArray(raw.memorized),
    starred: sanitizeNumberArray(raw.starred),
    homeworkCompleted: sanitizeNumberArray(raw.homeworkCompleted),
    choiceMemorized: sanitizeNumberArray(raw.choiceMemorized),
    choiceStarred: sanitizeNumberArray(raw.choiceStarred),
    tfMemorized: sanitizeNumberArray(raw.tfMemorized),
    tfStarred: sanitizeNumberArray(raw.tfStarred),
    shortMemorized: sanitizeNumberArray(raw.shortMemorized),
    shortStarred: sanitizeNumberArray(raw.shortStarred),
    calcMemorized: sanitizeNumberArray(raw.calcMemorized),
    calcStarred: sanitizeNumberArray(raw.calcStarred),
    compMemorized: sanitizeNumberArray(raw.compMemorized),
    compStarred: sanitizeNumberArray(raw.compStarred),
    practiceChoiceAnswers: sanitizeChoiceMap(raw.practiceChoiceAnswers),
    practiceChoiceWrongCounts: sanitizeWrongCounts(raw.practiceChoiceWrongCounts),
    practiceTfAnswers: sanitizeBooleanMap(raw.practiceTfAnswers),
    practiceTfWrongCounts: sanitizeWrongCounts(raw.practiceTfWrongCounts),
    practiceAttempted: {
      choice: sanitizeNumberArray(att?.choice),
      tf: sanitizeNumberArray(att?.tf),
      short: sanitizeNumberArray(att?.short),
      calc: sanitizeNumberArray(att?.calc),
      comp: sanitizeNumberArray(att?.comp),
    },
    examHistory: Array.isArray(raw.examHistory) ? raw.examHistory : [],
  };
}

/** Encode mastery state into a compact portable offline sync code (SI3:<base64url>). */
export function encodeSyncCode(state: UserMasteryState): string {
  const json = JSON.stringify(compactState(state));
  const bytes = new TextEncoder().encode(json);
  return `${SYNC_CODE_PREFIX}${bytesToBase64Url(bytes)}`;
}

/** Decode an SI3:<base64url> sync code (or raw JSON fallback) into a normalized UserMasteryState. */
export function decodeSyncCode(input: string): UserMasteryState | null {
  const trimmed = (input || '').trim();
  if (!trimmed) return null;
  try {
    if (trimmed.startsWith(SYNC_CODE_PREFIX)) {
      const payload = trimmed.slice(SYNC_CODE_PREFIX.length).trim();
      const bytes = base64UrlToBytes(payload);
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      return expandCompactState(parsed as Record<string, unknown>);
    }
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const candidate = (parsed as { data?: unknown }).data ?? parsed;
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
      return normalizeFullState(candidate as Partial<UserMasteryState>);
    }
    return null;
  } catch {
    return null;
  }
}

export function computeStateDigest(state: UserMasteryState): string {
  return JSON.stringify(compactState(state));
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function formatSyncError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const e = err as { name?: string; message?: string };
    if (e.name === 'AbortError') return '连接云端超时，请稍后重试';
    if (e.message) return e.message;
  }
  return fallback;
}

class CloudSyncManager {
  private accountKey = 'sec_inv_sync_account';
  private autoSyncKey = 'sec_inv_auto_sync_enabled';
  private lastSyncedKey = 'sec_inv_last_synced_time';
  private channel: BroadcastChannel | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners: Set<SyncListener> = new Set();
  private isSyncing = false;
  private lastSyncedDigest = '';
  private onExternalUpdate: ((state: Partial<UserMasteryState>) => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel('sec_inv_study_sync_channel');
        this.channel.onmessage = (e) => {
          if (e.data?.type === 'STATE_UPDATE' && e.data?.state) {
            const incoming = e.data.state as UserMasteryState;
            this.lastSyncedDigest = computeStateDigest(incoming);
            this.onExternalUpdate?.(incoming);
            this.emitStatus('已与同设备其他标签页同步');
          }
        };
      } catch (err) {
        console.warn('BroadcastChannel error', err);
      }
    }
  }

  public registerExternalUpdateHandler(fn: (state: Partial<UserMasteryState>) => void) {
    this.onExternalUpdate = fn;
  }

  public subscribe(fn: SyncListener): () => void {
    this.listeners.add(fn);
    fn(this.getStatus());
    return () => this.listeners.delete(fn);
  }

  public getCloudKey(account: string): string {
    const normalized = account.trim().toLowerCase();
    return `si_nwafu_${sha256Hex(CLOUD_NAMESPACE + normalized).slice(0, 28)}`;
  }

  public getAccount(): string {
    if (!hasLocalStorage()) return '';
    return (localStorage.getItem(this.accountKey) || '').trim();
  }

  public setAccount(account: string, enableAutoSync = false) {
    const trimmed = account.trim();
    if (hasLocalStorage()) {
      if (trimmed) {
        localStorage.setItem(this.accountKey, trimmed);
        if (enableAutoSync) {
          localStorage.setItem(this.autoSyncKey, 'true');
        }
      } else {
        localStorage.removeItem(this.accountKey);
        localStorage.removeItem(this.lastSyncedKey);
      }
    }
    this.emitStatus();
  }

  public clearAccount() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (hasLocalStorage()) {
      localStorage.removeItem(this.accountKey);
      localStorage.removeItem(this.lastSyncedKey);
    }
    this.lastSyncedDigest = '';
    this.emitStatus('已退出账号');
  }

  public isAutoSyncEnabled(): boolean {
    if (!hasLocalStorage()) return true;
    return localStorage.getItem(this.autoSyncKey) !== 'false';
  }

  public setAutoSyncEnabled(enabled: boolean) {
    if (hasLocalStorage()) {
      localStorage.setItem(this.autoSyncKey, enabled ? 'true' : 'false');
    }
    this.emitStatus(enabled ? '自动同步已开启' : '自动同步已暂停');
  }

  public getLastSyncedAt(): number | null {
    if (!hasLocalStorage()) return null;
    const val = localStorage.getItem(this.lastSyncedKey);
    return val ? parseInt(val, 10) : null;
  }

  private setLastSyncedAt(ts: number) {
    if (hasLocalStorage()) {
      localStorage.setItem(this.lastSyncedKey, ts.toString());
    }
  }

  public getStatus(customText?: string): SyncStatus {
    const account = this.getAccount();
    const autoSyncEnabled = this.isAutoSyncEnabled();
    const text =
      customText ||
      (this.isSyncing
        ? '正在同步中...'
        : account
        ? autoSyncEnabled
          ? `自动同步已开启 (${account})`
          : `已填账号 (${account})，可手动同步`
        : '输入账号即可开启多端同步');
    return {
      account,
      autoSyncEnabled,
      isSyncing: this.isSyncing,
      lastSyncedAt: this.getLastSyncedAt(),
      statusText: text,
    };
  }

  private emitStatus(text?: string) {
    const s = this.getStatus(text);
    this.listeners.forEach((fn) => fn(s));
  }

  public markSyncedDigest(state: UserMasteryState) {
    this.lastSyncedDigest = computeStateDigest(state);
  }

  public triggerAutoSync(state: UserMasteryState) {
    const account = this.getAccount();
    if (!account || !this.isAutoSyncEnabled()) return;
    const digest = computeStateDigest(state);
    if (digest === this.lastSyncedDigest) return;
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.backupToCloud(account, state, false).catch((e) => console.warn('Auto sync fail', e));
    }, 2000);
  }

  public broadcastLocalChange(state: UserMasteryState) {
    try {
      this.channel?.postMessage({ type: 'STATE_UPDATE', state });
    } catch (e) {
      console.warn('Broadcast error', e);
    }
  }

  /** Backup current progress to cloud under a short custom account (e.g. "zsz"). */
  public async backupToCloud(
    account: string,
    state: UserMasteryState,
    force = true
  ): Promise<CloudSyncResult> {
    const acc = account.trim();
    if (!acc) return { ok: false, error: '请先输入自定义备考账号（如：zsz）' };

    this.setAccount(acc, true);
    const digest = computeStateDigest(state);
    if (!force && digest === this.lastSyncedDigest) {
      return { ok: true, updatedAt: this.getLastSyncedAt() || Date.now() };
    }

    this.isSyncing = true;
    this.emitStatus('正在备份到云端...');

    try {
      const cloudKey = this.getCloudKey(acc);
      const encoded = encodeSyncCode(state);
      const ts = Date.now();
      const body = new URLSearchParams({
        v: '3',
        ts: String(ts),
        p: encoded,
      });

      const resp = await fetchWithTimeout(`${DWEET_WRITE_URL}${cloudKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const resJson = (await resp.json()) as {
        this?: string;
        with?: { content?: { p?: string } };
      };
      if (resJson?.this !== 'succeeded' || resJson?.with?.content?.p !== encoded) {
        throw new Error('云端写入校验失败，数据未保存');
      }

      this.lastSyncedDigest = digest;
      this.setLastSyncedAt(ts);
      this.isSyncing = false;
      this.emitStatus(`已备份到云端 (${acc})`);
      return { ok: true, updatedAt: ts };
    } catch (err) {
      this.isSyncing = false;
      const message = formatSyncError(err, '网络请求失败');
      this.emitStatus(`备份失败: ${message}`);
      return { ok: false, error: message };
    }
  }

  /** Pull latest progress from cloud for the given short custom account. */
  public async syncFromCloud(account: string): Promise<CloudSyncResult> {
    const acc = account.trim();
    if (!acc) return { ok: false, error: '请先输入自定义备考账号（如：zsz）' };

    this.setAccount(acc, true);
    this.isSyncing = true;
    this.emitStatus('正在从云端同步...');

    try {
      const cloudKey = this.getCloudKey(acc);
      const resp = await fetchWithTimeout(`${DWEET_READ_URL}${cloudKey}?_t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const parsed = (await resp.json()) as {
        this?: string;
        with?: Array<{ content?: { p?: string; ts?: string | number } }>;
      };

      if (parsed?.this === 'failed' || !Array.isArray(parsed?.with) || parsed.with.length === 0) {
        this.isSyncing = false;
        this.emitStatus(`云端暂无「${acc}」的备份`);
        return { ok: true, found: false };
      }

      const latest = parsed.with[0]?.content;
      const decoded = typeof latest?.p === 'string' ? decodeSyncCode(latest.p) : null;
      if (!decoded) {
        this.isSyncing = false;
        this.emitStatus('云端数据格式无法识别');
        return { ok: false, error: '云端数据格式无法识别' };
      }

      const ts = Number(latest?.ts) || Date.now();
      this.lastSyncedDigest = computeStateDigest(decoded);
      this.setLastSyncedAt(ts);
      this.isSyncing = false;
      this.emitStatus(`已从云端同步 (${acc})`);
      return { ok: true, found: true, state: decoded, updatedAt: ts };
    } catch (err) {
      this.isSyncing = false;
      const message = formatSyncError(err, '拉取失败');
      this.emitStatus(`同步失败: ${message}`);
      return { ok: false, error: message };
    }
  }

  public pushToCloud(state: UserMasteryState, force = false): Promise<CloudSyncResult> {
    return this.backupToCloud(this.getAccount(), state, force);
  }

  public pullFromCloud(overrideAccount?: string): Promise<CloudSyncResult> {
    return this.syncFromCloud(overrideAccount ?? this.getAccount());
  }

  /** Build a mobile direct-open URL embedding account + compact SI3 snapshot (falls back to sync=pull if too large). */
  public generateMobileDirectUrl(state: UserMasteryState, accountOverride?: string): string {
    const account = (accountOverride ?? this.getAccount()).trim() || 'guest';
    const baseUrl =
      typeof window !== 'undefined'
        ? window.location.origin + window.location.pathname
        : 'https://coolzs77.github.io/securities-investment-study-console/';

    const fullCode = encodeSyncCode(state);
    let url = `${baseUrl}?account=${encodeURIComponent(account)}&p=${encodeURIComponent(fullCode)}`;
    if (url.length > 2000) {
      const liteCode = encodeSyncCode({ ...state, examHistory: [] });
      url = `${baseUrl}?account=${encodeURIComponent(account)}&p=${encodeURIComponent(liteCode)}`;
    }
    if (url.length > 2000) {
      url = `${baseUrl}?account=${encodeURIComponent(account)}&sync=pull`;
    }
    return url;
  }

  /** Handle ?account=...&p=SI3:... or ?account=...&sync=pull on startup and clean query params. */
  public checkUrlParamsOnStartup(onImport: (state: UserMasteryState) => void): string | null {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlAccount = (params.get('account') || params.get('syncId') || '').trim();
      const payload = params.get('p') || params.get('syncCode');
      const shouldPull = params.get('sync') === 'pull';

      const cleanUrl = () => {
        try {
          window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
        } catch {
          // Ignore history errors
        }
      };

      if (urlAccount) {
        this.setAccount(urlAccount, true);
      }

      if (payload) {
        const decoded = decodeSyncCode(payload);
        if (decoded) {
          this.markSyncedDigest(decoded);
          onImport(decoded);
          this.setLastSyncedAt(Date.now());
          this.emitStatus('已通过直达链接恢复进度');
        }
        cleanUrl();
        return urlAccount || null;
      }

      if (urlAccount && shouldPull) {
        this.syncFromCloud(urlAccount).then((res) => {
          if (res.ok && res.found && res.state) {
            onImport(res.state as UserMasteryState);
          }
          cleanUrl();
        });
      }

      return urlAccount || null;
    } catch {
      return null;
    }
  }
}

export const syncService = new CloudSyncManager();
