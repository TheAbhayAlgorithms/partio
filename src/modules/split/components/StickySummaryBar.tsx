import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Person } from '@/core/db';
import type { PersonShare } from '@/core/engine';
import { Button } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface StickySummaryBarProps {
  effectiveTotal: number;
  perPerson: PersonShare[];
  peopleById: Map<string, Person>;
  currencyCode: string;
  currencySymbol: string;
}

export function StickySummaryBar({
  effectiveTotal,
  perPerson,
  peopleById,
  currencyCode,
  currencySymbol,
}: StickySummaryBarProps) {
  const navigate = useNavigate();

  return (
    <div className="sticky bottom-16 z-20 rounded-2xl border border-border-strong bg-surface-elevated/95 p-3.5 shadow-lg backdrop-blur md:bottom-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-medium text-text-muted">Total</span>
            <span className="text-lg font-bold tabular-nums text-text">
              {formatCurrency(effectiveTotal, currencyCode, currencySymbol)}
            </span>
          </div>
          {perPerson.length > 0 && (
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-text-muted">
              {perPerson.map((share) => {
                const person = peopleById.get(share.personId);
                return (
                  <span key={share.personId} className="tabular-nums">
                    {person?.name ?? 'Unknown'}:{' '}
                    <strong className="text-text">
                      {formatCurrency(share.grandShare, currencyCode, currencySymbol)}
                    </strong>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <Button onClick={() => navigate('/result')} size="sm">
          Result
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
