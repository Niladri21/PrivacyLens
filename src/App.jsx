import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import BentoCard from './components/BentoCard';
import DashboardPage from './pages/DashboardPage';

const AuditPage = lazy(() => import('./pages/AuditPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const RecommendationsPage = lazy(() => import('./pages/RecommendationsPage'));
const AdvisorPage = lazy(() => import('./pages/AdvisorPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function RouteLoader() {
  return (
    <BentoCard className="p-8 flex-1 flex items-center justify-center min-h-[320px]">
      <p className="text-xs font-semibold text-[#78857B]">Loading view…</p>
    </BentoCard>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/advisor" element={<AdvisorPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
