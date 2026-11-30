import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, BarChart2 } from 'lucide-react';
import BentoCard from '../components/BentoCard';
import { buildDashboardData } from '../utils/assessmentStorage';

const DONUT_COLORS = ['#769F98', '#C99B70', '#A8BDB0', '#34483F', '#D8C3A5', '#B85C52'];

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const data = buildDashboardData();
  const { metrics, trend } = data.analyticsStats;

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
            <div className="w-10 h-10 rounded-[16px] surface-recessed flex items-center justify-center text-[#34483F]">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#34443B]">Privacy Analytics</h1>
              <p className="text-xs text-[#78857B]">
                {data.isSample
                  ? 'Sample trend and metrics'
                  : 'Assessment run history and category distribution'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#D3DED4] text-[#34483F] border border-[#769F98]/45">
            {data.isSample ? 'Sample Snapshot' : 'Assessed'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 h-[250px] w-full rounded-[22px] surface-recessed p-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="analyticsSageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#769F98" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#A8BDB0" stopOpacity={0.08} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,133,123,0.2)" />
              <XAxis dataKey="label" stroke="#78857B" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#78857B" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#E9EEE7',
                  border: '1px solid rgba(168,189,176,0.6)',
                  borderRadius: '14px',
                  fontSize: '12px',
                  color: '#34443B',
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#34483F"
                strokeWidth={2.5}
                fill="url(#analyticsSageGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-4 h-[250px] w-full rounded-[22px] surface-beige p-4 flex flex-col">
          <p className="text-xs font-bold text-[#34443B] mb-1">Domain Share</p>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categories}
                  dataKey="score"
                  nameKey="title"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={3}
                  stroke="#E9DDC7"
                  strokeWidth={2}
                >
                  {data.categories.map((entry, idx) => (
                    <Cell key={entry.id} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{
                    backgroundColor: '#E9EEE7',
                    border: '1px solid rgba(168,189,176,0.6)',
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: '#34443B',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-[18px] surface-recessed p-3.5">
            <p className="text-[11px] font-medium text-[#78857B]">{m.label}</p>
            <p className="text-lg font-extrabold text-[#34483F] mt-1 tabular-nums">{m.value}</p>
          </div>
        ))}
      </div>
    </BentoCard>
  );
}
