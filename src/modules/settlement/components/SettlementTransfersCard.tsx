import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Person } from '@/core/db';
import type { Transfer } from '@/core/engine';
import { PersonAvatar } from '@/modules/people';
import { Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface SettlementTransfersCardProps {
  transfers: Transfer[];
  peopleById: Map<string, Person>;
  currencyCode: string;
  currencySymbol: string;
}

export function SettlementTransfersCard({
  transfers,
  peopleById,
  currencyCode,
  currencySymbol,
}: SettlementTransfersCardProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Who pays whom</h2>

      {transfers.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl bg-success-subtle px-4 py-3 text-sm font-medium text-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Everyone is settled up. No payments needed.</span>
        </div>
      ) : (
        <ul className="space-y-2">
          {transfers.map((t, idx) => {
            const from = peopleById.get(t.fromPersonId);
            const to = peopleById.get(t.toPersonId);
            const fromName = from?.name ?? 'Unknown';
            const toName = to?.name ?? 'Unknown';
            const formatted = formatCurrency(t.amount, currencyCode, currencySymbol);

            return (
              <li
                key={`${t.fromPersonId}-${t.toPersonId}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle px-4 py-3"
              >
                <div className="flex items-center gap-2 text-sm text-text">
                  {from && <PersonAvatar person={from} size="sm" />}
                  <span>
                    <strong>{fromName}</strong> pays{' '}
                    <strong>{toName}</strong>{' '}
                    <span className="font-semibold tabular-nums text-accent">
                      {formatted}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-text-muted">
                  <span>{fromName}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>{toName}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
