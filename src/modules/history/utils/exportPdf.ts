import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Person, Split, SplitItem } from '@/core/db';
import { formatCurrency, formatShortDate } from '@/shared/utils';

function pdfSafeSymbol(code: string, symbol: string): string {
  // Standard PDF Helvetica does not include the Indian Rupee glyph (₹)
  if (symbol === '₹' || code === 'INR') return 'Rs. ';
  return symbol;
}

export function exportSplitToPdf(
  split: Split,
  items: SplitItem[],
  peopleById: Map<string, Person>,
  currencyCode: string,
  currencySymbol: string,
): void {
  const doc = new jsPDF();
  const sym = pdfSafeSymbol(currencyCode, currencySymbol);
  const dateLabel = formatShortDate(split.completedAt ?? split.createdAt);
  const total = split.frozenResult?.effectiveTotal ?? split.declaredTotal ?? 0;

  doc.setFontSize(18);
  doc.text(`Partio — ${split.title}`, 14, 20);

  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Date: ${dateLabel}   |   Total: ${formatCurrency(total, currencyCode, sym)}`, 14, 28);

  let yPos = 36;

  if (split.notes) {
    doc.setFontSize(10);
    doc.text(`Notes: ${split.notes}`, 14, yPos);
    yPos += 8;
  }

  // Items table
  if (items.length > 0) {
    autoTable(doc, {
      startY: yPos,
      head: [['Item', 'Type', 'Owner / Shared With', 'Amount']],
      body: items.map((item) => {
        const who =
          item.type === 'personal'
            ? (peopleById.get(item.ownerId ?? '')?.name ?? 'Unknown')
            : item.sharedWithIds
                .map((id) => peopleById.get(id)?.name ?? 'Unknown')
                .join(', ');
        return [
          item.name,
          item.type === 'personal' ? 'Personal' : 'Common',
          who,
          formatCurrency(item.amount, currencyCode, sym),
        ];
      }),
    });
    yPos = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPos) + 10;
  }

  // Per-person breakdown
  if (split.frozenResult && split.frozenResult.perPerson.length > 0) {
    autoTable(doc, {
      startY: yPos,
      head: [['Person', 'Personal', 'Common Share', 'Total Share', 'Paid', 'Balance']],
      body: split.frozenResult.perPerson.map((p) => [
        peopleById.get(p.personId)?.name ?? 'Unknown',
        formatCurrency(p.personalTotal, currencyCode, sym),
        formatCurrency(p.commonShare, currencyCode, sym),
        formatCurrency(p.grandShare, currencyCode, sym),
        formatCurrency(p.amountPaid, currencyCode, sym),
        formatCurrency(p.balance, currencyCode, sym),
      ]),
    });
    yPos = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPos) + 10;
  }

  // Settlement transfers
  if (split.frozenResult && split.frozenResult.transfers.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(20);
    doc.text('Who pays whom:', 14, yPos);
    yPos += 7;
    doc.setFontSize(10);
    for (const t of split.frozenResult.transfers) {
      const from = peopleById.get(t.fromPersonId)?.name ?? 'Unknown';
      const to = peopleById.get(t.toPersonId)?.name ?? 'Unknown';
      doc.text(
        `• ${from} pays ${to} ${formatCurrency(t.amount, currencyCode, sym)}`,
        16,
        yPos,
      );
      yPos += 6;
    }
  }

  const safeFile = split.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`partio-${safeFile || 'split'}.pdf`);
}
