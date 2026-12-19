import { AlertTriangle, PlusCircle } from 'lucide-react';
import type { ReconciliationSummary } from '@/core/engine';
import { Button, Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface ReconciliationBarProps {
  reconciliation: ReconciliationSummary;
  currencyCode: string;
  currencySymbol: string;
  onAddRemainderAsCommon: (remainderPaise: number) => Promise<void>;
}

export function ReconciliationBar({
  reconciliation,
  currencyCode,
  currencySymbol,
  onAddRemainderAsCommon,
}: ReconciliationBarProps) {
  const {
    declaredTotal,
    itemsTotal,
    difference,
    hasUnassignedRemainder,
    isOverDeclared,
  } = reconciliation;

  if (declaredTotal === null) {
    return null;
  }

  return (
    <Card className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center sm:text-left">
        <div>
          <p className="text-xs text-text-muted">Declared total</p>
          <p className="text-sm font-semibold tabular-nums text-text sm:text-base">
            {formatCurrency(declaredTotal, currencyCode, currencySymbol)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Sum of items</p>
          <p className="text-sm font-semibold tabular-nums text-text sm:text-base">
            {formatCurrency(itemsTotal, currencyCode, currencySymbol)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Difference</p>
          <p
            className={[
              'text-sm font-semibold tabular-nums sm:text-base',
              difference === 0
                ? 'text-success'
                : isOverDeclared
                  ? 'text-danger'
                  : 'text-warning',
            ].join(' ')}
          >
            {difference > 0 ? '+' : ''}
            {formatCurrency(difference, currencyCode, currencySymbol)}
          </p>
        </div>
      </div>

      {hasUnassignedRemainder && itemsTotal > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-warning-subtle px-3 py-2.5 text-sm text-warning">
          <span>
            Unassigned remainder:{' '}
            <strong className="tabular-nums">
              {formatCurrency(difference, currencyCode, currencySymbol)}
            </strong>
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onAddRemainderAsCommon(difference)}
          >
            <PlusCircle className="h-4 w-4" />
            Add as &ldquo;Other / unlisted&rdquo;
          </Button>
        </div>
      )}

      {isOverDeclared && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-danger-subtle px-3 py-2.5 text-sm text-danger"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Entered items exceed the declared total by{' '}
            <strong className="tabular-nums">
              {formatCurrency(Math.abs(difference), currencyCode, currencySymbol)}
            </strong>
            .
          </span>
        </div>
      )}
    </Card>
  );
}
