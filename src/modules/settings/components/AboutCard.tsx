import { Info } from 'lucide-react';
import { CURRENT_SCHEMA_VERSION } from '@/core/db';
import { Card } from '@/shared/ui';

export function AboutCard() {
  return (
    <Card className="space-y-2">
      <div className="flex items-center gap-2">
        <Info className="h-5 w-5 text-accent" />
        <h2 className="text-base font-semibold text-text">About Partio</h2>
      </div>
      <p className="text-sm text-text-muted">
        Partio is an offline-first, privacy-respecting expense splitting app. All
        your splits, people, and history are stored locally on your device in
        IndexedDB—no accounts, no servers, no tracking.
      </p>
      <p className="text-xs text-text-muted">
        Schema version v{CURRENT_SCHEMA_VERSION} • Integer-paise precision
      </p>
    </Card>
  );
}
