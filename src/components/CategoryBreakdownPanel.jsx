import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Globe, KeyRound, Lock, MapPin, Shield, Wifi } from 'lucide-react';
import BentoCard from './BentoCard';

const CATEGORY_ICONS = {
  'identity-accounts': Shield,
  'social-exposure': Globe,
  'browser-tracking': Lock,
  password_practices: KeyRound,
  two_factor_auth: Shield,
  social_media_privacy: Globe,
  app_permissions: Lock,
  location_sharing: MapPin,
  public_wifi_safety: Wifi,
};

function getRingStroke(score) {
  if (score >= 80) return '#34483F';
  if (score >= 60) return '#769F98';
  if (score >= 40) return '#C99B70';
  return '#B85C52';
}

function CircularRing({ score }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
  const stroke = getRingStroke(score);

  return (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#D3DED4"
          strokeWidth="4.5"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-[#34443B] tabular-nums">{score}</span>
    </div>
  );
}

export default function CategoryBreakdownPanel({ categories }) {
  const navigate = useNavigate();

  return (
    <BentoCard className="p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[#34443B]">Category Analysis</h2>
          <p className="text-[11px] text-[#78857B]">
            {categories.length} assessed privacy domains
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/categories')}
          title="View detailed category breakdown"
          className="w-8 h-8 rounded-full surface-recessed flex items-center justify-center text-[#34483F] hover:bg-[#34483F] hover:text-[#E9EEE7] transition-colors cursor-pointer"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id] || Shield;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('/categories')}
              className="text-left rounded-[20px] surface-recessed p-3.5 flex items-center justify-between gap-3 hover:border-[#769F98] transition-all cursor-pointer group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[#78857B] mb-1">
                  <Icon className="w-3.5 h-3.5 shrink-0 text-[#34483F]" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider truncate">
                    {cat.weightPercent ? `${cat.weightPercent}% weight` : cat.checksPassed}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#34443B] truncate group-hover:text-[#34483F]">
                  {cat.title}
                </p>
                <p className="text-[11px] text-[#78857B] truncate mt-0.5">{cat.status}</p>
              </div>

              <CircularRing score={cat.score} />
            </button>
          );
        })}
      </div>
    </BentoCard>
  );
}
