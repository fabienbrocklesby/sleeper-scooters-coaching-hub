export interface AvailabilityWindow {
  dayOfWeek: number
  startTime: string // 'HH:MM'
  endTime: string   // 'HH:MM'
}

export interface ConfirmedBooking {
  lessonDate: string // 'YYYY-MM-DD'
  startTime: string  // 'HH:MM:SS' (pg time format) or 'HH:MM'
}

export interface SlotDay {
  date: string
  slots: { start: string; end: string }[]
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function minutesToTime(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function computeAvailableSlots(
  availability: AvailabilityWindow[],
  confirmedBookings: ConfirmedBooking[],
  from: Date,
  to: Date
): SlotDay[] {
  const results: SlotDay[] = []
  const cursor = new Date(from)
  cursor.setHours(0, 0, 0, 0)

  const end = new Date(to)
  end.setHours(23, 59, 59, 999)

  while (cursor <= end) {
    const dayOfWeek = cursor.getDay()
    const year = cursor.getFullYear()
    const month = String(cursor.getMonth() + 1).padStart(2, '0')
    const day = String(cursor.getDate()).padStart(2, '0')
    const dateStr = `${year}-${month}-${day}`

    const windows = availability.filter(a => a.dayOfWeek === dayOfWeek)
    const slots: { start: string; end: string }[] = []

    for (const window of windows) {
      let pos = timeToMinutes(window.startTime)
      const windowEnd = timeToMinutes(window.endTime)

      while (pos + 60 <= windowEnd) {
        const start = minutesToTime(pos)
        const end_ = minutesToTime(pos + 60)

        const taken = confirmedBookings.some(
          b => b.lessonDate === dateStr && b.startTime.startsWith(start)
        )

        if (!taken) slots.push({ start, end: end_ })
        pos += 60
      }
    }

    if (slots.length > 0) results.push({ date: dateStr, slots })
    cursor.setDate(cursor.getDate() + 1)
  }

  return results
}
