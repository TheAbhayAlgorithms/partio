import { useMemo, useState } from 'react';
import { Clock, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { listTrash } from '@/core/db';
import type { Split } from '@/core/db';
import { useSettings } from '@/shared/hooks';
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  useToastStore,
} from '@/shared/ui';
import { formatCurrency, formatShortDate } from '@/shared/utils';
import { useHistory } from '../hooks/useHistory';
import { HistoryCard } from './HistoryCard';
import { HistoryDetailModal } from './HistoryDetailModal';

export function HistoryPage() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const showToast = useToastStore((s) => s.showToast);
  const {
    splits,
    peopleById,
    itemsBySplitId,
    isLoading,
    duplicateSplit,
    deleteToTrash,
    restoreSplit,
  } = useHistory();

  const trashItems = useLiveQuery(() => listTrash(), []);
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedSplit, setSelectedSplit] = useState<Split | null>(null);
  const [trashOpen, setTrashOpen] = useState(false);

  const filteredSplits = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs = fromDate ? new Date(fromDate).setHours(0, 0, 0, 0) : null;
    const toMs = toDate ? new Date(toDate).setHours(23, 59, 59, 999) : null;

    return splits.filter((split) => {
      const ts = split.completedAt ?? split.createdAt;
      if (fromMs !== null && ts < fromMs) return false;
      if (toMs !== null && ts > toMs) return false;

      if (!q) return true;
      if (split.title.toLowerCase().includes(q)) return true;

      const participantMatch = split.participantIds.some((id) =>
        peopleById.get(id)?.name.toLowerCase().includes(q),
      );
      if (participantMatch) return true;

      const splitItems = itemsBySplitId.get(split.id) ?? [];
      return splitItems.some((item) => item.name.toLowerCase().includes(q));
    });
  }, [splits, search, fromDate, toDate, peopleById, itemsBySplitId]);

  const handleDuplicate = async (splitId: string) => {
    await duplicateSplit(splitId);
    setSelectedSplit(null);
    showToast('Duplicated into Current Split', { variant: 'success' });
    navigate('/');
  };

  const handleDeleteToTrash = async (splitId: string) => {
    await deleteToTrash(splitId);
    showToast('Moved to Trash (kept for 30 days)', { variant: 'info' });
  };

  const handleRestore = async (splitId: string) => {
    await restoreSplit(splitId);
    showToast('Split restored to History', { variant: 'success' });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-surface-subtle" />
        <div className="h-24 animate-pulse rounded-2xl bg-surface-subtle" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">History</h1>
          <p className="text-sm text-text-muted">
            {splits.length} completed {splits.length === 1 ? 'split' : 'splits'}
          </p>
        </div>

        {(trashItems?.length ?? 0) > 0 && (
          <Button variant="secondary" size="sm" onClick={() => setTrashOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Trash ({trashItems?.length})
          </Button>
        )}
      </div>

      {splits.length > 0 && (
        <Card className="grid gap-3 sm:grid-cols-[1fr_150px_150px] sm:items-end">
          <div className="relative">
            <Input
              label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title, person, or item..."
            />
          </div>
          <Input
            label="From"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <Input
            label="To"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </Card>
      )}

      {splits.length === 0 ? (
        <EmptyState
          icon={<Clock className="h-6 w-6" />}
          title="No completed splits yet"
          description="When you finish a split and tap Split Completed, it will be archived here."
        />
      ) : filteredSplits.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No matching splits"
          description="Try clearing your search query or date filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setFromDate('');
                setToDate('');
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredSplits.map((split) => (
            <HistoryCard
              key={split.id}
              split={split}
              peopleById={peopleById}
              currencyCode={settings.currencyCode}
              currencySymbol={settings.currencySymbol}
              onClick={() => setSelectedSplit(split)}
            />
          ))}
        </div>
      )}

      <HistoryDetailModal
        split={selectedSplit}
        items={selectedSplit ? (itemsBySplitId.get(selectedSplit.id) ?? []) : []}
        peopleById={peopleById}
        currencyCode={settings.currencyCode}
        currencySymbol={settings.currencySymbol}
        onClose={() => setSelectedSplit(null)}
        onDuplicate={handleDuplicate}
        onDeleteToTrash={handleDeleteToTrash}
      />

      <Modal
        open={trashOpen}
        onClose={() => setTrashOpen(false)}
        title="Trash (30-day retention)"
      >
        {(trashItems?.length ?? 0) === 0 ? (
          <p className="text-sm text-text-muted">Trash is empty.</p>
        ) : (
          <div className="space-y-2.5">
            {trashItems?.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-text">
                    {entry.split.title}
                  </p>
                  <p className="text-xs text-text-muted">
                    Deleted {formatShortDate(entry.deletedAt)} •{' '}
                    {formatCurrency(
                      entry.split.frozenResult?.effectiveTotal ??
                        entry.split.declaredTotal ??
                        0,
                      settings.currencyCode,
                      settings.currencySymbol,
                    )}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleRestore(entry.id)}
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore
                </Button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
