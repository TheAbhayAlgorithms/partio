import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { completeActiveSplit, undoSplitCompletion } from '@/core/db';
import type { FrozenSplitResult } from '@/core/db';
import { useActiveSplit } from '@/modules/split';
import { useSettings } from '@/shared/hooks';
import { Button, Card, EmptyState, useToastStore } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';
import { CompleteSplitModal } from './CompleteSplitModal';
import { PerPersonBreakdownCard } from './PerPersonBreakdownCard';
import { SettlementTransfersCard } from './SettlementTransfersCard';

export function ResultPage() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const showToast = useToastStore((s) => s.showToast);
  const { split, peopleById, calculation, isLoading } = useActiveSplit();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (isLoading || !split) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-surface-subtle" />
        <div className="h-40 animate-pulse rounded-2xl bg-surface-subtle" />
      </div>
    );
  }

  const { effectiveTotal, itemsTotal } = calculation.reconciliation;
  const hasAnything = effectiveTotal > 0;

  const handleCompleteSplit = async (notes: string) => {
    const frozenResult: FrozenSplitResult = {
      totalItemsAmount: itemsTotal,
      effectiveTotal,
      perPerson: calculation.perPerson,
      transfers: calculation.transfers,
      calculatedAt: Date.now(),
    };

    const result = await completeActiveSplit(split.id, frozenResult, notes);

    showToast('Split completed and saved to History', {
      variant: 'success',
      durationMs: 10000,
      actionLabel: 'Undo',
      onAction: async () => {
        await undoSplitCompletion(result.snapshotId);
        showToast('Split restored to active workspace', { variant: 'info' });
      },
    });

    navigate('/');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">
            Settlement Result
          </h1>
          <p className="text-sm text-text-muted">{split.title}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" />
          Back to Split
        </Button>
      </div>

      {!hasAnything ? (
        <EmptyState
          icon={<Scale className="h-6 w-6" />}
          title="Nothing to settle yet"
          description="Add items or a total amount on the Current Split screen to see who owes whom."
          action={
            <Button onClick={() => navigate('/')}>Go to Current Split</Button>
          }
        />
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-4 border-transparent bg-contrast-card text-contrast-fg">
            <div>
              <p className="text-xs font-medium text-contrast-muted">Split Total</p>
              <p className="text-3xl font-bold tracking-tight tabular-nums text-contrast-fg">
                {formatCurrency(
                  effectiveTotal,
                  settings.currencyCode,
                  settings.currencySymbol,
                )}
              </p>
            </div>
            <Button size="lg" onClick={() => setConfirmOpen(true)}>
              <CheckCircle2 className="h-5 w-5" />
              Split Completed
            </Button>
          </Card>

          <SettlementTransfersCard
            transfers={calculation.transfers}
            peopleById={peopleById}
            currencyCode={settings.currencyCode}
            currencySymbol={settings.currencySymbol}
          />

          <PerPersonBreakdownCard
            perPerson={calculation.perPerson}
            peopleById={peopleById}
            currencyCode={settings.currencyCode}
            currencySymbol={settings.currencySymbol}
          />
        </>
      )}

      <CompleteSplitModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        splitTitle={split.title}
        initialNotes={split.notes}
        calculation={calculation}
        peopleById={peopleById}
        currencyCode={settings.currencyCode}
        currencySymbol={settings.currencySymbol}
        onConfirm={handleCompleteSplit}
      />
    </div>
  );
}
