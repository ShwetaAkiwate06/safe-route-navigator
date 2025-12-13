import { useState } from 'react';
import {
  Shield,
  Zap,
  Mountain,
  Gauge,
  Clock,
  Navigation,
  MapPin,
  Target,
  ChevronRight,
  Star,
  CheckCircle,
} from 'lucide-react';

const RouteSelector = ({
  routes,
  selectedRoute,
  onSelectRoute,
  onNavigate,
  origin,
  destination,
}) => {
  const [expandedRoute, setExpandedRoute] = useState(null);

  if (!routes || routes.length === 0) return null;

  const getSafetyColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSafetyBg = (score) => {
    if (score >= 80) return 'bg-green-100 border-green-200';
    if (score >= 60) return 'bg-yellow-100 border-yellow-200';
    return 'bg-red-100 border-red-200';
  };

  return (
    <div className="absolute top-20 right-4 w-96 bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-200/50 z-50 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Navigation size={20} />
              Choose Your Route
            </h3>
            <p className="text-blue-100 text-sm mt-1">
              {routes.length} routes found • Select the safest option
            </p>
          </div>
          <div className="p-2 bg-white/20 rounded-lg">
            <Shield size={24} />
          </div>
        </div>

        {/* Origin/Destination */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-green-300" />
            <span className="text-sm truncate">
              {origin
                ? `${origin[1].toFixed(4)}, ${origin[0].toFixed(4)}`
                : 'Origin'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Target size={16} className="text-red-300" />
            <span className="text-sm truncate">
              {destination
                ? `${destination[1].toFixed(4)}, ${destination[0].toFixed(4)}`
                : 'Destination'}
            </span>
          </div>
        </div>
      </div>

      {/* Routes List */}
      <div className="max-h-[500px] overflow-y-auto p-4">
        {routes.map((route) => (
          <div
            key={route.id}
            className={`mb-3 rounded-xl border-2 transition-all duration-300 hover:shadow-lg cursor-pointer ${
              selectedRoute?.id === route.id
                ? 'border-blue-500 bg-blue-50/50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => onSelectRoute(route)}
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${getSafetyBg(route.safetyScore)}`}
                  >
                    <span className="text-2xl">{route.icon}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-900">{route.name}</h4>
                      {route.isSafe && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full flex items-center gap-1">
                          <Shield size={10} />
                          Safe
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Navigation size={14} />
                        <span>{route.distance} km</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Clock size={14} />
                        <span>{route.duration} min</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-2xl font-bold ${getSafetyColor(route.safetyScore)}`}
                  >
                    {route.safetyScore}%
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Safety Score</div>
                </div>
              </div>

              {/* Route Features */}
              <div className="flex items-center gap-3 mt-3">
                {route.avoidHighways && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                    🛣️ No Highways
                  </span>
                )}
                {route.profile === 'scenic' && (
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded-full">
                    🌄 Scenic Route
                  </span>
                )}
                {route.safetyScore >= 85 && (
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full flex items-center gap-1">
                    <Star size={10} />
                    Recommended
                  </span>
                )}
              </div>

              {/* Expand for details */}
              {expandedRoute === route.id && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h5 className="font-semibold text-gray-700 mb-2">
                    Route Details
                  </h5>
                  <div className="space-y-2">
                    {route.instructions.slice(0, 3).map((step, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        <ChevronRight size={14} className="text-blue-500" />
                        <span>{step.instruction}</span>
                        <span className="text-gray-400">
                          • {step.distance} km
                        </span>
                      </div>
                    ))}
                    {route.instructions.length > 3 && (
                      <div className="text-sm text-blue-600 font-medium">
                        + {route.instructions.length - 3} more steps
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <div className="p-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-white">
        <button
          onClick={() => onNavigate(selectedRoute)}
          disabled={!selectedRoute}
          className={`w-full py-3 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
            selectedRoute
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Navigation size={22} />
          Start Navigation
          {selectedRoute?.safetyScore >= 85 && (
            <Shield size={20} className="text-emerald-200" />
          )}
        </button>
        <p className="text-center text-xs text-gray-500 mt-2">
          Real-time safety updates during navigation
        </p>
      </div>
    </div>
  );
};

export default RouteSelector;
