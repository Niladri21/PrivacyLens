import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ShieldAlert, Sparkles } from 'lucide-react';
import BentoCard from './BentoCard';

const SEVERITY_BADGE = {
  Critical: 'bg-[#ECD5D2] text-[#8E3F37] border-[#B85C52]/45',
  High: 'bg-[#EBD6C3] text-[#7D4F2D] border-[#C99B70]/50',
  Medium: 'bg-[#E9DDC7] text-[#6B563E] border-[#C99B70]/40',
  Low: 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/45',
};

export default function RecommendationsPanel({ recommendations }) {
  const navigate = useNavigate();
  const topItems = recommendations.slice(0, 3);

  return (
    <BentoCard variant="beige" className="p-5 flex flex-col justify-between gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#E9EEE7] border border-[#C99B70]/35 flex items-center justify-center text-[#34483F]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#34443B]">Priority Recommendations</h2>
            <p className="text-[11px] text-[#78857B]">
              {recommendations.length} personalized action{recommendations.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/recommendations')}
          title="View all recommendations"
          className="w-8 h-8 rounded-full bg-[#E9EEE7] border border-[#C99B70]/35 flex items-center justify-center text-[#34483F] hover:bg-[#34483F] hover:text-[#E9EEE7] transition-colors cursor-pointer shrink-0"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {topItems.map((rec) => {
          const sev = rec.priority || 'Medium';
          return (
            <button
              key={rec.id}
              type="button"
              onClick={() => navigate('/recommendations')}
              className="text-left rounded-[18px] bg-[#EFF3ED]/92 border border-[#A8BDB0]/40 p-3.5 shadow-sm hover:border-[#C99B70] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    SEVERITY_BADGE[sev] || SEVERITY_BADGE.Medium
                  }`}
                >
                  {sev}
                </span>
                <span className="text-[10px] font-medium text-[#78857B] truncate">
                  {rec.category}
                </span>
              </div>

              <div className="flex items-start gap-2 mt-1">
                <ShieldAlert className="w-3.5 h-3.5 text-[#C99B70] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#34443B] truncate">{rec.title}</p>
                  <p className="text-[11px] text-[#78857B] line-clamp-2 leading-snug mt-0.5">
                    {rec.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </BentoCard>
  );
}
