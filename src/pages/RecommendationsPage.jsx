import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Sparkles } from 'lucide-react';
import BentoCard from '../components/BentoCard';
import { buildDashboardData } from '../utils/assessmentStorage';

const SEVERITY_BADGE = {
  Critical: 'bg-[#ECD5D2] text-[#8E3F37] border-[#B85C52]/45',
  High: 'bg-[#EBD6C3] text-[#7D4F2D] border-[#C99B70]/50',
  Medium: 'bg-[#E9DDC7] text-[#6B563E] border-[#C99B70]/40',
  Low: 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/45',
};

export default function RecommendationsPage() {
  const navigate = useNavigate();
  const data = buildDashboardData();

  return (
    <BentoCard className="p-6 sm:p-8 flex-1 flex flex-col gap-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#78857B] hover:text-[#34483F] mb-5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[16px] surface-beige flex items-center justify-center text-[#34483F]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#34443B]">Priority Security Recommendations</h1>
              <p className="text-xs text-[#78857B]">
                {data.isSample
                  ? 'Sample remediation actions ranked by priority'
                  : 'Personalized actions generated from your assessment responses'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#D3DED4] text-[#34483F] border border-[#769F98]/45">
            {data.isSample ? 'Sample Snapshot' : 'Assessed'}
          </span>
        </div>
      </div>

      {Array.isArray(data.risks) && data.risks.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-[#34443B] mb-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#C99B70]" />
            Identified Weaknesses ({data.risks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.risks.map((risk) => (
              <div key={risk.id} className="rounded-[20px] surface-recessed p-4">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-[#34443B]">{risk.title}</span>
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      SEVERITY_BADGE[risk.severity] || SEVERITY_BADGE.Medium
                    }`}
                  >
                    {risk.severity}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#769F98] mb-1">{risk.category}</p>
                <p className="text-xs text-[#78857B] leading-relaxed">{risk.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-bold text-[#34443B] mb-3">
          Recommended Actions ({data.recommendations.length})
        </h2>
        <div className="flex flex-col gap-3.5">
          {data.recommendations.map((rec) => {
            const sev = rec.priority || 'Medium';
            return (
              <div
                key={rec.id}
                className="rounded-[22px] surface-beige p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-semibold text-[#34483F]">{rec.category}</span>
                    <span className="text-[#A8BDB0]">·</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        SEVERITY_BADGE[sev] || SEVERITY_BADGE.Medium
                      }`}
                    >
                      {sev} Priority
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#34443B]">{rec.title}</h3>
                  <p className="text-xs text-[#34443B]/90 mt-1">{rec.description}</p>
                  {rec.explanation && (
                    <p className="text-[11px] text-[#78857B] mt-1">{rec.explanation}</p>
                  )}
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-[#E9EEE7] text-[#34483F] border border-[#A8BDB0]/50 text-xs font-bold shrink-0">
                  {rec.impact}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </BentoCard>
  );
}
