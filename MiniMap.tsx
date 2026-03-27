import React from 'react';
import { Map, Marker } from '@vis.gl/react-google-maps';
import { useOffline } from '../hooks/useOffline';
import { AlertTriangle } from 'lucide-react';

interface MiniMapProps {
  center: { lat: number; lng: number };
  zoom?: number;
  markers?: Array<{ lat: number; lng: number; title?: string }>;
}

const MiniMap: React.FC<MiniMapProps> = ({ center, zoom = 14, markers = [] }) => {
  const isOffline = useOffline();

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-slate-200 relative bg-slate-100">
      {isOffline ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-4 text-center">
          <AlertTriangle className="w-6 h-6 mb-2 text-amber-500" />
          <span className="text-[10px] font-black uppercase tracking-widest">Map Offline</span>
        </div>
      ) : (
        <Map
          defaultCenter={center}
          defaultZoom={zoom}
          gestureHandling={'none'}
          disableDefaultUI={true}
          className="w-full h-full"
        >
          <Marker position={center} />
          {markers.map((m, i) => (
            <Marker key={i} position={m} title={m.title} />
          ))}
        </Map>
      )}
    </div>
  );
};

export default MiniMap;
