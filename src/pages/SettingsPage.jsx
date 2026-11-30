import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Settings, Trash2 } from 'lucide-react';
import BentoCard from '../components/BentoCard';
import { clearAssessmentState } from '../utils/assessmentStorage';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [prefsCleared, setPrefsCleared] = useState(false);
  const [auditCleared, setAuditCleared] = useState(false);

  const handleResetLocal = () => {
    localStorage.removeItem('privacylens_preferences_v1');
    setPrefsCleared(true);
  };

  const handleClearAssessment = () => {
    clearAssessmentState();
    setAuditCleared(true);
  };

  return (
    <BentoCard className="p-6 sm:p-8 flex-1">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#78857B] hover:text-[#34483F] mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-[16px] surface-recessed flex items-center justify-center text-[#34483F]">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#34443B]">Local Vault & Preferences</h1>
          <p className="text-xs text-[#78857B]">
            All PrivacyLens data stays in your browser LocalStorage
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 max-w-lg">
        <div className="rounded-[22px] surface-beige p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#34443B]">Clear Saved Assessment</p>
            <p className="text-xs text-[#78857B] mt-0.5">
              Removes saved responses, results, and run history from LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAssessment}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ECD5D2] hover:bg-[#E4C2BD] text-xs font-semibold text-[#8E3F37] border border-[#B85C52]/45 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {auditCleared ? 'Cleared' : 'Clear Data'}
          </button>
        </div>

        <div className="rounded-[22px] surface-recessed p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#34443B]">Reset UI Preferences</p>
            <p className="text-xs text-[#78857B] mt-0.5">
              Clears saved sidebar state from LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetLocal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E9EEE7] hover:bg-[#34483F] hover:text-[#E9EEE7] text-xs font-semibold text-[#34443B] border border-[#A8BDB0]/55 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {prefsCleared ? 'Reset Done' : 'Reset'}
          </button>
        </div>
      </div>
    </BentoCard>
  );
}
