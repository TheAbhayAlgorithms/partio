import Dexie, { type Table } from 'dexie';
import { CURRENT_SCHEMA_VERSION, upgradeV1ToV2 } from './migrations';
import type {
  DraftRecord,
  Person,
  Settings,
  SnapshotRecord,
  Split,
  SplitItem,
  TrashRecord,
} from './types';

export class PartioDatabase extends Dexie {
  people!: Table<Person, string>;
  splits!: Table<Split, string>;
  items!: Table<SplitItem, string>;
  settings!: Table<Settings, string>;
  snapshots!: Table<SnapshotRecord, string>;
  trash!: Table<TrashRecord, string>;
  drafts!: Table<DraftRecord, string>;

  constructor(name: string = 'partio-db') {
    super(name);

    this.version(1).stores({
      people: 'id, name, isMe, createdAt',
      splits: 'id, status, createdAt, completedAt',
      items: 'id, splitId, type, ownerId, createdAt',
      settings: 'id',
      snapshots: 'id, createdAt',
      trash: 'id, deletedAt, expiresAt',
      drafts: 'key, updatedAt',
    });

    this.version(CURRENT_SCHEMA_VERSION)
      .stores({
        people: 'id, name, isMe, createdAt',
        splits: 'id, status, createdAt, completedAt',
        items: 'id, splitId, type, ownerId, createdAt',
        settings: 'id',
        snapshots: 'id, createdAt',
        trash: 'id, deletedAt, expiresAt',
        drafts: 'key, updatedAt',
      })
      .upgrade(upgradeV1ToV2);
  }
}

export const db = new PartioDatabase();
