import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageSquareText, RotateCcw, Settings, Trash2 } from 'lucide-react';
import BentoCard from '../components/BentoCard';
import {
  clearAdvisorHistory,
  clearAssessmentState,
  clearPreferences,
} from '../utils/assessmentStorage';

const SETTING_ACTIONS = [
  {
    id: 'assessment',
    title: 'Clear Assessment Data',
    description:
      'Deletes your saved quiz answers, latest privacy score, and assessment run history (privacylens_assessment_v1).',
    confirmLabel: 'Delete Assessment',
    doneLabel: 'Assessment Cleared',
    tone: 'danger',
    icon: Trash2,
    run: clearAssessmentState,
  },
  {
    id: 'advisor',
    title: 'Clear AI Advisor History',
    description:
      'Deletes your saved PrivacyLens Companion messages and conversation context (privacylens_advisor_history_v1).',
    confirmLabel: 'Delete Chat History',
    doneLabel: 'Chat History Cleared',
    tone: 'danger',
    icon: MessageSquareText,
    run: clearAdvisorHistory,
  },
  {
    id: 'preferences',
    title: 'Reset UI Preferences',
    description:
      'Resets saved sidebar expand/collapse preferences (privacylens_preferences_v1) without touching other data.',
    confirmLabel: 'Reset Preferences',
    doneLabel: 'Preferences Reset',
    tone: 'neutral',
    icon: RotateCcw,
    run: clearPreferences,
  },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const [confirmingId, setConfirmingId] = useState(null);
  const [completed, setCompleted] = useState({});

  const handleConfirm = (action) => {
    action.run();
    setConfirmingId(null);
    setCompleted((prev) => ({ ...prev, [action.id]: true }));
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

      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-[16px] surface-recessed flex items-center justify-center text-[#34483F]">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#34443B]">Local Vault & Preferences</h1>
          <p className="text-xs text-[#78857B]">
            Each control removes only its specific PrivacyLens key from your browser LocalStorage.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 max-w-2xl mt-6">
        {SETTING_ACTIONS.map((action) => {
          const Icon = action.icon;
          const isConfirming = confirmingId === action.id;
          const isDone = Boolean(completed[action.id]);

          return (
            <div
              key={action.id}
              className={`rounded-[22px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                action.tone === 'danger' ? 'surface-beige' : 'surface-recessed'
              }`}
            >
              <div className="max-w-md">
                <p className="text-sm font-bold text-[#34443B]">{action.title}</p>
                <p className="text-xs text-[#78857B] mt-1 leading-relaxed">{action.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isConfirming ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleConfirm(action)}
                      className="px-3.5 py-2 rounded-full bg-[#B85C52] hover:bg-[#9E4940] text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingId(null)}
                      className="px-3.5 py-2 rounded-full bg-[#E9EEE7] hover:bg-[#D3DED4] text-xs font-semibold text-[#34443B] border border-[#A8BDB0]/55 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingId(action.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      isDone
                        ? 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/50'
                        : action.tone === 'danger'
                          ? 'bg-[#ECD5D2] hover:bg-[#E4C2BD] text-[#8E3F37] border-[#B85C52]/45'
                          : 'bg-[#E9EEE7] hover:bg-[#34483F] hover:text-[#E9EEE7] text-[#34443B] border-[#A8BDB0]/55'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34483F]" />
                    ) : (
                      <Icon className="w-3.5 h-3.5" />
                    )}
                    <span>{isDone ? action.doneLabel : action.confirmLabel}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </BentoCard>
  );
}
