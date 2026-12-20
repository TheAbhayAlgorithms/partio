import { useState } from 'react';
import { useSettings } from '@/shared/hooks';
import { useToastStore } from '@/shared/ui';
import { useActiveSplit } from '../hooks/useActiveSplit';
import { BackupReminderBanner } from './BackupReminderBanner';
import { CommonItemsTab } from './CommonItemsTab';
import { FriendsItemsTab } from './FriendsItemsTab';
import { MyItemsTab } from './MyItemsTab';
import { PaidBySection } from './PaidBySection';
import { ReconciliationBar } from './ReconciliationBar';
import { SplitHeader } from './SplitHeader';
import { StickySummaryBar } from './StickySummaryBar';

type SplitTab = 'my' | 'friends' | 'common';

export function SplitPage() {
  const { settings } = useSettings();
  const showToast = useToastStore((s) => s.showToast);
  const {
    split,
    items,
    people,
    peopleById,
    participants,
    me,
    calculation,
    isLoading,
    updateTitle,
    updateDeclaredTotal,
    addParticipant,
    createAndAddParticipant,
    removeParticipant,
    addItem,
    updateItem,
    deleteItem,
    setPayers,
  } = useActiveSplit();

  const [activeTab, setActiveTab] = useState<SplitTab>('common');

  if (isLoading || !split) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-surface-subtle" />
        <div className="h-40 animate-pulse rounded-2xl bg-surface-subtle" />
      </div>
    );
  }

  const myCount = items.filter((i) => i.type === 'personal' && me && i.ownerId === me.id).length;
  const friendsCount = items.filter((i) => i.type === 'personal' && (!me || i.ownerId !== me.id)).length;
  const commonCount = items.filter((i) => i.type === 'common').length;

  const tabs: Array<{ id: SplitTab; label: string; count: number }> = [
    { id: 'my', label: 'My items', count: myCount },
    { id: 'friends', label: 'Friends', count: friendsCount },
    { id: 'common', label: 'Common', count: commonCount },
  ];

  const handleAddRemainder = async (remainderPaise: number) => {
    await addItem({
      name: 'Other / unlisted',
      amount: remainderPaise,
      type: 'common',
      sharedWithIds: split.participantIds,
    });
    showToast('Added "Other / unlisted" common item', { variant: 'success' });
  };

  return (
    <div className="space-y-4">
      <BackupReminderBanner />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-text">Current Split</h1>
      </div>

      <SplitHeader
        split={split}
        allPeople={people}
        participants={participants}
        currencySymbol={settings.currencySymbol}
        onUpdateTitle={updateTitle}
        onUpdateDeclaredTotal={updateDeclaredTotal}
        onAddParticipant={addParticipant}
        onCreateAndAddParticipant={createAndAddParticipant}
        onRemoveParticipant={removeParticipant}
      />

      <ReconciliationBar
        reconciliation={calculation.reconciliation}
        currencyCode={settings.currencyCode}
        currencySymbol={settings.currencySymbol}
        onAddRemainderAsCommon={handleAddRemainder}
      />

      {/* Item Type Tabs */}
      <div
        role="tablist"
        aria-label="Expense item categories"
        className="grid grid-cols-3 gap-1.5 rounded-full border border-border bg-surface p-1.5 shadow-sm"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'min-h-[44px] rounded-full px-3 py-2 text-sm font-medium transition-colors',
                selected
                  ? 'bg-contrast-card text-contrast-fg shadow-sm'
                  : 'text-text-muted hover:bg-surface-subtle hover:text-text',
              ].join(' ')}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {activeTab === 'my' && (
        <MyItemsTab
          me={me}
          items={items}
          currencyCode={settings.currencyCode}
          currencySymbol={settings.currencySymbol}
          onAddItem={addItem}
          onUpdateItem={updateItem}
          onDeleteItem={deleteItem}
        />
      )}

      {activeTab === 'friends' && (
        <FriendsItemsTab
          me={me}
          participants={participants}
          allPeople={people}
          items={items}
          currencyCode={settings.currencyCode}
          currencySymbol={settings.currencySymbol}
          onAddParticipant={addParticipant}
          onCreateAndAddParticipant={createAndAddParticipant}
          onAddItem={addItem}
          onUpdateItem={updateItem}
          onDeleteItem={deleteItem}
        />
      )}

      {activeTab === 'common' && (
        <CommonItemsTab
          participants={participants}
          peopleById={peopleById}
          items={items}
          currencyCode={settings.currencyCode}
          currencySymbol={settings.currencySymbol}
          onAddItem={addItem}
          onUpdateItem={updateItem}
          onDeleteItem={deleteItem}
        />
      )}

      <PaidBySection
        participants={participants}
        me={me}
        payers={split.payers}
        effectiveTotal={calculation.reconciliation.effectiveTotal}
        paidMismatch={calculation.reconciliation.paidMismatch}
        currencyCode={settings.currencyCode}
        currencySymbol={settings.currencySymbol}
        onSetPayers={setPayers}
      />

      <StickySummaryBar
        effectiveTotal={calculation.reconciliation.effectiveTotal}
        perPerson={calculation.perPerson}
        peopleById={peopleById}
        currencyCode={settings.currencyCode}
        currencySymbol={settings.currencySymbol}
      />
    </div>
  );
}
