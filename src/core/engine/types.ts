export type EngineItemType = 'personal' | 'common';

export interface EngineItem {
  id: string;
  name: string;
  amount: number; // integer paise
  type: EngineItemType;
  ownerId?: string;
  sharedWithIds: string[];
}

export interface EnginePayer {
  personId: string;
  amount: number; // integer paise
}

export interface SplitEngineInput {
  participantIds: string[];
  items: EngineItem[];
  declaredTotal: number | null; // integer paise or null
  payers: EnginePayer[];
  defaultPayerId?: string;
}

export interface PersonShare {
  personId: string;
  personalTotal: number;
  commonShare: number;
  grandShare: number;
  amountPaid: number;
  balance: number; // amountPaid - grandShare
}

export interface Transfer {
  fromPersonId: string;
  toPersonId: string;
  amount: number; // integer paise
}

export interface ReconciliationSummary {
  declaredTotal: number | null;
  itemsTotal: number;
  difference: number; // declaredTotal - itemsTotal (0 when declaredTotal is null)
  effectiveTotal: number;
  hasUnassignedRemainder: boolean;
  isOverDeclared: boolean;
  totalPaid: number;
  paidMismatch: number; // totalPaid - effectiveTotal
}

export interface SplitEngineOutput {
  perPerson: PersonShare[];
  transfers: Transfer[];
  reconciliation: ReconciliationSummary;
}
