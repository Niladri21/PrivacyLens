import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import BentoCard from './BentoCard';

const SEGMENT_COLORS = [
  '#769F98', // Muted teal
  '#C99B70', // Terracotta
  '#A8BDB0', // Sage green
  '#34483F', // Deep forest
  '#D8C3A5', // Warm beige
  '#B85C52', // Muted brick
];

export default function DistributionPanel({ categories }) {
  const totalScore = categories.reduce((acc, c) => acc + c.score, 0) || 1;
  const chartData = categories.map((cat, idx) => ({
    name: cat.title,
    value: cat.score,
    share: Math.round((cat.score / totalScore) * 100),
    color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
  }));

  return (
    <BentoCard className="p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <h2 className="text-sm font-bold text-[#34443B]">Privacy Distribution</h2>
          <p className="text-[11px] text-[#78857B]">Category score share</p>
        </div>
        <span className="bento-pill px-2.5 py-1 rounded-full text-[10px] font-semibold text-[#34443B]">
          {categories.length} Domains
        </span>
      </div>

      {/* Circular Donut Chart */}
      <div className="h-[168px] w-full relative my-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={72}
              paddingAngle={3}
              dataKey="value"
              stroke="#E9EEE7"
              strokeWidth={2}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value}% score`, name]}
              contentStyle={{
                backgroundColor: '#E9EEE7',
                border: '1px solid rgba(168,189,176,0.6)',
                borderRadius: '14px',
                fontSize: '11px',
                color: '#34443B',
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-wider text-[#78857B] font-semibold">
            Avg
          </span>
          <span className="text-lg font-extrabold text-[#34483F] tabular-nums">
            {Math.round(totalScore / categories.length)}%
          </span>
        </div>
      </div>

      {/* Readable Legends & Percentages */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 mt-2">
        {chartData.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-[#34443B] font-medium truncate">{item.name}</span>
            </div>
            <span className="text-[#78857B] font-semibold tabular-nums shrink-0">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </BentoCard>
  );
}
