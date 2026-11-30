import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import BentoCard from './BentoCard';

const TONE_MAP = {
  green: {
    badge: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
    dot: 'bg-[#22C55E] shadow-[0_0_12px_#22C55E]',
    Icon: CheckCircle2,
  },
  warning: {
    badge: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    dot: 'bg-[#F59E0B] shadow-[0_0_12px_#F59E0B]',
    Icon: AlertTriangle,
  },
  danger: {
    badge: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    dot: 'bg-[#EF4444] shadow-[0_0_12px_#EF4444]',
    Icon: ShieldAlert,
  },
};

export default function RiskStatusPanel({ riskStatus }) {
  const tone = TONE_MAP[riskStatus.tone] || TONE_MAP.warning;
  const StatusIcon = tone.Icon;

  return (
    <BentoCard className="px-5 py-3.5 rounded-full lg:rounded-[26px] flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${tone.dot}`} />
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
            Overall Risk Status
          </p>
          <p className="text-sm font-semibold text-white truncate">{riskStatus.level}</p>
        </div>
      </div>

      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium shrink-0 ${tone.badge}`}>
        <StatusIcon className="w-3.5 h-3.5" />
        <span>{riskStatus.delta}</span>
      </div>
    </BentoCard>
  );
}
