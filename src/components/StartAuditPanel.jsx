import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, MessageSquareText, Settings, ShieldCheck, Sparkles } from 'lucide-react';
import BentoCard from './BentoCard';

export default function StartAuditPanel({ isAssessed = false }) {
  const navigate = useNavigate();

  return (
    <BentoCard className="p-5 flex flex-col justify-between gap-4">
      <div>
        <h2 className="text-sm font-bold text-[#34443B]">Quick Actions</h2>
        <p className="text-[11px] text-[#78857B] mt-0.5">
          {isAssessed
            ? 'Jump to detailed results, fixes, or retake your audit.'
            : 'Start your self-assessment or inspect your local privacy tools.'}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => navigate('/audit')}
          className="group w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-[16px] bg-[#34483F] text-[#E9EEE7] text-xs font-semibold shadow-[0_10px_22px_-10px_rgba(52,72,63,0.55)] hover:bg-[#2B3C34] transition-all cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E9DDC7]" />
            <span>{isAssessed ? 'Retake Privacy Audit' : 'Start New Privacy Audit'}</span>
          </span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => navigate('/advisor')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-[14px] surface-beige text-[11px] font-semibold text-[#34443B] hover:border-[#C99B70] transition-colors cursor-pointer"
          >
            <MessageSquareText className="w-3.5 h-3.5 text-[#34483F]" />
            <span>Privacy Advisor</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-[14px] surface-recessed text-[11px] font-semibold text-[#34443B] hover:border-[#769F98] transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#34483F]" />
            <span>Detailed Results</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/recommendations')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-[14px] surface-recessed text-[11px] font-semibold text-[#34443B] hover:border-[#769F98] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C99B70]" />
            <span>Recommendations</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-[14px] surface-recessed text-[11px] font-semibold text-[#34443B] hover:border-[#769F98] transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[#78857B]" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </BentoCard>
  );
}
