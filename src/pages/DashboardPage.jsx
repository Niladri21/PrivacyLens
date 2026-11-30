import HeroOverviewPanel from '../components/HeroOverviewPanel';
import DistributionPanel from '../components/DistributionPanel';
import CategoryBreakdownPanel from '../components/CategoryBreakdownPanel';
import RecommendationsPanel from '../components/RecommendationsPanel';
import AnalyticsStatsPanel from '../components/AnalyticsStatsPanel';
import StartAuditPanel from '../components/StartAuditPanel';
import { buildDashboardData } from '../utils/assessmentStorage';

export default function DashboardPage() {
  const data = buildDashboardData();

  return (
    <div className="flex flex-col gap-4 flex-1">
      {/* Top Asymmetric Row: A. Main Privacy Overview + B. Privacy Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <HeroOverviewPanel data={data} />
        </div>
        <div className="lg:col-span-4">
          <DistributionPanel categories={data.categories} />
        </div>
      </div>

      {/* Middle Row: C. Category Analysis (all categories) + D. Priority Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <CategoryBreakdownPanel categories={data.categories} />
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <AnalyticsStatsPanel analyticsStats={data.analyticsStats} isSample={data.isSample} />
            </div>
            <div className="md:col-span-5">
              <StartAuditPanel isAssessed={!data.isSample} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <RecommendationsPanel recommendations={data.recommendations} />
        </div>
      </div>
    </div>
  );
}
