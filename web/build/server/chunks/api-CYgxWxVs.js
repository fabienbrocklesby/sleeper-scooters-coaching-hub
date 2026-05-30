import { a as public_env } from './shared-server-C3WdcJCQ.js';

public_env.PUBLIC_API_BASE ?? "";
async function apiFetch(path, options = {}, cookie) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers ?? {}
  };
  if (cookie) headers["Cookie"] = `session=${cookie}`;
  const base = public_env.PUBLIC_API_BASE ?? "";
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    credentials: options.credentials ?? "include"
  });
  if (!res.ok) {
    const text2 = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${text2}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : void 0;
}
const api = {
  // Public
  getCoaches: (city) => apiFetch(`/api/coaches${city ? `?city=${encodeURIComponent(city)}` : ""}`),
  getCoach: (id, cookie) => apiFetch(`/api/coaches/${id}`, {}, cookie),
  getSlots: (coachId, from, to, cookie) => apiFetch(`/api/coaches/${coachId}/slots?from=${from}&to=${to}`, {}, cookie),
  getLessons: (city, cookie) => apiFetch(`/api/lessons${city ? `?city=${encodeURIComponent(city)}` : ""}`, {}, cookie),
  createBooking: (data) => apiFetch("/api/bookings", {
    method: "POST",
    body: JSON.stringify(data)
  }),
  // Auth
  login: (email, password) => apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  }),
  logout: () => apiFetch("/api/auth/logout", { method: "POST" }),
  getMe: (cookie) => apiFetch("/api/auth/me", {}, cookie),
  // Coach
  getMyProfile: (cookie) => apiFetch("/api/coach/me", {}, cookie),
  updateMyProfile: (data, cookie) => apiFetch("/api/coach/me", { method: "PUT", body: JSON.stringify(data) }, cookie),
  getMyBookings: (cookie, status) => apiFetch(`/api/coach/bookings${status ? `?status=${status}` : ""}`, {}, cookie),
  getMyAvailability: (cookie) => apiFetch("/api/coach/availability", {}, cookie),
  setMyAvailability: (slots, cookie) => apiFetch("/api/coach/availability", {
    method: "PUT",
    body: JSON.stringify({ slots })
  }, cookie),
  getMyLessons: (cookie) => apiFetch("/api/coach/lessons", {}, cookie),
  createLesson: (data, cookie) => apiFetch("/api/coach/lessons", {
    method: "POST",
    body: JSON.stringify(data)
  }, cookie),
  cancelLesson: (id, cookie) => apiFetch(`/api/coach/lessons/${id}`, { method: "DELETE" }, cookie),
  // Admin
  adminGetCoaches: (cookie) => apiFetch("/api/admin/coaches", {}, cookie),
  adminCreateCoach: (data, cookie) => apiFetch("/api/admin/coaches", {
    method: "POST",
    body: JSON.stringify(data)
  }, cookie),
  adminUpdateCoach: (id, data, cookie) => apiFetch(`/api/admin/coaches/${id}`, {
    method: "PUT",
    body: JSON.stringify(data)
  }, cookie),
  adminGetBookings: (params, cookie) => apiFetch(`/api/admin/bookings?${new URLSearchParams(params)}`, {}, cookie),
  adminGetLessons: (cookie) => apiFetch("/api/admin/lessons", {}, cookie),
  getCoachSkateparks: (cookie) => apiFetch("/api/coach/skateparks", {}, cookie),
  createCoachSkatepark: (name, cookie) => apiFetch("/api/coach/skateparks", {
    method: "POST",
    body: JSON.stringify({ name })
  }, cookie),
  deleteCoachSkatepark: (id, cookie) => apiFetch(`/api/coach/skateparks/${id}`, { method: "DELETE" }, cookie),
  setCoachSkateparkExclusions: (exclusions, cookie) => apiFetch("/api/coach/skatepark-exclusions", {
    method: "PUT",
    body: JSON.stringify({ exclusions })
  }, cookie),
  // Friend groups — public
  createFriendGroupRequest: (data) => apiFetch("/api/friend-groups", {
    method: "POST",
    body: JSON.stringify(data)
  }),
  getFriendGroupRequest: (shareCode) => apiFetch(`/api/friend-groups/${shareCode}`),
  joinFriendGroup: (shareCode, data) => apiFetch(`/api/friend-groups/${shareCode}/signup`, {
    method: "POST",
    body: JSON.stringify(data)
  }),
  // Friend groups — coach
  getMyFriendGroupRequests: (cookie) => apiFetch("/api/coach/friend-group-requests", {}, cookie),
  approveFriendGroupRequest: (id, cookie) => apiFetch(`/api/coach/friend-group-requests/${id}/approve`, {
    method: "POST"
  }, cookie),
  rejectFriendGroupRequest: (id, cookie) => apiFetch(`/api/coach/friend-group-requests/${id}/reject`, {
    method: "POST"
  }, cookie)
};

export { api as a };
//# sourceMappingURL=api-CYgxWxVs.js.map
