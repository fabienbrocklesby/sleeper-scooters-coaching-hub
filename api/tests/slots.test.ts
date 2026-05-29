import { describe, it, expect } from 'vitest'
import { computeAvailableSlots } from '../src/lib/slots.js'

describe('computeAvailableSlots', () => {
  it('returns slots within an availability window', () => {
    const availability = [{ dayOfWeek: 1, startTime: '15:00', endTime: '17:00' }]
    const from = new Date('2026-06-01') // Monday
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, [], from, to)

    expect(result).toHaveLength(1)
    expect(result[0].date).toBe('2026-06-01')
    expect(result[0].slots).toEqual([
      { start: '15:00', end: '16:00' },
      { start: '16:00', end: '17:00' }
    ])
  })

  it('excludes confirmed bookings', () => {
    const availability = [{ dayOfWeek: 1, startTime: '15:00', endTime: '17:00' }]
    const bookings = [{ lessonDate: '2026-06-01', startTime: '15:00:00' }]
    const from = new Date('2026-06-01')
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, bookings, from, to)

    expect(result[0].slots).toEqual([{ start: '16:00', end: '17:00' }])
  })

  it('returns no results for days with no availability', () => {
    const availability = [{ dayOfWeek: 2, startTime: '10:00', endTime: '12:00' }]
    const from = new Date('2026-06-01') // Monday
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, [], from, to)
    expect(result).toHaveLength(0)
  })

  it('spans multiple days correctly', () => {
    const availability = [
      { dayOfWeek: 1, startTime: '09:00', endTime: '10:00' }, // Monday
      { dayOfWeek: 3, startTime: '14:00', endTime: '16:00' }  // Wednesday
    ]
    const from = new Date('2026-06-01') // Mon
    const to = new Date('2026-06-03')   // Wed

    const result = computeAvailableSlots(availability, [], from, to)
    expect(result).toHaveLength(2)
    expect(result[0].date).toBe('2026-06-01')
    expect(result[1].date).toBe('2026-06-03')
    expect(result[1].slots).toHaveLength(2)
  })

  it('omits dates with all slots taken', () => {
    const availability = [{ dayOfWeek: 1, startTime: '09:00', endTime: '10:00' }]
    const bookings = [{ lessonDate: '2026-06-01', startTime: '09:00:00' }]
    const from = new Date('2026-06-01')
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, bookings, from, to)
    expect(result).toHaveLength(0)
  })
})
