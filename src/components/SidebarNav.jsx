import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Layers,
  BarChart2,
  Sparkles,
  MessageSquareText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import PrivacyLensLogo from './PrivacyLensLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/audit', label: 'Privacy Audit', icon: ShieldCheck },
  { to: '/categories', label: 'Categories', icon: Layers },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { to: '/advisor', label: 'Privacy Advisor', icon: MessageSquareText },
];

export default function SidebarNav({ expanded, onToggleExpand }) {
  const navigate = useNavigate();

  return (
    <>
      {/* Desktop Minimalist Vertical Sidebar */}
      <aside
        className={`hidden lg:flex flex-col justify-between shrink-0 transition-all duration-300 select-none py-2 ${
          expanded ? 'w-56' : 'w-[74px]'
        }`}
      >
        <div className="flex flex-col gap-4">
          {/* Brand Header */}
          <div className={`flex items-center ${expanded ? 'justify-between px-2' : 'justify-center'}`}>
            <button
              type="button"
              onClick={() => navigate('/')}
              title="PrivacyLens — Dashboard"
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-[18px] bento-card flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <PrivacyLensLogo size={26} />
              </div>
              {expanded && (
                <div className="text-left overflow-hidden">
                  <p className="text-sm font-bold tracking-tight text-[#34443B] truncate">
                    PrivacyLens
                  </p>
                  <p className="text-[11px] text-[#78857B] truncate">Personal Privacy</p>
                </div>
              )}
            </button>

            {expanded && (
              <button
                type="button"
                onClick={onToggleExpand}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="w-8 h-8 rounded-xl text-[#78857B] hover:text-[#34483F] hover:bg-[#D3DED4] flex items-center justify-center transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
          </div>

          {!expanded && (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-9 h-9 mx-auto rounded-xl text-[#78857B] hover:text-[#34483F] hover:bg-[#D3DED4] flex items-center justify-center transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {/* Primary Navigation */}
          <nav
            className={`flex flex-col gap-1.5 ${expanded ? 'px-1' : 'items-center'}`}
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                title={!expanded ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 transition-all duration-200 ${
                    expanded
                      ? 'px-3.5 py-2.5 rounded-[16px] w-full'
                      : 'w-11 h-11 rounded-[16px] justify-center'
                  } ${
                    isActive
                      ? 'bg-[#34483F] text-[#E9EEE7] shadow-[0_10px_22px_-8px_rgba(52,72,63,0.45)]'
                      : 'text-[#78857B] hover:text-[#34443B] hover:bg-[#D3DED4]/75'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {expanded && <span className="text-[13px] font-medium truncate">{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Settings & Local Mode */}
        <div className={`flex flex-col gap-2 pt-4 border-t border-[#A8BDB0]/35 ${expanded ? 'px-1' : 'items-center'}`}>
          <NavLink
            to="/settings"
            title={!expanded ? 'Settings' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 transition-all duration-200 ${
                expanded
                  ? 'px-3.5 py-2.5 rounded-[16px] w-full'
                  : 'w-11 h-11 rounded-[16px] justify-center'
              } ${
                isActive
                  ? 'bg-[#34483F] text-[#E9EEE7] shadow-[0_10px_22px_-8px_rgba(52,72,63,0.45)]'
                  : 'text-[#78857B] hover:text-[#34443B] hover:bg-[#D3DED4]/75'
              }`
            }
          >
            <Settings className="w-[18px] h-[18px] shrink-0" />
            {expanded && <span className="text-[13px] font-medium truncate">Settings</span>}
          </NavLink>

          <div
            title="Local Browser Vault"
            className={`flex items-center gap-2.5 rounded-[16px] bg-[#D3DED4]/70 border border-[#A8BDB0]/40 ${
              expanded ? 'px-3.5 py-2 w-full' : 'w-11 h-11 justify-center'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#769F98] shrink-0" />
            {expanded && (
              <span className="text-[11px] font-medium text-[#34443B] truncate">Local Storage</span>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Navigation Bar */}
      <header className="lg:hidden bento-card rounded-[20px] px-3.5 py-2.5 mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 cursor-pointer shrink-0"
        >
          <PrivacyLensLogo size={26} />
          <div className="text-left">
            <p className="text-sm font-bold text-[#34443B] leading-tight">PrivacyLens</p>
            <p className="text-[10px] text-[#78857B]">Personal Privacy</p>
          </div>
        </button>

        <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Mobile Navigation">
          {[...NAV_ITEMS, { to: '/settings', label: 'Settings', icon: Settings }].map(
            ({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                title={label}
                className={({ isActive }) =>
                  `p-2 rounded-[14px] transition-colors shrink-0 ${
                    isActive
                      ? 'bg-[#34483F] text-[#E9EEE7]'
                      : 'text-[#78857B] hover:text-[#34443B] hover:bg-[#D3DED4]'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
              </NavLink>
            )
          )}
        </nav>
      </header>
    </>
  );
}
