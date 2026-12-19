import { Download, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/db';
import { useSettings } from '@/shared/hooks';
import { daysSince } from '@/shared/utils';

const REMINDER_DAYS = 14;

export function BackupReminderBanner() {
  const { settings, updateSettings } = useSettings();
  const hasData = useLiveQuery(async () => {
    const [splitsCount, itemsCount] = await Promise.all([
      db.splits.where('status').equals('completed').count(),
      db.items.count(),
    ]);
    return splitsCount > 0 || itemsCount > 0;
  }, []);

  if (!hasData) return null;

  const needsBackup =
    settings.lastBackupAt === null
      ? daysSince(settings.createdAt) >= REMINDER_DAYS
      : daysSince(settings.lastBackupAt) >= REMINDER_DAYS;

  const recentlyDismissed =
    settings.backupBannerDismissedAt !== null &&
    daysSince(settings.backupBannerDismissedAt) < REMINDER_DAYS;

  if (!needsBackup || recentlyDismissed) return null;

  return (
    <div
      role="region"
      aria-label="Backup reminder"
      className="flex items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-accent-subtle px-4 py-3 text-sm text-text"
    >
      <div className="flex items-center gap-2.5">
        <Download className="h-4 w-4 shrink-0 text-accent" />
        <span>
          It&apos;s been over 14 days since your last backup.{' '}
          <Link to="/settings" className="font-semibold text-accent underline">
            Export a backup
          </Link>{' '}
          to keep your data safe.
        </span>
      </div>
      <button
        type="button"
        aria-label="Dismiss backup reminder"
        onClick={() => updateSettings({ backupBannerDismissedAt: Date.now() })}
        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-text-muted hover:bg-surface/50 hover:text-text"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
