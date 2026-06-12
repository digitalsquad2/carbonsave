'use client'

import { MapContainer, TileLayer, Polyline, CircleMarker, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'

export interface LatLng {
  lat: number
  lng: number
}

// Keep the map centred on the live position as it moves.
function Recenter({ point }: { point: LatLng | null }) {
  const map = useMap()
  useEffect(() => {
    if (point) map.setView([point.lat, point.lng], map.getZoom(), { animate: true })
  }, [point, map])
  return null
}

export default function TripMap({
  points,
  current,
  color,
}: {
  points: LatLng[]
  current: LatLng | null
  color: string
}) {
  const start = points[0] ?? current ?? { lat: 51.505, lng: -0.09 }
  const path = points.map((p) => [p.lat, p.lng] as [number, number])

  return (
    <MapContainer
      center={[start.lat, start.lng]}
      zoom={16}
      zoomControl={false}
      attributionControl={false}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {path.length > 1 && <Polyline positions={path} pathOptions={{ color, weight: 6, opacity: 0.9 }} />}
      {points[0] && (
        <CircleMarker
          center={[points[0].lat, points[0].lng]}
          radius={7}
          pathOptions={{ color, fillColor: '#fff', fillOpacity: 1, weight: 3 }}
        />
      )}
      {current && (
        <CircleMarker
          center={[current.lat, current.lng]}
          radius={9}
          pathOptions={{ color: '#fff', fillColor: color, fillOpacity: 1, weight: 3 }}
        />
      )}
      <Recenter point={current} />
    </MapContainer>
  )
}
