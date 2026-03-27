import React, { useEffect, useState, useRef } from 'react';
import { Map, useMap, Marker, useMapsLibrary } from '@vis.gl/react-google-maps';
import { AlertTriangle, MapPin, Navigation, Search, Crosshair, Clock, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useOffline } from '../hooks/useOffline';

const TrafficLayer = ({ visible }: { visible: boolean }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !window.google) return;

    const trafficLayer = new google.maps.TrafficLayer();
    if (visible) {
      trafficLayer.setMap(map);
    } else {
      trafficLayer.setMap(null);
    }

    return () => {
      trafficLayer.setMap(null);
    };
  }, [map, visible]);

  return null;
};

const MapController = ({ center }: { center: { lat: number; lng: number } }) => {
  const map = useMap();
  useEffect(() => {
    if (map && center) {
      map.panTo(center);
    }
  }, [map, center]);
  return null;
};

const CITIES = [
  { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
];

export const TrafficMap = ({ onCityChange }: { onCityChange?: (city: string) => void }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>(() => {
    const cached = localStorage.getItem('last_user_location');
    return cached ? JSON.parse(cached) : { lat: 28.6139, lng: 77.2090 }; // Default: New Delhi
  });
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(() => {
    const cached = localStorage.getItem('last_map_center');
    return cached ? JSON.parse(cached) : { lat: 28.6139, lng: 77.2090 };
  });
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTraffic, setShowTraffic] = useState(true);
  const [searchHistory, setSearchHistory] = useState<{ name: string; lat: number; lng: number }[]>(() => {
    const cached = localStorage.getItem('map_search_history');
    return cached ? JSON.parse(cached) : [];
  });
  const isOffline = useOffline();
  const places = useMapsLibrary('places');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('last_user_location', JSON.stringify(userLocation));
  }, [userLocation]);

  useEffect(() => {
    localStorage.setItem('last_map_center', JSON.stringify(mapCenter));
  }, [mapCenter]);

  useEffect(() => {
    localStorage.setItem('map_search_history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  const addToHistory = (name: string, lat: number, lng: number) => {
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.name !== name);
      const newHistory = [{ name, lat, lng }, ...filtered].slice(0, 5);
      return newHistory;
    });
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('map_search_history');
  };
  
  useEffect(() => {
    if (!places || !inputRef.current || isOffline) return;

    const options = {
      fields: ["geometry", "name", "formatted_address"],
      componentRestrictions: { country: "in" }
    };

    const autocomplete = new places.Autocomplete(inputRef.current, options);

    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();

      if (place.geometry?.location) {
        const loc = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        setMapCenter(loc);
        const cityName = place.name || place.formatted_address || "";
        setSearchQuery(cityName);
        addToHistory(cityName, loc.lat, loc.lng);
        if (onCityChange) onCityChange(cityName.split(',')[0]);
      }
    });
  }, [places]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(loc);
          setMapCenter(loc);
        },
        (err) => {
          console.error("Geolocation error:", err);
          setError("Could not get your location. Showing New Delhi by default.");
        }
      );
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      if (!window.google) return;
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: searchQuery }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const loc = {
            lat: results[0].geometry.location.lat(),
            lng: results[0].geometry.location.lng(),
          };
          setMapCenter(loc);
          addToHistory(searchQuery, loc.lat, loc.lng);
        } else {
          setError("Location not found. Please try a different search.");
          setTimeout(() => setError(null), 3000);
        }
      });
    } catch (err) {
      console.error("Geocoding error:", err);
    }
  };

  const jumpToCity = (city: typeof CITIES[0]) => {
    setMapCenter({ lat: city.lat, lng: city.lng });
    addToHistory(city.name, city.lat, city.lng);
  };

  const jumpToLocation = (loc: { name: string; lat: number; lng: number }) => {
    setMapCenter({ lat: loc.lat, lng: loc.lng });
    setSearchQuery(loc.name);
    addToHistory(loc.name, loc.lat, loc.lng);
  };

  const jumpToUser = () => {
    setMapCenter(userLocation);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 min-h-[600px]">
      <div className="p-4 bg-[#050B18] text-white flex flex-col gap-4 rounded-b-3xl shadow-lg z-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg tracking-tight uppercase">Location Explorer</h2>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest">Live Map Data</span>
              </div>
            </div>
          </div>
          <button 
            onClick={jumpToUser}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
            title="My Location"
          >
            <Crosshair className="w-5 h-5 text-emerald-400" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for a city or area..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-slate-500"
          />
        </form>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CITIES.map((city) => (
            <button
              key={city.name}
              onClick={() => jumpToCity(city)}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all"
            >
              {city.name}
            </button>
          ))}
        </div>

        {searchHistory.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3 h-3" />
                <span className="text-[9px] font-black uppercase tracking-widest">Recent Searches</span>
              </div>
              <button 
                onClick={clearHistory}
                className="text-[9px] font-black text-rose-400 uppercase tracking-widest hover:text-rose-300 transition-colors"
              >
                Clear
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {searchHistory.map((item, idx) => (
                <button
                  key={`${item.name}-${idx}`}
                  onClick={() => jumpToLocation(item)}
                  className="px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 rounded-xl text-[10px] font-bold text-sky-400 whitespace-nowrap transition-all flex items-center gap-1.5"
                >
                  <MapPin className="w-2.5 h-2.5" />
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 relative min-h-[500px] bg-slate-100">
        {isOffline ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-amber-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Offline Mode</h3>
              <p className="text-xs text-slate-500 font-medium max-w-xs mx-auto">
                Live maps are unavailable while offline. We've saved your last viewed location and attractions for reference.
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm w-full max-w-xs">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-sky-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Known Location</span>
              </div>
              <div className="text-sm font-bold text-slate-800">
                {searchQuery || 'Jaipur, Rajasthan'}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-bold">
              Loading Map...
            </div>
            <Map
              defaultCenter={userLocation}
              center={mapCenter}
              defaultZoom={13}
              gestureHandling={'greedy'}
              disableDefaultUI={true}
              className="w-full h-full min-h-[500px]"
              style={{ width: '100%', height: '100%' }}
            >
              <TrafficLayer visible={showTraffic} />
              <MapController center={mapCenter} />
              <Marker position={userLocation} title="You are here" />
              {mapCenter !== userLocation && (
                <Marker position={mapCenter} title="Search Result" />
              )}
            </Map>
          </>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 z-20"
          >
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
            <p className="text-xs font-bold text-slate-600">{error}</p>
          </motion.div>
        )}

        <div className="absolute top-6 right-6 z-20 flex flex-col gap-2">
          <button 
            onClick={() => setShowTraffic(!showTraffic)}
            className={`p-3 rounded-2xl shadow-lg border flex items-center gap-2 transition-all ${
              showTraffic ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-100'
            }`}
          >
            <div className={`w-3 h-3 rounded-full ${showTraffic ? 'bg-white' : 'bg-emerald-500'}`}></div>
            <span className="text-[10px] font-black uppercase tracking-widest">Traffic: {showTraffic ? 'ON' : 'OFF'}</span>
          </button>
          
          {showTraffic && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col gap-2"
            >
              <div className="bg-white p-3 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Clear</span>
              </div>
              <div className="bg-white p-3 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Heavy</span>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
