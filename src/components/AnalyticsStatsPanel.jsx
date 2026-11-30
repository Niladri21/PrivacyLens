import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, ArrowUpRight } from 'lucide-react';
import BentoCard from './BentoCard';

export default function AnalyticsStatsPanel({ analyticsStats, isSample = true }) {
  const navigate = useNavigate();

  return (
    <BentoCard className="p-5 flex flex-col justify-between gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full surface-recessed flex items-center justify-center text-[#34483F]">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#34443B]">Assessment Analytics</h2>
            <p className="text-[11px] text-[#78857B]">
              {isSample
                ? 'Sample baseline · Complete an audit to track real runs'
                : `${analyticsStats.trend.length} saved assessment run${
                    analyticsStats.trend.length === 1 ? '' : 's'
                  }`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/analytics')}
          title="Open full analytics"
          className="w-8 h-8 rounded-full surface-recessed flex items-center justify-center text-[#34483F] hover:bg-[#34483F] hover:text-[#E9EEE7] transition-colors cursor-pointer shrink-0"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Organic Area Chart */}
      <div className="h-[130px] w-full rounded-[18px] surface-recessed p-2.5">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={analyticsStats.trend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="organicTealArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#769F98" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#A8BDB0" stopOpacity={0.08} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" stroke="#78857B" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="#78857B" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#E9EEE7',
                border: '1px solid rgba(168,189,176,0.6)',
                borderRadius: '14px',
                fontSize: '11px',
                color: '#34443B',
              }}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#34483F"
              strokeWidth={2.2}
              fillOpacity={1}
              fill="url(#organicTealArea)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Assessment-Derived Metric Pills */}
      <div className="grid grid-cols-3 gap-2">
        {analyticsStats.metrics.slice(0, 6).map((item) => (
          <div
            key={item.label}
            className="rounded-[14px] surface-recessed px-3 py-2 flex items-center justify-between gap-1.5"
          >
            <span className="text-[10px] font-medium text-[#78857B] truncate">{item.label}</span>
            <span className="text-xs font-bold text-[#34483F] tabular-nums shrink-0">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </BentoCard>
  );
}
