import type { Event, Booking, UserProfile, OrganizerDashboard } from './types';

const BASE = '/api';

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Events
  getEvents: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return req<Event[]>(`/events${qs}`);
  },
  getEvent: (id: string) => req<Event>(`/events/${id}`),
  getCategories: () => req<string[]>('/events/categories'),
  getZones: (city: string) => req<string[]>(`/events/zones?city=${city}`),
  createEvent: (data: Partial<Event>) =>
    req<Event>('/events', { method: 'POST', body: JSON.stringify(data) }),

  // Bookings
  createBooking: (data: {
    event_id: string;
    user_id?: string;
    quantity: number;
    attendees: Array<{ name: string; email?: string }>;
    payment_method: string;
  }) => req<Booking>('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  getBooking: (id: string) => req<Booking>(`/bookings/${id}`),
  getUserBookings: (userId: string) => req<Booking[]>(`/bookings/user/${userId}`),

  // Users
  saveProfile: (profile: Partial<UserProfile>) =>
    req<UserProfile>('/users/profile', { method: 'POST', body: JSON.stringify(profile) }),
  getUser: (id: string) => req<UserProfile>(`/users/${id}`),

  // Organizers
  registerOrganizer: (data: { name: string; email: string; phone?: string; upi_id?: string }) =>
    req<{ id: string; name: string; email: string }>('/organizers', {
      method: 'POST', body: JSON.stringify(data),
    }),
  getOrganizerDashboard: (id: string) => req<OrganizerDashboard>(`/organizers/${id}/dashboard`),
};
