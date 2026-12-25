import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Smartphone,
  Copy,
  Check,
  CheckCircle2,
  QrCode,
  UserCheck,
  LogOut,
  X,
  UploadCloud,
  DownloadCloud,
  Loader2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import QRCode from 'qrcode';
import { UserMasteryState } from '../data/types';
import {
  syncService,
  SyncStatus,
  encodeSyncCode,
  decodeSyncCode,
} from '../services/syncService';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: UserMasteryState;
  onImportState: (imported: UserMasteryState) => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  state,
  onImportState,
}) => {
  const [accountInput, setAccountInput] = useState('');
  const [offlineInput, setOfflineInput] = useState('');
  const [showOfflineImport, setShowOfflineImport] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => syncService.getStatus());
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingAction, setPendingAction] = useState<'backup' | 'pull' | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrFailed, setQrFailed] = useState<boolean>(false);

  const directUrl = useMemo(() => {
    if (!isOpen) return '';
    return syncService.generateMobileDirectUrl(state, accountInput || syncStatus.account);
  }, [isOpen, state, accountInput, syncStatus.account]);

  useEffect(() => {
    if (isOpen) {
      setAccountInput(syncService.getAccount());
      setSyncStatus(syncService.getStatus());
      setNotice(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return syncService.subscribe((status) => {
      setSyncStatus(status);
    });
  }, []);

  useEffect(() => {
    if (!isOpen || !directUrl) return;
    let active = true;
    setQrFailed(false);
    QRCode.toDataURL(directUrl, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#1c1917', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrFailed(true);
      });
    return () => {
      active = false;
    };
  }, [isOpen, directUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatTime = (ts: number | null) => {
    if (!ts) return '尚未同步';
    const diffSec = Math.floor((Date.now() - ts) / 1000);
    if (diffSec < 60) return '刚刚';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const countSummary = (s: Partial<UserMasteryState>) => {
    const rec = (s.memorized || []).length;
    const objAns =
      Object.keys(s.practiceChoiceAnswers || {}).length +
      Object.keys(s.practiceTfAnswers || {}).length;
    const star =
      (s.starred || []).length +
      (s.choiceStarred || []).length +
      (s.tfStarred || []).length +
      (s.shortStarred || []).length +
      (s.calcStarred || []).length +
      (s.compStarred || []).length;
    return `${rec} 条速记、${objAns} 道客观题、${star} 条收藏`;
  };

  const handleBackupToCloud = async () => {
    const val = accountInput.trim();
    if (!val) {
      setNotice({ type: 'err', text: '请先输入自定义备考账号（如：zsz）' });
      return;
    }
    setPendingAction('backup');
    setNotice(null);
    const res = await syncService.backupToCloud(val, state, true);
    setPendingAction(null);
    if (res.ok) {
      setNotice({
        type: 'ok',
        text: `已备份到云端（${countSummary(state)}），已开启静默自动同步`,
      });
    } else {
      setNotice({ type: 'err', text: `备份失败：${res.error || '请检查网络后重试'}` });
    }
  };

  const handleSyncFromCloud = async () => {
    const val = accountInput.trim();
    if (!val) {
      setNotice({ type: 'err', text: '请先输入自定义备考账号（如：zsz）' });
      return;
    }
    setPendingAction('pull');
    setNotice(null);
    const res = await syncService.syncFromCloud(val);
    setPendingAction(null);
    if (!res.ok) {
      setNotice({ type: 'err', text: `同步失败：${res.error || '请检查网络后重试'}` });
      return;
    }
    if (!res.found || !res.state) {
      setNotice({
        type: 'err',
        text: `云端暂无账号「${val}」的记录，请先在原设备点击「备份到云端」`,
      });
      return;
    }
    onImportState(res.state as UserMasteryState);
    setNotice({
      type: 'ok',
      text: `已从云端同步进度（${countSummary(res.state)}），已开启静默自动同步`,
    });
  };

  const handleClearAccount = () => {
    syncService.clearAccount();
    setAccountInput('');
    setNotice({ type: 'ok', text: '已退出账号（本地进度已保留）' });
  };

  const handleCopyLink = () => {
    if (!directUrl) return;
    navigator.clipboard.writeText(directUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyOfflineCode = () => {
    const code = encodeSyncCode(state);
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setNotice({ type: 'ok', text: '已复制离线口令（SI3:…），粘贴到另一设备即可无网络同步' });
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleImportOfflineCode = (e: React.FormEvent) => {
    e.preventDefault();
    const decoded = decodeSyncCode(offlineInput);
    if (!decoded) {
      setNotice({ type: 'err', text: '离线口令格式无效，请完整复制 SI3: 开头的字符串' });
      return;
    }
    onImportState(decoded);
    setOfflineInput('');
    setShowOfflineImport(false);
    setNotice({ type: 'ok', text: `已通过离线口令导入（${countSummary(decoded)}）` });
  };

  const modalNode = (
    <div
      data-portal-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-950/45 dark:bg-black/65 backdrop-blur-sm overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sync-modal-title"
        className="bg-[var(--paper-surface,#fbf8f1)] dark:bg-[#191815] text-stone-800 dark:text-stone-100 rounded-2xl shadow-2xl border border-[var(--paper-border,rgba(162,142,112,0.4))] w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Compact Modal Header */}
        <div className="px-5 py-3.5 border-b border-[var(--paper-border,rgba(162,142,112,0.3))] bg-[var(--paper-inner,#f4eee1)]/65 dark:bg-stone-900/50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-sky-500/12 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/20 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 id="sync-modal-title" className="font-bold text-stone-900 dark:text-stone-100 text-sm leading-tight">
                云端同步
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                输入自定义账号（如 zsz），两台设备输入相同账号即可同步
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭同步弹窗"
            className="w-7 h-7 rounded-lg text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/70 dark:hover:bg-stone-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto overscroll-contain space-y-4">
          {notice && (
            <div
              aria-live="polite"
              className={`px-3 py-2.5 rounded-xl text-xs flex items-center gap-2 border ${
                notice.type === 'ok'
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-200/90 dark:border-emerald-800/80'
                  : 'bg-rose-50/90 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 border-rose-200/90 dark:border-rose-800/80'
              }`}
            >
              {notice.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              )}
              <span className="leading-snug">{notice.text}</span>
            </div>
          )}

          {/* 2-Column Layout: Left Account + Cloud Actions, Right Direct-Snapshot QR */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_188px] gap-4 items-stretch">
            {/* Left Column */}
            <div className="flex flex-col justify-between gap-3 min-w-0 bg-[var(--paper-inner,#f4eee1)]/55 dark:bg-stone-900/45 border border-[var(--paper-border,rgba(162,142,112,0.3))] rounded-xl p-3.5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-stone-800 dark:text-stone-100 text-xs flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    自定义备考账号
                  </span>
                  {syncStatus.account && syncStatus.autoSyncEnabled && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      自动同步
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  name="syncAccount"
                  aria-label="自定义备考账号"
                  value={accountInput}
                  onChange={(e) => setAccountInput(e.target.value)}
                  placeholder="输入你的账号（如：zsz）"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white/80 dark:bg-stone-950/60 border border-[var(--paper-border,rgba(162,142,112,0.45))] text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 focus:border-sky-500 transition-colors"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={pendingAction !== null}
                    onClick={handleBackupToCloud}
                    className="py-2.5 px-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    {pendingAction === 'backup' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>备份到云端</span>
                  </button>

                  <button
                    type="button"
                    disabled={pendingAction !== null}
                    onClick={handleSyncFromCloud}
                    className="py-2.5 px-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    {pendingAction === 'pull' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <DownloadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>从云端同步</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-dashed border-[var(--paper-border,rgba(162,142,112,0.35))]">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={syncStatus.autoSyncEnabled}
                      aria-label="自动同步"
                      onClick={() => syncService.setAutoSyncEnabled(!syncStatus.autoSyncEnabled)}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                        syncStatus.autoSyncEnabled
                          ? 'bg-sky-600 dark:bg-sky-500'
                          : 'bg-stone-300 dark:bg-stone-700'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          syncStatus.autoSyncEnabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className="text-stone-700 dark:text-stone-200 font-medium">自动同步</span>
                  </div>
                  <span className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
                    {formatTime(syncStatus.lastSyncedAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
                  <span className="truncate">{syncStatus.statusText}</span>
                  {syncStatus.account && (
                    <button
                      type="button"
                      onClick={handleClearAccount}
                      className="text-rose-600 dark:text-rose-400 hover:text-rose-700 flex items-center gap-0.5 shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3 h-3" aria-hidden="true" />
                      <span>退出</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Direct-Snapshot QR Code */}
            <div className="bg-[var(--paper-inner,#f4eee1)]/55 dark:bg-stone-900/45 border border-[var(--paper-border,rgba(162,142,112,0.3))] rounded-xl p-3 flex flex-col items-center justify-center gap-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700 dark:text-stone-200">
                <QrCode className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>手机扫码直达</span>
              </div>
              <div className="w-32 h-32 rounded-lg border border-stone-200/80 dark:border-stone-700 bg-white p-1.5 shadow-sm flex items-center justify-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="手机同步二维码"
                    width={120}
                    height={120}
                    className="w-full h-full block"
                  />
                ) : qrFailed ? (
                  <span className="text-[11px] text-stone-400 text-center px-1">请复制下方链接打开</span>
                ) : (
                  <Loader2 className="w-5 h-5 animate-spin text-sky-500" />
                )}
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center justify-center gap-1 px-2.5 py-1.5 bg-[var(--paper-surface,#fbf8f1)] dark:bg-stone-800/80 hover:bg-white dark:hover:bg-stone-800 border border-[var(--paper-border,rgba(162,142,112,0.4))] rounded-lg text-[11px] font-semibold text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copiedLink ? '已复制链接' : '复制手机直达链接'}</span>
              </button>
            </div>
          </div>

          {/* Compact Offline Sync Code Fallback */}
          <div className="pt-3 border-t border-dashed border-[var(--paper-border,rgba(162,142,112,0.35))] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-stone-600 dark:text-stone-400">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                离线口令（免网络兜底）
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyOfflineCode}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--paper-border,rgba(162,142,112,0.4))] bg-[var(--paper-inner,#f4eee1)]/70 dark:bg-stone-800/70 hover:bg-white dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 font-semibold transition-colors cursor-pointer"
                >
                  {copiedCode ? (
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{copiedCode ? '已复制口令' : '复制离线口令'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowOfflineImport((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--paper-border,rgba(162,142,112,0.4))] bg-transparent hover:bg-stone-200/50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 font-semibold transition-colors cursor-pointer"
                >
                  <span>{showOfflineImport ? '收起导入' : '粘贴导入口令'}</span>
                </button>
              </div>
            </div>

            {showOfflineImport && (
              <form onSubmit={handleImportOfflineCode} className="flex gap-2">
                <input
                  type="text"
                  value={offlineInput}
                  onChange={(e) => setOfflineInput(e.target.value)}
                  placeholder="粘贴 SI3:... 离线口令"
                  autoComplete="off"
                  spellCheck={false}
                  className="flex-1 px-3 py-1.5 text-xs font-mono rounded-xl border border-[var(--paper-border,rgba(162,142,112,0.45))] bg-white/70 dark:bg-stone-900/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 text-stone-800 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-stone-800 dark:bg-sky-600 hover:bg-stone-900 dark:hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  导入
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
