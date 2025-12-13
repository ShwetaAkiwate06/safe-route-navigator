import { useState } from 'react';
import {
  Layers,
  Eye,
  EyeOff,
  Users,
  AlertTriangle,
  Hotel,
  MapPin,
} from 'lucide-react';
import clsx from 'clsx';

const LayerToggle = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [layers, setLayers] = useState({
    safetyHeatmap: true,
    communityReports: true,
    policeStations: true,
    hospitals: false,
    hotels: true,
    cctvCameras: false,
    streetLights: false,
  });

  const layerConfigs = [
    {
      id: 'safetyHeatmap',
      label: 'Safety Heatmap',
      description: 'Real-time safety scores by area',
      icon: Layers,
      color: 'text-red-600',
      enabledColor: 'bg-red-100',
      disabledColor: 'bg-gray-100',
    },
    {
      id: 'communityReports',
      label: 'Community Reports',
      description: 'User-submitted safety incidents',
      icon: Users,
      color: 'text-purple-600',
      enabledColor: 'bg-purple-100',
      disabledColor: 'bg-gray-100',
    },
    {
      id: 'policeStations',
      label: 'Police Stations',
      description: 'Nearby police stations and patrols',
      icon: AlertTriangle,
      color: 'text-blue-600',
      enabledColor: 'bg-blue-100',
      disabledColor: 'bg-gray-100',
    },
    {
      id: 'hospitals',
      label: 'Hospitals',
      description: 'Emergency medical facilities',
      icon: AlertTriangle,
      color: 'text-green-600',
      enabledColor: 'bg-green-100',
      disabledColor: 'bg-gray-100',
    },
    {
      id: 'hotels',
      label: 'Safe Hotels',
      description: 'Verified safe accommodations',
      icon: Hotel,
      color: 'text-amber-600',
      enabledColor: 'bg-amber-100',
      disabledColor: 'bg-gray-100',
    },
    {
      id: 'cctvCameras',
      label: 'CCTV Cameras',
      description: 'Public surveillance camera locations',
      icon: Eye,
      color: 'text-gray-600',
      enabledColor: 'bg-gray-100',
      disabledColor: 'bg-gray-100',
    },
    {
      id: 'streetLights',
      label: 'Street Lights',
      description: 'Well-lit areas after dark',
      icon: Eye,
      color: 'text-yellow-600',
      enabledColor: 'bg-yellow-100',
      disabledColor: 'bg-gray-100',
    },
  ];

  const toggleLayer = (layerId) => {
    setLayers((prev) => ({
      ...prev,
      [layerId]: !prev[layerId],
    }));
  };

  const toggleAll = (enable) => {
    const newLayers = {};
    Object.keys(layers).forEach((key) => {
      newLayers[key] = enable;
    });
    setLayers(newLayers);
  };

  return (
    <div className="relative">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="touch-target glass-panel rounded-full p-3 shadow-lg hover:shadow-xl safe-transition flex items-center justify-center"
        aria-label="Toggle map layers"
        aria-expanded={isOpen}
      >
        <Layers size={24} className="text-gray-700" />
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-80 rounded-xl glass-panel shadow-xl z-50 animate-slide-up">
          <div className="p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Map Layers</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => toggleAll(true)}
                  className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 hover:bg-blue-200"
                  aria-label="Enable all layers"
                >
                  All On
                </button>
                <button
                  onClick={() => toggleAll(false)}
                  className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
                  aria-label="Disable all layers"
                >
                  All Off
                </button>
              </div>
            </div>

            {/* Layers List */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
              {layerConfigs.map((layer) => {
                const Icon = layer.icon;
                const isEnabled = layers[layer.id];

                return (
                  <button
                    key={layer.id}
                    onClick={() => toggleLayer(layer.id)}
                    className={clsx(
                      'touch-target w-full flex items-center justify-between p-3 rounded-lg safe-transition',
                      'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500',
                      isEnabled ? layer.enabledColor : layer.disabledColor,
                    )}
                    aria-label={`${isEnabled ? 'Hide' : 'Show'} ${layer.label}`}
                    aria-describedby={`desc-${layer.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={clsx(
                          'p-2 rounded-lg',
                          isEnabled ? 'bg-white' : 'bg-gray-200',
                        )}
                      >
                        <Icon
                          size={18}
                          className={isEnabled ? layer.color : 'text-gray-400'}
                        />
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-gray-900">
                          {layer.label}
                        </div>
                        <div className="text-xs text-gray-600">
                          {layer.description}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {isEnabled ? (
                        <Eye size={16} className="text-green-600" />
                      ) : (
                        <EyeOff size={16} className="text-gray-400" />
                      )}
                      <div
                        className={clsx(
                          'w-10 h-6 rounded-full relative transition-colors',
                          isEnabled ? 'bg-green-500' : 'bg-gray-300',
                        )}
                      >
                        <div
                          className={clsx(
                            'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                            isEnabled ? 'left-5' : 'left-0.5',
                          )}
                        />
                      </div>
                    </div>

                    {/* Hidden description for accessibility */}
                    <div id={`desc-${layer.id}`} className="sr-only">
                      {layer.description}. Currently{' '}
                      {isEnabled ? 'visible' : 'hidden'} on map.
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                Safety Legend
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-xs text-gray-600">Safe</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-xs text-gray-600">Caution</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-xs text-gray-600">Danger</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LayerToggle;
