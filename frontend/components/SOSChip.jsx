import { useState, useRef } from 'react';
import { Phone, Shield, Share2, AlertTriangle } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import toast from 'react-hot-toast';

const SOSChip = ({ onPress }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const pressTimer = useRef(null);

  const handlePressStart = () => {
    setIsPressed(true);
    pressTimer.current = setTimeout(() => {
      // Long press action (optional)
      toast('SOS long press activated - sending emergency alert', {
        icon: '🚨',
        duration: 4000,
      });
    }, 3000); // 3 second long press
  };

  const handlePressEnd = () => {
    setIsPressed(false);
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
      // Single tap action
      setIsOpen(true);
    }
  };

  const handleEmergencyAction = (action) => {
    switch (action) {
      case 'call':
        toast.success('Connecting to local emergency services...', {
          icon: '📞',
        });
        // Simulate API call
        simulateAPICall('call_police');
        break;
      case 'share':
        toast('Sharing live location with emergency contacts...', {
          icon: '📍',
        });
        simulateAPICall('share_location');
        break;
      case 'alert':
        toast.error('SOS Alert sent to authorities!', { icon: '🚨' });
        simulateAPICall('send_sos');
        break;
    }
    setIsOpen(false);
  };

  const simulateAPICall = (endpoint) => {
    // Simulate API POST request
    console.log(`POST /api/emergency/${endpoint}`);
    setTimeout(() => {
      toast.success('Emergency response initiated', { icon: '✅' });
    }, 1500);
  };

  return (
    <>
      {/* SOS Capsule Button */}
      <button
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        className={`
          touch-target flex items-center space-x-2 px-6 py-3 rounded-full shadow-lg
          bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800
          text-white font-bold text-lg tracking-wide transform safe-transition
          focus:outline-none focus:ring-4 focus:ring-red-300 focus:ring-offset-2
          ${isPressed ? 'scale-95 shadow-inner' : 'hover:scale-105'}
        `}
        aria-label="Emergency SOS button"
        aria-describedby="sos-description"
      >
        <Shield size={20} className={isPressed ? 'animate-pulse' : ''} />
        <span>SOS</span>
        {isPressed && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full animate-ping"></span>
        )}
      </button>

      {/* Hidden description for accessibility */}
      <div id="sos-description" className="sr-only">
        Emergency SOS button. Press to call emergency services, share your
        location, or send an SOS alert. Long press for immediate alert.
      </div>

      {/* Emergency Modal */}
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        {/* Backdrop */}
        <div className="fixed inset-0 bg-black/50" aria-hidden="true" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="mx-auto max-w-sm w-full rounded-2xl bg-white shadow-xl">
            <div className="p-6">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle size={32} className="text-red-600" />
                </div>
                <Dialog.Title className="text-2xl font-bold text-gray-900">
                  Emergency Assistance
                </Dialog.Title>
                <Dialog.Description className="text-gray-600 mt-2">
                  Choose an emergency action. Your location will be shared.
                </Dialog.Description>
              </div>

              {/* Options */}
              <div className="space-y-3">
                <button
                  onClick={() => handleEmergencyAction('call')}
                  className="touch-target w-full flex items-center space-x-3 p-4 rounded-xl border border-gray-200 hover:bg-red-50 hover:border-red-200 safe-transition group"
                  aria-label="Call local police"
                >
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200">
                    <Phone size={24} className="text-red-600" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-gray-900">
                      Call Police
                    </div>
                    <div className="text-sm text-gray-600">
                      Connect to local emergency services
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleEmergencyAction('share')}
                  className="touch-target w-full flex items-center space-x-3 p-4 rounded-xl border border-gray-200 hover:bg-blue-50 hover:border-blue-200 safe-transition group"
                  aria-label="Share live location"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200">
                    <Share2 size={24} className="text-blue-600" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-gray-900">
                      Share Live Location
                    </div>
                    <div className="text-sm text-gray-600">
                      Share your real-time location with emergency contacts
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleEmergencyAction('alert')}
                  className="touch-target w-full flex items-center space-x-3 p-4 rounded-xl border border-gray-200 hover:bg-amber-50 hover:border-amber-200 safe-transition group"
                  aria-label="Send SOS alert"
                >
                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center group-hover:bg-amber-200">
                    <Shield size={24} className="text-amber-600" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-gray-900">
                      Send SOS Alert
                    </div>
                    <div className="text-sm text-gray-600">
                      Notify authorities and nearby users
                    </div>
                  </div>
                </button>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  In case of immediate danger, call your local emergency number
                  directly.
                  <br />
                  <span className="font-semibold">
                    India: 112 | US: 911 | UK: 999
                  </span>
                </p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="touch-target w-full mt-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                  aria-label="Cancel emergency actions"
                >
                  Cancel
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </>
  );
};

export default SOSChip;
