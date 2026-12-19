import { InstallAppCard } from '@/modules/pwa';
import { AboutCard } from './AboutCard';
import { AppearanceSettingsCard } from './AppearanceSettingsCard';
import { BackupSection } from './BackupSection';
import { SnapshotsSection } from './SnapshotsSection';
import { StorageStatusCard } from './StorageStatusCard';
import { TrashSection } from './TrashSection';

export function SettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text">Settings</h1>
        <p className="text-sm text-text-muted">
          Theme, currency, backups, snapshots, and device storage.
        </p>
      </div>

      <AppearanceSettingsCard />
      <InstallAppCard />
      <StorageStatusCard />
      <BackupSection />
      <SnapshotsSection />
      <TrashSection />
      <AboutCard />
    </div>
  );
}
