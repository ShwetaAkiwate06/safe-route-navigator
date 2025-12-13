import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Shield, Clock, Zap, Map, ChevronUp } from 'lucide-react';

const BottomSheet = ({ isOpen, onClose }) => {
  const routeOptions = [
    {
      id: 'safety',
      title: 'Safety-First Route',
      description:
        'Prioritizes well-lit, populated areas with high safety ratings',
      icon: Shield,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      time: '32 min',
      distance: '8.2 km',
      safetyScore: '95%',
      features: ['Police stations', 'Street lights', 'CCTV coverage'],
    },
    {
      id: 'balanced',
      title: 'Balanced Route',
      description: 'Balances safety with travel time',
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      time: '25 min',
      distance: '6.8 km',
      safetyScore: '85%',
      features: [
        'Moderate traffic',
        'Some safety features',
        'Public transport access',
      ],
    },
    {
      id: 'fastest',
      title: 'Fastest Route',
      description: 'Shortest travel time, may include less safe areas',
      icon: Zap,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      time: '18 min',
      distance: '5.4 km',
      safetyScore: '70%',
      features: ['Direct route', 'High traffic', 'Limited lighting'],
    },
  ];

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-40" onClose={onClose}>
        {/* Overlay */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30" />
        </Transition.Child>

        {/* Sheet */}
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-x-0 bottom-0 flex max-h-full">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-y-full"
                enterTo="translate-y-0"
                leave="transform transition ease-in-out duration-300"
                leaveFrom="translate-y-0"
                leaveTo="translate-y-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-h-[80vh]">
                  <div className="flex h-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl">
                    {/* Drag Handle */}
                    <div className="py-2">
                      <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300" />
                    </div>

                    {/* Header */}
                    <div className="px-6 py-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Map size={20} className="text-blue-600" />
                          </div>
                          <div>
                            <Dialog.Title className="text-xl font-bold text-gray-900">
                              Choose Your Route
                            </Dialog.Title>
                            <Dialog.Description className="text-sm text-gray-600">
                              From MG Road to Koramangala
                            </Dialog.Description>
                          </div>
                        </div>
                        <button
                          onClick={onClose}
                          className="touch-target p-2 rounded-full hover:bg-gray-100"
                          aria-label="Close route selection"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-6 py-4">
                      <div className="space-y-4">
                        {routeOptions.map((route) => {
                          const Icon = route.icon;
                          return (
                            <button
                              key={route.id}
                              className="touch-target w-full text-left p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-sm safe-transition group"
                              aria-label={`Select ${route.title} route`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-start space-x-3">
                                  <div
                                    className={`p-2 rounded-lg ${route.bgColor}`}
                                  >
                                    <Icon size={20} className={route.color} />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2">
                                      <h3 className="font-bold text-gray-900">
                                        {route.title}
                                      </h3>
                                      <span
                                        className={`px-2 py-1 rounded-full text-xs font-semibold ${route.bgColor} ${route.color}`}
                                      >
                                        {route.safetyScore} Safe
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">
                                      {route.description}
                                    </p>

                                    <div className="flex items-center space-x-4 mt-3">
                                      <div className="flex items-center space-x-1 text-sm text-gray-700">
                                        <Clock size={16} />
                                        <span>{route.time}</span>
                                      </div>
                                      <div className="flex items-center space-x-1 text-sm text-gray-700">
                                        <ChevronUp
                                          size={16}
                                          className="rotate-45"
                                        />
                                        <span>{route.distance}</span>
                                      </div>
                                    </div>

                                    <div className="mt-3">
                                      <div className="text-xs font-medium text-gray-500 mb-1">
                                        SAFETY FEATURES
                                      </div>
                                      <div className="flex flex-wrap gap-1">
                                        {route.features.map((feature, idx) => (
                                          <span
                                            key={idx}
                                            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                                          >
                                            {feature}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                <div className="ml-4">
                                  <div
                                    className={`w-3 h-3 rounded-full border-2 ${route.id === 'safety' ? 'border-green-500 bg-green-500' : 'border-gray-300'}`}
                                  />
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Additional Options */}
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h4 className="font-medium text-gray-900 mb-3">
                          Additional Options
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          <button className="touch-target p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 safe-transition flex flex-col items-center">
                            <Shield size={20} className="text-gray-600 mb-2" />
                            <span className="text-sm font-medium">
                              Avoid Areas
                            </span>
                          </button>
                          <button className="touch-target p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 safe-transition flex flex-col items-center">
                            <Clock size={20} className="text-gray-600 mb-2" />
                            <span className="text-sm font-medium">
                              Set Departure
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                      <button
                        onClick={() => {
                          toast.success(
                            'Safety-First route selected! Navigation started.',
                          );
                          onClose();
                        }}
                        className="touch-target w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 safe-transition flex items-center justify-center space-x-2"
                        aria-label="Start navigation with selected route"
                      >
                        <Shield size={20} />
                        <span>Start Safe Navigation</span>
                      </button>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default BottomSheet;
