import React, { useState } from 'react';
import { useHoopStore } from './store/useHoopStore';
import { AppShell } from './components/Shell/AppShell';
import { CoachHomeHub } from './components/Home/CoachHomeHub';
import { ScheduleView } from './components/Schedule/ScheduleView';
import { RosterView } from './components/Roster/RosterView';
import { StatTrackerView } from './components/StatTracker/StatTrackerView';
import { ResourcesView } from './components/Resources/ResourcesView';
import { ParentPortalView } from './components/ParentHub/ParentPortalView';
import { VoiceStatModal } from './components/AI/VoiceStatModal';
import { OCRScheduleModal } from './components/AI/OCRScheduleModal';

export function App() {
  const { activeTab } = useHoopStore();

  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isOCRModalOpen, setIsOCRModalOpen] = useState(false);

  return (
    <AppShell>
      {activeTab === 'home' && (
        <CoachHomeHub 
          onOpenOCRModal={() => setIsOCRModalOpen(true)}
          onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        />
      )}

      {activeTab === 'schedule' && (
        <ScheduleView 
          onOpenOCRModal={() => setIsOCRModalOpen(true)}
        />
      )}

      {activeTab === 'roster' && (
        <RosterView />
      )}

      {activeTab === 'stats' && (
        <StatTrackerView 
          onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        />
      )}

      {activeTab === 'resources' && (
        <ResourcesView />
      )}

      {activeTab === 'parent_hub' && (
        <ParentPortalView />
      )}

      {/* AI Overlays */}
      <VoiceStatModal 
        isOpen={isVoiceModalOpen} 
        onClose={() => setIsVoiceModalOpen(false)} 
      />

      <OCRScheduleModal 
        isOpen={isOCRModalOpen} 
        onClose={() => setIsOCRModalOpen(false)} 
      />
    </AppShell>
  );
}

export default App;
