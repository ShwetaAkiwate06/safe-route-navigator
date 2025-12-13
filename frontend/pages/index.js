import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Sidebar from '../components/Sidebar'
import SOSChip from '../components/SOSChip'
import BottomSheet from '../components/BottomSheet'
import LayerToggle from '../components/LayerToggle'
import ReportModal from '../components/ReportModal'
import { Menu, Search, User, Settings, Bell, Navigation } from 'lucide-react'
import toast from 'react-hot-toast'
import { reportsAPI, safetyAPI } from '../utils/api-service'
import io from 'socket.io-client'

const MapCanvas = dynamic(() => import('../components/MapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
})

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [activePanel, setActivePanel] = useState('maps')
  const [showReportModal, setShowReportModal] = useState(false)
  const [showBottomSheet, setShowBottomSheet] = useState(false)
  const [backendReports, setBackendReports] = useState([])
  const [userLocation, setUserLocation] = useState(null)

  // SIMPLE SEARCH STATES
  const [searchText, setSearchText] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [selectedLocation, setSelectedLocation] = useState(null)

  const socketRef = useRef(null)
  const searchDropdownRef = useRef(null)

  // SOCKET INIT
  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5000'
    const socket = io(wsUrl)
    socketRef.current = socket

    socket.on('new-report', (data) => {
      const report = data?.data || data
      toast.success(`New ${report.type} report nearby`, { icon: '📢' })
      setBackendReports((prev) => [report, ...prev])
    })

    return () => {
      if (socket) socket.disconnect()
    }
  }, [])

  // LOAD INITIAL REPORTS
  useEffect(() => {
    if (!userLocation) return
    const load = async () => {
      try {
        const result = await reportsAPI.getInArea(userLocation[0], userLocation[1])
        if (result?.success) setBackendReports(result.data)
      } catch (error) {
        console.error("Failed to load reports:", error)
      }
    }
    load()
  }, [userLocation])

  // USER LOCATION
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.longitude, pos.coords.latitude]),
      () => setUserLocation([77.5946, 12.9716])
    )
  }, [])

  // CLOSE DROPDOWN WHEN CLICK OUTSIDE
  useEffect(() => {
    const handler = (e) => {
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(e.target)) {
        setSearchResults([])
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  // SIMPLE GEOCODING FUNCTION
  const geocodeSearch = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([])
      return
    }

    try {
      const apiKey = process.env.NEXT_PUBLIC_MAPTILER_KEY
      const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${apiKey}&limit=5`
      const res = await fetch(url)
      const data = await res.json()

      const formatted = data.features.map(f => ({
        name: f.place_name,
        coords: f.center // [lng, lat]
      }))

      setSearchResults(formatted)
    } catch (err) {
      console.error("Geocode error:", err)
      setSearchResults([])
    }
  }

  // HANDLE TYPING
  useEffect(() => {
    if (!searchText) {
      setSearchResults([])
      return
    }

    const timeout = setTimeout(() => geocodeSearch(searchText), 300)
    return () => clearTimeout(timeout)
  }, [searchText])

  // HANDLE CLICK SUGGESTION
  const handleSelectSuggestion = (loc) => {
    setSelectedLocation(loc.coords)
    setSearchText(loc.name)
    setSearchResults([])
  }

  const handleSidebarItemClick = (item) => {
    setActivePanel(item)
    if (item === 'community-reporting') setShowReportModal(true)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* TOP NAV */}
      <header className="glass-panel z-20 shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="touch-target p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu size={24} className="text-gray-700" />
            </button>
            <div className="text-2xl font-bold text-brand-primary">
              Smart Travel <span className="text-safety-blue">— Safe Journey</span>
            </div>
          </div>

          {/* SEARCH BOX */}
          <div className="flex-1 max-w-2xl mx-4 relative" ref={searchDropdownRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />

              <input
                type="text"
                placeholder="Search location..."
                className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            {/* DROPDOWN */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white shadow-xl rounded-lg mt-1 z-50">
                {searchResults.map((loc, index) => (
                  <div
                    key={index}
                    className="p-3 hover:bg-gray-100 cursor-pointer border-b"
                    onClick={() => handleSelectSuggestion(loc)}
                  >
                    {loc.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ICON BUTTONS */}
          <div className="flex items-center space-x-3">
            <button className="touch-target p-2 rounded-full hover:bg-gray-100">
              <Bell size={24} className="text-gray-700" />
            </button>
            <button className="touch-target p-2 rounded-full hover:bg-gray-100">
              <Settings size={24} className="text-gray-700" />
            </button>
            <button className="touch-target">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-300">
                <User size={20} className="text-blue-600" />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={isSidebarOpen}
          activePanel={activePanel}
          onItemClick={handleSidebarItemClick}
        />

        <div className="flex-1 relative overflow-hidden">
          <MapCanvas
            userLocation={userLocation}
            selectedLocation={selectedLocation}
            reports={backendReports}
            activePanel={activePanel}
            sidebarCollapsed={!isSidebarOpen}
          />

          <div className="absolute top-4 right-4 z-10">
            <SOSChip />
          </div>

          <div className="absolute top-4 left-4 z-10">
            <LayerToggle />
          </div>
        </div>
      </div>

      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />

      <BottomSheet
        isOpen={showBottomSheet}
        onClose={() => setShowBottomSheet(false)}
      />
    </div>
  )
}
