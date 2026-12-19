export type SplitStatus = 'active' | 'completed';
export type ItemType = 'personal' | 'common';
export type ThemePreference = 'light' | 'dark' | 'system';
export type PersistStorageStatus = 'unknown' | 'protected' | 'not-protected';
export type SnapshotReason = 'split-completed' | 'pre-import' | 'manual';

export interface Person {
  id: string;
  name: string;
  color?: string;
  isMe: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PayerEntry {
  personId: string;
  amount: number; // integer paise
}

export interface SplitItem {
  id: string;
  splitId: string;
  name: string;
  amount: number; // integer paise
  type: ItemType;
  ownerId?: string; // required when type === 'personal'
  sharedWithIds: string[]; // used when type === 'common'
  category?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PersonShareResult {
  personId: string;
  personalTotal: number; // integer paise
  commonShare: number; // integer paise
  grandShare: number; // integer paise
  amountPaid: number; // integer paise
  balance: number; // amountPaid - grandShare (positive = owed money, negative = owes money)
}

export interface SettlementTransfer {
  fromPersonId: string;
  toPersonId: string;
  amount: number; // integer paise
}

export interface FrozenSplitResult {
  totalItemsAmount: number;
  effectiveTotal: number;
  perPerson: PersonShareResult[];
  transfers: SettlementTransfer[];
  calculatedAt: number;
}

export interface Split {
  id: string;
  title: string;
  status: SplitStatus;
  declaredTotal: number | null; // integer paise or null
  participantIds: string[];
  payers: PayerEntry[];
  notes: string;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  frozenResult: FrozenSplitResult | null;
}

export interface Settings {
  id: 'default';
  theme: ThemePreference;
  currencyCode: string;
  currencySymbol: string;
  roundingMode: 'deterministic-paise';
  lastBackupAt: number | null;
  persistStorageStatus: PersistStorageStatus;
  backupBannerDismissedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface BackupPayload {
  app: 'Partio';
  schemaVersion: number;
  exportedAt: number;
  people: Person[];
  splits: Split[];
  items: SplitItem[];
  settings: Settings | null;
}

export interface SnapshotRecord {
  id: string;
  reason: SnapshotReason;
  createdAt: number;
  payload: BackupPayload;
}

export interface TrashRecord {
  id: string; // splitId
  split: Split;
  items: SplitItem[];
  deletedAt: number;
  expiresAt: number;
}

export interface DraftRecord {
  key: string;
  value: Record<string, unknown>;
  updatedAt: number;
}
