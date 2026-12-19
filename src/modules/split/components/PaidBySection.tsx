import { useState } from 'react';
import { AlertTriangle, Wallet } from 'lucide-react';
import type { PayerEntry, Person } from '@/core/db';
import { AmountInput, Button, Card } from '@/shared/ui';
import {
  formatCurrency,
  paiseToInputString,
  parseAmountToPaise,
} from '@/shared/utils';

interface PaidBySectionProps {
  participants: Person[];
  me: Person | null;
  payers: PayerEntry[];
  effectiveTotal: number;
  paidMismatch: number;
  currencyCode: string;
  currencySymbol: string;
  onSetPayers: (payers: PayerEntry[]) => Promise<void>;
}

export function PaidBySection({
  participants,
  me,
  payers,
  effectiveTotal,
  paidMismatch,
  currencyCode,
  currencySymbol,
  onSetPayers,
}: PaidBySectionProps) {
  const [multiMode, setMultiMode] = useState(payers.length > 1);
  const [multiInputs, setMultiInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of payers) {
      map[p.personId] = paiseToInputString(p.amount);
    }
    return map;
  });

  const activeSinglePayerId =
    payers.length === 1
      ? payers[0].personId
      : (me?.id ?? participants[0]?.id ?? '');

  const handleSelectSinglePayer = async (personId: string) => {
    await onSetPayers([{ personId, amount: effectiveTotal }]);
  };

  const handleMultiAmountChange = async (personId: string, raw: string) => {
    const nextInputs = { ...multiInputs, [personId]: raw };
    setMultiInputs(nextInputs);

    const nextPayers: PayerEntry[] = [];
    for (const person of participants) {
      const val = nextInputs[person.id] ?? '';
      if (!val.trim()) continue;
      const paise = parseAmountToPaise(val);
      if (paise !== null && paise > 0) {
        nextPayers.push({ personId: person.id, amount: paise });
      }
    }
    await onSetPayers(nextPayers);
  };

  const toggleMode = async () => {
    if (multiMode) {
      setMultiMode(false);
      if (activeSinglePayerId) {
        await onSetPayers([]);
      }
    } else {
      setMultiMode(true);
      if (payers.length === 0 && activeSinglePayerId && effectiveTotal > 0) {
        const initial = { [activeSinglePayerId]: paiseToInputString(effectiveTotal) };
        setMultiInputs(initial);
        await onSetPayers([{ personId: activeSinglePayerId, amount: effectiveTotal }]);
      }
    }
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-accent" />
          <h2 className="text-base font-semibold text-text">Paid by</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={toggleMode}>
          {multiMode ? 'Single payer' : 'Multiple payers'}
        </Button>
      </div>

      {!multiMode ? (
        <div className="flex flex-wrap gap-2">
          {participants.map((person) => {
            const selected = person.id === activeSinglePayerId;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => handleSelectSinglePayer(person.id)}
                aria-pressed={selected}
                className={[
                  'min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors',
                  selected
                    ? 'border-accent bg-accent-subtle text-accent'
                    : 'border-border bg-surface-subtle text-text-muted hover:text-text',
                ].join(' ')}
              >
                {person.name}
                {person.isMe ? ' (Me)' : ''}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {participants.map((person) => (
            <AmountInput
              key={person.id}
              label={`${person.name}${person.isMe ? ' (Me)' : ''} paid`}
              currencySymbol={currencySymbol}
              value={multiInputs[person.id] ?? ''}
              onChange={(e) => handleMultiAmountChange(person.id, e.target.value)}
              placeholder="0.00"
            />
          ))}
        </div>
      )}

      {payers.length > 0 && paidMismatch !== 0 && effectiveTotal > 0 && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-warning-subtle px-3 py-2 text-xs text-warning"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Paid amounts differ from the split total by{' '}
            <strong className="tabular-nums">
              {formatCurrency(Math.abs(paidMismatch), currencyCode, currencySymbol)}
            </strong>
            .
          </span>
        </div>
      )}
    </Card>
  );
}
