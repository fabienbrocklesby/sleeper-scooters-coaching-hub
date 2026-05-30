import { describe, it, expect } from 'vitest'
import { haversineKm, findNearest, findNearestCoaches } from './geo.js'

describe('haversineKm', () => {
  it('returns 0 for the same point', () => {
    expect(haversineKm(-36.85, 174.77, -36.85, 174.77)).toBe(0)
  })

  it('returns ~2150km between Auckland and Sydney', () => {
    const km = haversineKm(-36.85, 174.77, -33.87, 151.21)
    expect(km).toBeGreaterThan(2100)
    expect(km).toBeLessThan(2200)
  })

  it('returns ~493km between Auckland and Wellington', () => {
    const km = haversineKm(-36.85, 174.77, -41.29, 174.78)
    expect(km).toBeGreaterThan(470)
    expect(km).toBeLessThan(520)
  })
})

type TC = { id: string; latitude: number | null; longitude: number | null; name: string; city: string }

describe('findNearest', () => {
  const coaches: TC[] = [
    { id: 'auck', latitude: -36.85, longitude: 174.77, name: 'A', city: 'Auckland' },
    { id: 'wgtn', latitude: -41.29, longitude: 174.78, name: 'W', city: 'Wellington' },
    { id: 'chch', latitude: -43.53, longitude: 172.64, name: 'C', city: 'Christchurch' },
    { id: 'none', latitude: null,   longitude: null,   name: 'N', city: 'Unknown' },
  ]

  it('returns closest coach first when clicking near Auckland', () => {
    const result = findNearest(-37.0, 175.0, coaches, 150)
    expect(result[0].id).toBe('auck')
  })

  it('excludes coaches with no coordinates', () => {
    const result = findNearest(-36.85, 174.77, coaches, 9999)
    expect(result.find(c => c.id === 'none')).toBeUndefined()
  })

  it('excludes coaches outside radius', () => {
    const result = findNearest(-36.85, 174.77, coaches, 50)
    expect(result.length).toBe(1)
    expect(result[0].id).toBe('auck')
  })

  it('returns empty array when no coaches in radius', () => {
    const result = findNearest(-44.0, 170.0, coaches, 10)
    expect(result).toHaveLength(0)
  })
})

describe('findNearestCoaches', () => {
  const coaches: TC[] = [
    { id: 'auck-coords', latitude: -36.85, longitude: 174.77, name: 'A', city: 'Auckland' },
    { id: 'nelson-city', latitude: null, longitude: null, name: 'N', city: 'Nelson' },
    { id: 'chch-city', latitude: null, longitude: null, name: 'C', city: 'Christchurch' },
    { id: 'unknown-city', latitude: null, longitude: null, name: 'U', city: 'Atlantis' },
  ]

  it('includes city-only coaches when city is within radius', () => {
    // Nelson coords: -41.2706, 173.2840 — click near Nelson
    const result = findNearestCoaches(-41.3, 173.3, coaches, 50)
    expect(result.find(c => c.id === 'nelson-city')).toBeDefined()
  })

  it('includes coaches with explicit coords and city-only coaches together', () => {
    // Large radius catches Auckland (explicit) and Nelson+Chch (city fallback)
    const result = findNearestCoaches(-41.3, 173.3, coaches, 600)
    expect(result.find(c => c.id === 'auck-coords')).toBeDefined()
    expect(result.find(c => c.id === 'nelson-city')).toBeDefined()
  })

  it('excludes city-only coaches whose city is not in the lookup table', () => {
    const result = findNearestCoaches(-41.3, 173.3, coaches, 9999)
    expect(result.find(c => c.id === 'unknown-city')).toBeUndefined()
  })

  it('excludes city-only coaches when city is outside radius', () => {
    // Click near Nelson, tight radius — Christchurch (~200km away) should not appear
    const result = findNearestCoaches(-41.3, 173.3, coaches, 80)
    expect(result.find(c => c.id === 'chch-city')).toBeUndefined()
  })
})
