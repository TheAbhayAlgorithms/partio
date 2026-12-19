const CHANNEL_NAME = 'partio-db-sync';

export type DbSyncMessage = {
  type: 'db-changed';
  table: string;
  timestamp: number;
};

let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
  return channel;
}

export function notifyDbChange(table: string): void {
  try {
    const ch = getChannel();
    ch?.postMessage({
      type: 'db-changed',
      table,
      timestamp: Date.now(),
    } satisfies DbSyncMessage);
  } catch {
    // ignore BroadcastChannel errors in restricted contexts
  }
}

export function subscribeDbChanges(
  onMessage: (msg: DbSyncMessage) => void,
): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const handler = (event: MessageEvent<DbSyncMessage>) => {
    if (event.data?.type === 'db-changed') {
      onMessage(event.data);
    }
  };
  ch.addEventListener('message', handler);
  return () => ch.removeEventListener('message', handler);
}
