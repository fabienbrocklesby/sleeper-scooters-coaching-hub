import { describe, it, expect } from 'vitest'

function clampGroupMax(n: number): number {
  return Math.min(Math.max(1, Math.round(n)), 8)
}

describe('groupMaxParticipants clamping', () => {
  it('clamps to 8 max', () => {
    expect(clampGroupMax(10)).toBe(8)
    expect(clampGroupMax(8)).toBe(8)
  })
  it('clamps to 1 min', () => {
    expect(clampGroupMax(0)).toBe(1)
    expect(clampGroupMax(-5)).toBe(1)
  })
  it('rounds fractional values', () => {
    expect(clampGroupMax(5.7)).toBe(6)
    expect(clampGroupMax(3.2)).toBe(3)
  })
  it('passes valid values through', () => {
    expect(clampGroupMax(4)).toBe(4)
    expect(clampGroupMax(1)).toBe(1)
  })
})
