'use client'

import { createContext, useContext, useRef, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { Mode } from '@/lib/carbon'
import type { LatLng } from './trip-map'

// Haversine distance in km between two GPS points
function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

interface TripState {
  tracking: boolean
  mode: Mode
  distance: number
  seconds: number
  speed: number        // km/h, live from GPS
  points: LatLng[]
  current: LatLng | null
  error: string | null
}

interface TripContextValue extends TripState {
  setMode: (m: Mode) => void
  start: () => void
  stop: () => { mode: Mode; distance: number; points: LatLng[]; startedAt: string | null; seconds: number }
  reset: () => void
  locate: () => void
}


const TripContext = createContext<TripContextValue | null>(null)

export function useTripTracker() {
  const ctx = useContext(TripContext)
  if (!ctx) throw new Error('useTripTracker must be used within TripTrackingProvider')
  return ctx
}

export function TripTrackingProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>('bicycle')
  const [tracking, setTracking] = useState(false)
  const [distance, setDistance] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [speed, setSpeed] = useState(0)
  const [points, setPoints] = useState<LatLng[]>([])
  const [current, setCurrent] = useState<LatLng | null>(null)
  const [error, setError] = useState<string | null>(null)

  const watchId = useRef<number | null>(null)
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastPoint = useRef<LatLng | null>(null)
  const startedAt = useRef<string | null>(null)

  // Persist a snapshot so a refresh mid-trip doesn't silently lose it.
  useEffect(() => {
    if (tracking) {
      localStorage.setItem(
        'gm-active-trip',
        JSON.stringify({ mode, distance, seconds, points, startedAt: startedAt.current })
      )
    } else {
      localStorage.removeItem('gm-active-trip')
    }
  }, [tracking, mode, distance, seconds, points])

  const start = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported on this device.')
      return
    }
    setError(null)
    setDistance(0)
    setSeconds(0)
    setPoints([])
    setCurrent(null)
    lastPoint.current = null
    startedAt.current = new Date().toISOString()
    setTracking(true)

    ticker.current = setInterval(() => setSeconds((s) => s + 1), 1000)

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const p: LatLng = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setCurrent(p)
        // Use GPS speed when available (m/s → km/h), otherwise leave as-is
        if (pos.coords.speed !== null && pos.coords.speed >= 0) {
          setSpeed(Math.round(pos.coords.speed * 3.6))
        }
        if (lastPoint.current) {
          const d = distanceKm(lastPoint.current, p)
          if (d > 0.005) {
            setDistance((prev) => prev + d)
            setPoints((prev) => [...prev, p])
          }
        } else {
          setPoints([p])
        }
        lastPoint.current = p
      },
      (err) => setError(err.message),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    )
  }, [])

  const stop = useCallback(() => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current)
      watchId.current = null
    }
    if (ticker.current) {
      clearInterval(ticker.current)
      ticker.current = null
    }
    setTracking(false)
    setSpeed(0)
    return { mode, distance, points, startedAt: startedAt.current, seconds }
  }, [mode, distance, points, seconds])

  const reset = useCallback(() => {
    setDistance(0)
    setSeconds(0)
    setPoints([])
    setCurrent(null)
    setError(null)
    lastPoint.current = null
    startedAt.current = null
  }, [])

  // One-shot position fetch so the map can centre on the user before they start.
  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported on this device.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setCurrent((prev) => prev ?? { lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setError(err.message),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    )
  }, [])

  // Clean up the watch if the whole app unmounts.
  useEffect(() => {
    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
      if (ticker.current) clearInterval(ticker.current)
    }
  }, [])

  return (
    <TripContext.Provider
      value={{ tracking, mode, distance, seconds, speed, points, current, error, setMode, start, stop, reset, locate }}
    >
      {children}
    </TripContext.Provider>
  )
}
