import { env } from '$env/dynamic/public'

// env.PUBLIC_API_BASE is available on both client and server via SvelteKit's $env/dynamic/public
const browserBase = env.PUBLIC_API_BASE ?? ''

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  cookie?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {})
  }
  if (cookie) headers['Cookie'] = `session=${cookie}`

  const base = env.PUBLIC_API_BASE ?? ''

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    credentials: options.credentials ?? 'include'
  })

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${text}`)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : (undefined as T)
}

// ---- Types ----
export interface Skatepark {
  id: string; name: string; city: string; createdAt?: string
}

export interface Coach {
  id: string; userId: string; name: string; bio: string | null
  photoUrl: string | null; city: string; instagram: string | null
  specialties: string[]; isActive: boolean; createdAt: string
  privateRateNzd: number; groupRateNzd: number; groupMaxParticipants: number
  bookingWindowMinDays: number; bookingWindowMaxDays: number
  address?: string | null; latitude: number | null; longitude: number | null
  skateparks?: Skatepark[]
}

export interface GroupLesson {
  id: string; coachId: string; coachName?: string; title: string
  description: string | null; locationName: string; city: string
  startsAt: string; durationMinutes: number; maxParticipants: number
  priceNzd: number; status: string; confirmedCount?: number; createdAt: string
}

export interface SlotDay {
  date: string
  slots: { start: string; end: string }[]
  availableParks: Skatepark[]
}

export interface Booking {
  id: string; coachId: string; coachName?: string; groupLessonId: string | null
  skateparkId: string | null; skateparkName?: string | null
  bookingType: string; parentName: string; parentEmail: string
  childName: string; childAge: number | null; lessonDate: string | null
  startTime: string | null; endTime: string | null
  shopifyOrderId: string | null; shopifyOrderNumber: string | null
  status: string; notes: string | null; createdAt: string
}

export interface AvailabilitySlot {
  id: string; coachId: string; dayOfWeek: number; startTime: string; endTime: string
}

// ---- API client ----
export const api = {
  // Public
  getCoaches: (city?: string) =>
    apiFetch<Coach[]>(`/api/coaches${city ? `?city=${encodeURIComponent(city)}` : ''}`),

  getCoach: (id: string, cookie?: string) =>
    apiFetch<Coach & { groupLessons: GroupLesson[] }>(`/api/coaches/${id}`, {}, cookie),

  getSlots: (coachId: string, from: string, to: string, cookie?: string) =>
    apiFetch<SlotDay[]>(`/api/coaches/${coachId}/slots?from=${from}&to=${to}`, {}, cookie),

  getLessons: (city?: string, cookie?: string) =>
    apiFetch<GroupLesson[]>(`/api/lessons${city ? `?city=${encodeURIComponent(city)}` : ''}`, {}, cookie),

  createBooking: (data: {
    coachId: string; bookingType: 'private' | 'group'; parentName: string
    parentEmail: string; childName: string; childAge?: number
    lessonDate?: string; startTime?: string; groupLessonId?: string
    skateparkId?: string; notes?: string
  }) => apiFetch<{ booking_id: string; checkout_url: string }>('/api/bookings', {
    method: 'POST', body: JSON.stringify(data)
  }),

  // Auth
  login: (email: string, password: string) =>
    apiFetch<{ role: string }>('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password })
    }),

  logout: () => apiFetch<void>('/api/auth/logout', { method: 'POST' }),

  getMe: (cookie?: string) =>
    apiFetch<{ id: string; email: string; role: string }>('/api/auth/me', {}, cookie),

  // Coach
  getMyProfile: (cookie: string) => apiFetch<Coach>('/api/coach/me', {}, cookie),
  updateMyProfile: (data: Partial<Coach>, cookie: string) =>
    apiFetch<void>('/api/coach/me', { method: 'PUT', body: JSON.stringify(data) }, cookie),
  getMyBookings: (cookie: string, status?: string) =>
    apiFetch<Booking[]>(`/api/coach/bookings${status ? `?status=${status}` : ''}`, {}, cookie),
  getMyAvailability: (cookie: string) =>
    apiFetch<AvailabilitySlot[]>('/api/coach/availability', {}, cookie),
  setMyAvailability: (slots: Omit<AvailabilitySlot, 'id' | 'coachId'>[], cookie: string) =>
    apiFetch<void>('/api/coach/availability', {
      method: 'PUT', body: JSON.stringify({ slots })
    }, cookie),
  getMyLessons: (cookie: string) =>
    apiFetch<GroupLesson[]>('/api/coach/lessons', {}, cookie),
  createLesson: (data: Omit<GroupLesson, 'id' | 'coachId' | 'status' | 'createdAt' | 'confirmedCount' | 'coachName' | 'priceNzd'>, cookie: string) =>
    apiFetch<GroupLesson>('/api/coach/lessons', {
      method: 'POST', body: JSON.stringify(data)
    }, cookie),
  cancelLesson: (id: string, cookie: string) =>
    apiFetch<void>(`/api/coach/lessons/${id}`, { method: 'DELETE' }, cookie),

  // Admin
  adminGetCoaches: (cookie: string) =>
    apiFetch<Coach[]>('/api/admin/coaches', {}, cookie),
  adminCreateCoach: (data: Partial<Coach> & { email: string; password: string }, cookie: string) =>
    apiFetch<Coach>('/api/admin/coaches', {
      method: 'POST', body: JSON.stringify(data)
    }, cookie),
  adminUpdateCoach: (id: string, data: Partial<Coach>, cookie: string) =>
    apiFetch<void>(`/api/admin/coaches/${id}`, {
      method: 'PUT', body: JSON.stringify(data)
    }, cookie),
  adminGetBookings: (params: Record<string, string>, cookie: string) =>
    apiFetch<Booking[]>(`/api/admin/bookings?${new URLSearchParams(params)}`, {}, cookie),
  adminGetLessons: (cookie: string) =>
    apiFetch<GroupLesson[]>('/api/admin/lessons', {}, cookie),
  adminGetSkateparks: (cookie: string) =>
    apiFetch<Skatepark[]>('/api/admin/skateparks', {}, cookie),
  adminCreateSkatepark: (data: { name: string; city: string }, cookie: string) =>
    apiFetch<Skatepark>('/api/admin/skateparks', {
      method: 'POST', body: JSON.stringify(data)
    }, cookie),
  adminDeleteSkatepark: (id: string, cookie: string) =>
    apiFetch<void>(`/api/admin/skateparks/${id}`, { method: 'DELETE' }, cookie),
  getCoachSkateparks: (cookie: string) =>
    apiFetch<{ allParks: Skatepark[]; coachParkIds: string[]; exclusions: { dayOfWeek: number; skateparkId: string }[] }>('/api/coach/skateparks', {}, cookie),
  setCoachSkateparks: (parkIds: string[], cookie: string) =>
    apiFetch<void>('/api/coach/skateparks', {
      method: 'PUT', body: JSON.stringify({ parkIds })
    }, cookie),
  setCoachSkateparkExclusions: (exclusions: { dayOfWeek: number; skateparkId: string }[], cookie: string) =>
    apiFetch<void>('/api/coach/skatepark-exclusions', {
      method: 'PUT', body: JSON.stringify({ exclusions })
    }, cookie),
}
