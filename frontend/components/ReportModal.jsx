import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import {
  X,
  AlertTriangle,
  MapPin,
  Camera,
  Shield,
  CheckCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ReportModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [report, setReport] = useState({
    type: 'incident',
    severity: 'medium',
    description: '',
    location: null,
    anonymous: true,
    images: [],
  });

  const reportTypes = [
    {
      id: 'incident',
      label: 'Safety Incident',
      icon: AlertTriangle,
      color: 'text-red-600',
    },
    {
      id: 'hazard',
      label: 'Road Hazard',
      icon: Shield,
      color: 'text-amber-600',
    },
    {
      id: 'harassment',
      label: 'Harassment',
      icon: AlertTriangle,
      color: 'text-red-600',
    },
    {
      id: 'suspicious',
      label: 'Suspicious Activity',
      icon: Shield,
      color: 'text-purple-600',
    },
    {
      id: 'positive',
      label: 'Safe Area',
      icon: CheckCircle,
      color: 'text-green-600',
    },
  ];

  const severityLevels = [
    {
      id: 'low',
      label: 'Low',
      color: 'bg-green-100 text-green-800',
      description: 'Minor concern',
    },
    {
      id: 'medium',
      label: 'Medium',
      color: 'bg-yellow-100 text-yellow-800',
      description: 'Be cautious',
    },
    {
      id: 'high',
      label: 'High',
      color: 'bg-red-100 text-red-800',
      description: 'Immediate danger',
    },
  ];

  const getReportTitle = (reportType) => {
    const titles = {
      incident: 'Safety Incident',
      hazard: 'Road Hazard',
      harassment: 'Harassment Report',
      suspicious: 'Suspicious Activity',
      positive: 'Safe Area Report',
      default: 'Safety Report',
    };
    return titles[reportType] || titles.default;
  };

  // ========== FIXED API CALL ==========
  const reportsAPI = {
    createReport: async (reportData) => {
      // USE FULL URL - THIS IS THE FIX!
      const API_URL = 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportData),
      });

      // Check if response is HTML or JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error(
          'Server returned HTML instead of JSON:',
          text.substring(0, 200),
        );
        throw new Error(
          `Server error ${response.status}: Check if backend is running`,
        );
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create report');
      }

      return response.json();
    },
  };

  const handleSubmit = async () => {
    try {
      // Get current location - defaults to Bengaluru
      let latitude = 12.9716;
      let longitude = 77.5946;

      // Try to get user's actual location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            latitude = position.coords.latitude;
            longitude = position.coords.longitude;
          },
          () => {
            console.log('Using default location');
          },
          { timeout: 5000 },
        );
      }

      // Convert severity string to number
      const severityMap = {
        low: 1,
        medium: 2,
        high: 3,
      };

      // Prepare report data for backend
      const reportData = {
        type: report.type,
        severity: severityMap[report.severity] || 2, // Convert to number
        title: getReportTitle(report.type),
        description: report.description,
        latitude: latitude,
        longitude: longitude,
        anonymous: report.anonymous,
        images: report.images,
        userId: 'user123', // You should get this from auth
        userName: 'Anonymous User',
      };

      console.log('Submitting report data:', reportData);

      // Submit to backend
      const result = await reportsAPI.createReport(reportData);

      if (result.success) {
        toast.success(
          'Report submitted successfully! Thank you for making travel safer.',
          {
            icon: '👮',
            duration: 5000,
          },
        );

        // Reset and close
        setStep(1);
        setReport({
          type: 'incident',
          severity: 'medium',
          description: '',
          location: null,
          anonymous: true,
          images: [],
        });
        onClose();
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(`Failed to submit report: ${error.message}`);
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <AlertTriangle size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <Dialog.Title className="text-xl font-bold text-gray-900">
                          Community Report
                        </Dialog.Title>
                        <Dialog.Description className="text-sm text-gray-600">
                          Help others stay safe by reporting incidents
                        </Dialog.Description>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="touch-target p-2 rounded-full hover:bg-gray-100"
                      aria-label="Close report modal"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Progress Steps */}
                  <div className="mt-6 flex items-center justify-between">
                    {[1, 2, 3].map((s) => (
                      <div key={s} className="flex items-center">
                        <div
                          className={`
                          w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold
                          ${step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}
                        `}
                        >
                          {s}
                        </div>
                        {s < 3 && (
                          <div
                            className={`w-12 h-1 mx-2 ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {step === 1 && (
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-3">
                          What type of incident?
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {reportTypes.map((type) => (
                            <button
                              key={type.id}
                              onClick={() =>
                                setReport({ ...report, type: type.id })
                              }
                              className={`
                                touch-target p-4 rounded-xl border safe-transition flex flex-col items-center
                                ${
                                  report.type === type.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                }
                              `}
                              aria-label={`Report ${type.label}`}
                            >
                              <type.icon
                                size={24}
                                className={`mb-2 ${type.color}`}
                              />
                              <span className="text-sm font-medium">
                                {type.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-3">
                          How severe is this?
                        </label>
                        <div className="space-y-2">
                          {severityLevels.map((level) => (
                            <button
                              key={level.id}
                              onClick={() =>
                                setReport({ ...report, severity: level.id })
                              }
                              className={`
                                touch-target w-full flex items-center justify-between p-3 rounded-lg border safe-transition
                                ${
                                  report.severity === level.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                }
                              `}
                              aria-label={`${level.label} severity - ${level.description}`}
                            >
                              <span className="font-medium">{level.label}</span>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">
                                  {level.description}
                                </span>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-semibold ${level.color}`}
                                >
                                  {level.label}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-3">
                          Location
                        </label>
                        <button
                          className="touch-target w-full p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50 safe-transition flex items-center justify-center"
                          aria-label="Use current location"
                        >
                          <MapPin size={20} className="mr-2 text-gray-500" />
                          <span>Use Current Location</span>
                        </button>
                        <p className="text-xs text-gray-500 mt-2">
                          Your location will be anonymized within 500m radius
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-3">
                          Add Photos (Optional)
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          <button className="touch-target aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 safe-transition flex flex-col items-center justify-center">
                            <Camera size={24} className="text-gray-400 mb-2" />
                            <span className="text-sm text-gray-500">
                              Add Photo
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-3">
                          Description
                        </label>
                        <textarea
                          value={report.description}
                          onChange={(e) =>
                            setReport({
                              ...report,
                              description: e.target.value,
                            })
                          }
                          placeholder="Describe what happened (people involved, time, exact location details)"
                          className="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          aria-label="Incident description"
                        />
                        <p className="text-xs text-gray-500 mt-2">
                          Be specific but avoid personal information. Your
                          report is anonymous.
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="anonymous"
                          checked={report.anonymous}
                          onChange={(e) =>
                            setReport({
                              ...report,
                              anonymous: e.target.checked,
                            })
                          }
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          aria-label="Submit report anonymously"
                        />
                        <label
                          htmlFor="anonymous"
                          className="text-sm text-gray-900"
                        >
                          Submit anonymously (recommended)
                        </label>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-start space-x-3">
                          <Shield size={18} className="text-blue-600 mt-0.5" />
                          <div className="text-sm text-blue-800">
                            <p className="font-semibold">
                              Your privacy is protected
                            </p>
                            <p className="mt-1">
                              Reports are reviewed by moderators. Personal
                              information is never shared with other users.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    {step > 1 ? (
                      <button
                        onClick={() => setStep(step - 1)}
                        className="touch-target px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
                        aria-label="Go back to previous step"
                      >
                        Back
                      </button>
                    ) : (
                      <div></div>
                    )}

                    {step < 3 ? (
                      <button
                        onClick={() => setStep(step + 1)}
                        className="touch-target px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 safe-transition"
                        aria-label="Continue to next step"
                      >
                        Continue
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmit}
                        className="touch-target px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 safe-transition flex items-center space-x-2"
                        aria-label="Submit safety report"
                      >
                        <CheckCircle size={18} />
                        <span>Submit Report</span>
                      </button>
                    )}
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ReportModal;
