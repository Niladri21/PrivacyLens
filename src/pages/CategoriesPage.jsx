import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import BentoCard from '../components/BentoCard';
import { buildDashboardData } from '../utils/assessmentStorage';

export default function CategoriesPage() {
  const navigate = useNavigate();
  const data = buildDashboardData();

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

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[16px] surface-recessed flex items-center justify-center text-[#34483F]">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#34443B]">Privacy Category Breakdown</h1>
            <p className="text-xs text-[#78857B]">
              {data.isSample
                ? 'Sample domain scores — complete an audit to see your personalized breakdown'
                : 'Weighted scores from your latest self-assessment'}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#D3DED4] text-[#34483F] border border-[#769F98]/45">
          {data.isSample ? 'Sample Snapshot' : 'Assessed'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.categories.map((cat) => (
          <div key={cat.id} className="rounded-[22px] surface-recessed p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#78857B]">
                  {cat.checksPassed} checks {cat.weightPercent ? `· ${cat.weightPercent}% weight` : ''}
                </span>
                <span className="text-2xl font-extrabold text-[#34483F] tabular-nums">
                  {cat.score}%
                </span>
              </div>
              <h2 className="text-base font-bold text-[#34443B]">{cat.title}</h2>
              <p className="text-xs font-semibold text-[#769F98] mt-0.5">{cat.status}</p>
              <p className="text-xs text-[#78857B] mt-2 leading-relaxed">{cat.highlight}</p>
            </div>

            <div className="w-full h-2 rounded-full bg-[#E9EEE7] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${cat.score}%`,
                  backgroundColor:
                    cat.score >= 80
                      ? '#34483F'
                      : cat.score >= 60
                        ? '#769F98'
                        : cat.score >= 40
                          ? '#C99B70'
                          : '#B85C52',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </BentoCard>
  );
}
