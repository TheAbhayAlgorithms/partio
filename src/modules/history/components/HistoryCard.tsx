import { Calendar, ChevronRight, Users } from 'lucide-react';
import type { Person, Split } from '@/core/db';
import { Card } from '@/shared/ui';
import { formatCurrency, formatShortDate } from '@/shared/utils';

interface HistoryCardProps {
  split: Split;
  peopleById: Map<string, Person>;
  currencyCode: string;
  currencySymbol: string;
  onClick: () => void;
}

export function HistoryCard({
  split,
  peopleById,
  currencyCode,
  currencySymbol,
  onClick,
}: HistoryCardProps) {
  const total = split.frozenResult?.effectiveTotal ?? split.declaredTotal ?? 0;
  const dateLabel = formatShortDate(split.completedAt ?? split.createdAt);
  const participantNames = split.participantIds
    .map((id) => peopleById.get(id)?.name)
    .filter(Boolean)
    .join(', ');

  return (
    <Card padding="none" className="overflow-hidden transition-colors hover:border-border-strong">
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between gap-4 p-4 text-left"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate text-base font-semibold text-text">
            {split.title}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
            </span>
            <span className="inline-flex items-center gap-1 truncate">
              <Users className="h-3.5 w-3.5 shrink-0" />
              {participantNames || `${split.participantIds.length} people`}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="text-base font-bold tabular-nums text-text">
            {formatCurrency(total, currencyCode, currencySymbol)}
          </span>
          <ChevronRight className="h-5 w-5 text-text-muted" />
        </div>
      </button>
    </Card>
  );
}
