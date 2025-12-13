import { useState } from 'react';
import {
  Map,
  Users,
  Hotel,
  Shield,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import clsx from 'clsx';

const sidebarItems = [
  {
    id: 'maps',
    label: 'Maps',
    icon: Map,
    description:
      'Main map view showing live safety layers, POIs, and navigation tools.',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    id: 'community-reporting',
    label: 'Community Reporting',
    icon: Users,
    description:
      'View and submit anonymous user reports to update safety alerts in realtime.',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
  },
  {
    id: 'hotel-rating',
    label: 'Hotel Rating',
    icon: Hotel,
    description:
      'Browse hotels with women-centric safety scores and verified amenities.',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  {
    id: 'area-safety',
    label: 'Area Safety',
    icon: Shield,
    description:
      'Heatmaps and safety indices for neighborhoods, updated with recent incidents.',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
  },
  {
    id: 'offline-mode',
    label: 'Offline Mode',
    icon: Download,
    description:
      'Download an area for offline access to maps and safety data (UI simulation enabled).',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
  },
];

const Sidebar = ({ isOpen, activePanel, onItemClick }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={clsx(
        'glass-panel z-10 shadow-lg safe-transition overflow-hidden',
        collapsed ? 'w-20' : 'w-80',
        isOpen ? 'translate-x-0' : '-translate-x-full',
      )}
      aria-label="Main navigation sidebar"
    >
      {/* Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-4 -right-3 z-20 touch-target w-6 h-6 bg-white rounded-full shadow-md border border-gray-200 flex items-center justify-center hover:bg-gray-50"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div className="h-full flex flex-col p-4">
        {/* Logo/Section Title */}
        <div className="mb-8">
          {!collapsed && (
            <div className="px-2">
              <h2 className="text-xl font-bold text-gray-800">
                Safety Controls
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Manage your safety preferences and views
              </p>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="space-y-2 flex-1" aria-label="Safety features">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePanel === item.id;

            return (
              <div key={item.id} className="tooltip-container">
                <button
                  onClick={() => onItemClick(item.id)}
                  className={clsx(
                    'touch-target w-full rounded-lg px-4 py-3 flex items-center safe-transition hover:shadow-sm',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                    isActive ? item.bgColor : 'hover:bg-gray-50',
                    collapsed
                      ? 'justify-center px-3'
                      : 'justify-start space-x-3',
                  )}
                  aria-label={item.label}
                  aria-describedby={`desc-${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  id={`btn-${item.id}`}
                >
                  <div
                    className={clsx(
                      'p-2 rounded-lg',
                      isActive ? 'bg-white shadow-sm' : item.bgColor,
                    )}
                  >
                    <Icon
                      size={20}
                      className={isActive ? item.color : 'text-gray-500'}
                    />
                  </div>

                  {!collapsed && (
                    <div className="flex flex-col items-start">
                      <span
                        className={clsx(
                          'font-medium',
                          isActive ? 'text-gray-900' : 'text-gray-700',
                        )}
                      >
                        {item.label}
                      </span>
                      {isActive && (
                        <span className="text-xs text-gray-500 mt-1">
                          {item.description.split('.')[0]}
                        </span>
                      )}
                    </div>
                  )}
                </button>

                {/* Tooltip for collapsed state */}
                {collapsed && (
                  <div
                    role="tooltip"
                    id={`desc-${item.id}`}
                    className="tooltip"
                    style={{ top: '50%', transform: 'translateY(-50%)' }}
                  >
                    <div className="font-medium mb-1">{item.label}</div>
                    <div className="text-gray-300 text-xs max-w-xs">
                      {item.description}
                    </div>
                  </div>
                )}

                {/* Hidden description for accessibility */}
                {!collapsed && (
                  <div id={`desc-${item.id}`} className="sr-only">
                    {item.description}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer/Status */}
        {!collapsed && (
          <div className="mt-8 pt-4 border-t border-gray-200">
            <div className="px-2">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span>All systems operational</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Last updated: Just now
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
