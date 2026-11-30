import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BentoCard from './BentoCard';

function getClassificationBadge(score) {
  if (score >= 80) {
    return 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/50';
  }
  if (score >= 60) {
    return 'bg-[#E9DDC7] text-[#5E4A35] border-[#C99B70]/45';
  }
  if (score >= 40) {
    return 'bg-[#EBD6C3] text-[#7D4F2D] border-[#C99B70]/60';
  }
  return 'bg-[#ECD5D2] text-[#8E3F37] border-[#B85C52]/50';
}

export default function HeroOverviewPanel({ data }) {
  const navigate = useNavigate();

  return (
    <BentoCard className="p-5 sm:p-7 flex flex-col justify-between min-h-[290px]">
      {/* Organic layered wave background (tactile sage & muted teal contours) */}
      <svg
        viewBox="0 0 800 260"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[68%] opacity-85"
      >
        <path
          d="M0,150 C140,95 260,210 420,145 C560,88 670,175 800,120 L800,260 L0,260 Z"
          fill="#D3DED4"
          fillOpacity="0.65"
        />
        <path
          d="M0,185 C170,130 300,225 470,165 C610,115 700,195 800,155 L800,260 L0,260 Z"
          fill="#A8BDB0"
          fillOpacity="0.45"
        />
        <path
          d="M0,218 C185,175 340,240 520,195 C655,162 735,215 800,190 L800,260 L0,260 Z"
          fill="#769F98"
          fillOpacity="0.28"
        />
      </svg>

      {/* Top Row: Title + Sample/Assessed Status */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#34443B]">
              Privacy Overview
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                data.isSample
                  ? 'bg-[#E9DDC7] text-[#6B563E] border-[#C99B70]/40'
                  : 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/45'
              }`}
            >
              {data.isSample ? 'Sample Snapshot' : 'Assessed'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#78857B] mt-0.5">
            Know what you share. Control what you expose.
          </p>
        </div>

        <div className="bento-pill px-3.5 py-1.5 rounded-full flex items-center gap-2 text-[11px] font-medium text-[#34443B]">
          <span className="w-2 h-2 rounded-full bg-[#769F98]" />
          <span>{data.lastUpdatedLabel}</span>
        </div>
      </div>

      {/* Center Content: Prominent Score + Protection Summary */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-end my-5">
        <div className="md:col-span-6">
          <p className="text-[11px] uppercase tracking-widest text-[#78857B] font-semibold">
            Overall Privacy Score
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-5xl sm:text-6xl font-extrabold text-[#34483F] tracking-tight tabular-nums">
              {data.overallScore}
            </span>
            <span className="text-lg font-semibold text-[#78857B]">/ 100</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getClassificationBadge(
                data.overallScore
              )}`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {data.riskStatus.level}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E9EEE7]/90 text-[#34443B] border border-[#A8BDB0]/45">
              Grade {data.grade}
            </span>
          </div>
        </div>

        <div className="md:col-span-6 flex flex-col gap-2.5 md:items-end">
          <div className="rounded-[20px] bg-[#E9EEE7]/90 border border-[#A8BDB0]/45 px-4 py-3 shadow-sm max-w-sm w-full">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78857B]">
              Protection Summary
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#34443B] mt-1 leading-snug">
              {data.riskStatus.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row: Explanatory Label + Primary Audit CTA */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-[11px] font-medium text-[#34443B]/80">
          Deterministic self-assessment · Stored locally in your browser
        </p>

        <button
          type="button"
          onClick={() => navigate('/audit')}
          className="group inline-flex items-center gap-2.5 pl-3.5 pr-4 py-2.5 rounded-full bg-[#34483F] text-[#E9EEE7] text-xs font-semibold shadow-[0_12px_24px_-10px_rgba(52,72,63,0.6)] hover:bg-[#2B3C34] transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#E9DDC7]" />
          <span>{data.isSample ? 'Start New Privacy Audit' : 'Retake Privacy Audit'}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </BentoCard>
  );
}
