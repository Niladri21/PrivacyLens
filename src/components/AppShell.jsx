import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import SidebarNav from './SidebarNav';
import { loadPreferences, savePreferences } from '../utils/sampleData';

export default function AppShell() {
  const [prefs, setPrefs] = useState(() => loadPreferences());

  const handleToggleExpand = () => {
    const next = { ...prefs, sidebarExpanded: !prefs.sidebarExpanded };
    setPrefs(next);
    savePreferences(next);
  };

  return (
    <div className="min-h-screen w-full organic-canvas-bg text-[#34443B] p-2.5 sm:p-4 lg:p-6 flex flex-col">
      <div className="max-w-[1480px] w-full mx-auto flex-1 flex flex-col lg:flex-row gap-4 lg:gap-5 rounded-[30px] organic-shell p-3 sm:p-4 lg:p-5">
        <SidebarNav expanded={prefs.sidebarExpanded} onToggleExpand={handleToggleExpand} />

        <main className="flex-1 min-w-0 flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
