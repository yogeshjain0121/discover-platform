import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface OrganizerRecord {
  id: string; name: string; email: string;
  phone?: string; upi_id?: string; bank_account?: string;
  created_at: string;
}

export interface EventRecord {
  id: string; title: string; description: string;
  category: string; date: string; time: string; end_time?: string;
  venue: string; address: string; zone: string; city: string;
  organizer_id?: string; price: number; capacity: number;
  tickets_sold: number; image_url?: string;
  language: string; tags: string[]; status: string; created_at: string;
}

export interface UserRecord {
  id: string; name?: string; email?: string; phone?: string;
  city: string; zones: string[]; interests: string[];
  language: string; created_at: string;
}

export interface BookingRecord {
  id: string; user_id?: string; event_id: string;
  quantity: number; attendees: Array<{ name: string; email?: string }>;
  base_amount: number; fee_amount: number; total_amount: number;
  payment_method: string; payment_status: string;
  ticket_code: string; created_at: string;
}

interface Store {
  organizers: OrganizerRecord[];
  events: EventRecord[];
  users: UserRecord[];
  bookings: BookingRecord[];
}

// ── Persistence ───────────────────────────────────────────────────────────────

const DB_PATH = path.join(__dirname, '..', 'data.json');

function load(): Store {
  if (fs.existsSync(DB_PATH)) {
    try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); } catch {}
  }
  return { organizers: [], events: [], users: [], bookings: [] };
}

function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2));
}

let store = load();

// ── Helpers ───────────────────────────────────────────────────────────────────

function now() { return new Date().toISOString(); }

function withOrganizerName(e: EventRecord) {
  const org = store.organizers.find(o => o.id === e.organizer_id);
  return { ...e, organizer_name: org?.name, organizer_email: org?.email, available: e.capacity - e.tickets_sold };
}

function withEventInfo(b: BookingRecord) {
  const e = store.events.find(ev => ev.id === b.event_id);
  return {
    ...b,
    event_title: e?.title, event_date: e?.date, event_time: e?.time,
    event_venue: e?.venue, event_city: e?.city, event_zone: e?.zone,
    event_image: e?.image_url, event_address: e?.address,
  };
}

// ── Events ────────────────────────────────────────────────────────────────────

export function getEvents(filters: Record<string, string> = {}) {
  let evts = store.events.filter(e => e.status === 'active');
  if (filters.city)         evts = evts.filter(e => e.city === filters.city);
  if (filters.zone)         evts = evts.filter(e => e.zone === filters.zone);
  if (filters.category)     evts = evts.filter(e => e.category === filters.category);
  if (filters.date)         evts = evts.filter(e => e.date === filters.date);
  if (filters.organizer_id) evts = evts.filter(e => e.organizer_id === filters.organizer_id);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    evts = evts.filter(e =>
      e.title.toLowerCase().includes(q) ||
      e.description?.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q)
    );
  }
  evts.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  return evts.map(withOrganizerName);
}

export function getEventById(id: string) {
  const e = store.events.find(e => e.id === id);
  return e ? withOrganizerName(e) : null;
}

export function getCategories() {
  return [...new Set(store.events.filter(e => e.status === 'active').map(e => e.category))].sort();
}

export function getZones(city?: string) {
  let evts = store.events.filter(e => e.status === 'active');
  if (city) evts = evts.filter(e => e.city === city);
  return [...new Set(evts.map(e => e.zone))].sort();
}

export function createEvent(data: Partial<EventRecord>): EventRecord {
  const event: EventRecord = {
    id: uuidv4(), status: 'active', created_at: now(),
    tickets_sold: 0, tags: [], language: 'en',
    title: '', description: '', category: '', date: '', time: '',
    venue: '', address: '', zone: '', city: 'Bangalore', price: 0, capacity: 100,
    ...data,
  };
  store.events.push(event);
  save();
  return event;
}

export function updateEvent(id: string, data: Partial<EventRecord>) {
  const idx = store.events.findIndex(e => e.id === id);
  if (idx === -1) return null;
  store.events[idx] = { ...store.events[idx], ...data };
  save();
  return store.events[idx];
}

// ── Bookings ──────────────────────────────────────────────────────────────────

export function getBookingById(id: string) {
  const b = store.bookings.find(b => b.id === id);
  return b ? withEventInfo(b) : null;
}

export function getBookingsByUserId(userId: string) {
  return store.bookings
    .filter(b => b.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(withEventInfo);
}

export function createBooking(data: Omit<BookingRecord, 'created_at'>): BookingRecord {
  const booking: BookingRecord = { ...data, created_at: now() };
  store.bookings.push(booking);
  // update tickets_sold
  const evtIdx = store.events.findIndex(e => e.id === data.event_id);
  if (evtIdx !== -1) store.events[evtIdx].tickets_sold += data.quantity;
  save();
  return booking;
}

// ── Users ─────────────────────────────────────────────────────────────────────

export function getUserById(id: string) {
  return store.users.find(u => u.id === id) ?? null;
}

export function upsertUser(data: Partial<UserRecord> & { id?: string }): UserRecord {
  const id = data.id || uuidv4();
  const idx = store.users.findIndex(u => u.id === id);
  if (idx !== -1) {
    store.users[idx] = { ...store.users[idx], ...data, id };
    save();
    return store.users[idx];
  }
  const user: UserRecord = {
    id, name: undefined, email: undefined, phone: undefined,
    city: 'Bangalore', zones: [], interests: [], language: 'en',
    created_at: now(), ...data,
  };
  store.users.push(user);
  save();
  return user;
}

// ── Organizers ────────────────────────────────────────────────────────────────

export function getOrganizerById(id: string) {
  return store.organizers.find(o => o.id === id) ?? null;
}

export function createOrGetOrganizer(data: { name: string; email: string; phone?: string; upi_id?: string }) {
  const existing = store.organizers.find(o => o.email === data.email);
  if (existing) return existing;
  const org: OrganizerRecord = { id: uuidv4(), created_at: now(), ...data };
  store.organizers.push(org);
  save();
  return org;
}

export function getOrganizerDashboard(orgId: string) {
  const organizer = getOrganizerById(orgId);
  if (!organizer) return null;

  const events = store.events
    .filter(e => e.organizer_id === orgId)
    .sort((a, b) => b.date.localeCompare(a.date));

  const enriched = events.map(e => {
    const bookings = store.bookings.filter(b => b.event_id === e.id && b.payment_status === 'confirmed');
    const booked_count = bookings.reduce((s, b) => s + b.quantity, 0);
    const gross_revenue = bookings.reduce((s, b) => s + b.base_amount, 0);
    const total_fees = bookings.reduce((s, b) => s + b.fee_amount, 0);
    const net_revenue = gross_revenue - total_fees;
    return {
      ...e, available: e.capacity - e.tickets_sold,
      booked_count, gross_revenue, total_fees, net_revenue,
      booking_count: bookings.length,
      occupancy: e.capacity > 0 ? Math.round((booked_count / e.capacity) * 100) : 0,
    };
  });

  return {
    organizer,
    stats: {
      total_events: enriched.length,
      total_tickets_sold: enriched.reduce((s, e) => s + e.booked_count, 0),
      gross_revenue: enriched.reduce((s, e) => s + e.gross_revenue, 0),
      convenience_fees: enriched.reduce((s, e) => s + e.total_fees, 0),
      net_revenue: enriched.reduce((s, e) => s + e.net_revenue, 0),
    },
    events: enriched,
  };
}

// ── Seed ──────────────────────────────────────────────────────────────────────

export function initDB() {
  if (store.events.length > 0) {
    console.log(`✅ Loaded ${store.events.length} events from data.json`);
    return;
  }

  const organizers: OrganizerRecord[] = [
    { id: uuidv4(), name: 'Koramangala Live', email: 'koramlive@example.com', phone: '9876543210', upi_id: 'koramlive@upi', created_at: now() },
    { id: uuidv4(), name: 'Bangalore Food Co.', email: 'blrfood@example.com', phone: '9876543211', upi_id: 'blrfood@upi', created_at: now() },
    { id: uuidv4(), name: 'Rooftop Sessions', email: 'rooftop@example.com', phone: '9876543212', upi_id: 'rooftop@upi', created_at: now() },
    { id: uuidv4(), name: 'Chennai Nights', email: 'chennai@example.com', phone: '9876543213', upi_id: 'chennainights@upi', created_at: now() },
    { id: uuidv4(), name: 'Artspace India', email: 'artspace@example.com', phone: '9876543214', upi_id: 'artspace@upi', created_at: now() },
    { id: uuidv4(), name: 'Indie Comedy Co.', email: 'comedy@example.com', phone: '9876543215', upi_id: 'comedy@upi', created_at: now() },
  ];
  store.organizers = organizers;
  const [o1, o2, o3, o4, o5, o6] = organizers;

  const events: EventRecord[] = [
    { id: uuidv4(), title: 'Echoes of the City — Live Music Night', description: "An immersive evening of indie and folk music featuring 4 bands from Bangalore's underground scene. Craft beers, fairy lights, and great vibes await you at this intimate rooftop venue in the heart of Koramangala.", category: 'Music', date: '2026-04-18', time: '07:00 PM', end_time: '10:30 PM', venue: 'The Rooftop, 5th Block', address: '5th Block, Koramangala, Bangalore', zone: 'South Bangalore', city: 'Bangalore', organizer_id: o1.id, price: 799, capacity: 150, tickets_sold: 87, image_url: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80', language: 'en', tags: ['indie', 'live-music', 'rooftop'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Bangalore Food Festival 2026', description: "A weekend-long celebration of Bangalore's diverse food culture. Over 40 stalls featuring street food, regional cuisines, artisan desserts, and craft beverages. Live cooking demos, chef talks, and food photography workshops.", category: 'Food', date: '2026-04-19', time: '11:00 AM', end_time: '10:00 PM', venue: 'UB City Lawn', address: 'UB City, Vittal Mallya Rd, Central Bangalore', zone: 'Central Bangalore', city: 'Bangalore', organizer_id: o2.id, price: 499, capacity: 500, tickets_sold: 312, image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80', language: 'en', tags: ['food', 'festival', 'street-food'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Sunset Rooftop Sessions — Jazz & Blues', description: "Golden hour vibes with soulful jazz and blues. The legendary Arun Rao Quartet performs classics and originals while the sun sets over Indiranagar's tree-lined streets. Signature cocktails and charcuterie boards available.", category: 'Music', date: '2026-04-19', time: '05:30 PM', end_time: '09:00 PM', venue: 'Sky Bar, 100 Feet Road', address: '100 Feet Rd, Indiranagar, Bangalore', zone: 'South Bangalore', city: 'Bangalore', organizer_id: o3.id, price: 1199, capacity: 80, tickets_sold: 64, image_url: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=80', language: 'en', tags: ['jazz', 'blues', 'rooftop', 'sunset'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Hip Hop in the Park', description: "Bangalore's biggest outdoor hip-hop event returns to Cubbon Park. Featuring 8 DJs and live MCs, breakdancing battles, graffiti art live sessions, and food trucks.", category: 'Music', date: '2026-04-20', time: '03:00 PM', end_time: '09:00 PM', venue: 'Cubbon Park Amphitheatre', address: 'Cubbon Park, Central Bangalore', zone: 'Central Bangalore', city: 'Bangalore', organizer_id: o1.id, price: 599, capacity: 300, tickets_sold: 189, image_url: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=800&q=80', language: 'en', tags: ['hip-hop', 'dj', 'outdoor'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Indie Art Show — New Voices', description: 'A curated showcase of 25 emerging artists from across South India. Featuring paintings, digital art, sculpture, and mixed media installations. Meet the artists, participate in live art sessions, and take home an original piece.', category: 'Arts', date: '2026-04-25', time: '11:00 AM', end_time: '08:00 PM', venue: 'The Art House, Jayanagar', address: '4th Block, Jayanagar, Bangalore', zone: 'South Bangalore', city: 'Bangalore', organizer_id: o5.id, price: 299, capacity: 200, tickets_sold: 78, image_url: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80', language: 'en', tags: ['art', 'exhibition', 'emerging-artists'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Comedy Night — Stand Up Bangalore', description: 'A riotous evening with 5 of the hottest stand-up comedians. Expect sharp observations, city life satire, and one surprise headliner. Limited seating, guaranteed laughs.', category: 'Entertainment', date: '2026-04-25', time: '08:00 PM', end_time: '10:30 PM', venue: 'The Comedy Loft', address: 'HSR Layout, South Bangalore', zone: 'South Bangalore', city: 'Bangalore', organizer_id: o6.id, price: 899, capacity: 120, tickets_sold: 99, image_url: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800&q=80', language: 'en', tags: ['comedy', 'stand-up', 'laughter'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Morning Yoga Retreat — Cubbon Park', description: 'Start your Sunday with intention. A guided 90-minute yoga and meditation session in the serene surroundings of Cubbon Park. Open to all levels. Mats provided. Healthy breakfast bowls included.', category: 'Wellness', date: '2026-04-26', time: '06:30 AM', end_time: '09:00 AM', venue: 'Cubbon Park, East Gate Lawn', address: 'Cubbon Park, Central Bangalore', zone: 'Central Bangalore', city: 'Bangalore', organizer_id: o2.id, price: 249, capacity: 60, tickets_sold: 41, image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80', language: 'en', tags: ['yoga', 'wellness', 'morning', 'meditation'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Tech & Innovation Meetup — Bengaluru 2026', description: "Bangalore's premier networking event for founders, engineers, and investors. 3 keynote talks, lightning demos from 8 early-stage startups, open networking with 300+ attendees. Free entry.", category: 'Networking', date: '2026-04-26', time: '04:00 PM', end_time: '09:00 PM', venue: 'WeWork Galaxy', address: 'Residency Rd, Central Bangalore', zone: 'Central Bangalore', city: 'Bangalore', organizer_id: o1.id, price: 0, capacity: 300, tickets_sold: 245, image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', language: 'en', tags: ['tech', 'startup', 'networking', 'free'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Craft Beer & Food Pairing — Sarjapur', description: 'Explore 12 craft beers paired with gourmet small plates. Hosted by East Bangalore\'s top craft brewery. Learn from brewmasters, discover new flavours.', category: 'Food', date: '2026-05-02', time: '06:00 PM', end_time: '10:00 PM', venue: 'Toit Brewery, Sarjapur', address: 'Sarjapur Road, East Bangalore', zone: 'East Bangalore', city: 'Bangalore', organizer_id: o2.id, price: 999, capacity: 100, tickets_sold: 58, image_url: 'https://images.unsplash.com/photo-1436076863939-06870fe779c2?w=800&q=80', language: 'en', tags: ['craft-beer', 'food', 'pairing'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Photography Heritage Walk — Pete Area', description: "A guided 3-hour photography walk through Bangalore's oldest neighbourhoods — Chickpet, Avenue Road, and KR Market. Tips from a professional street photographer.", category: 'Arts', date: '2026-05-03', time: '07:00 AM', end_time: '10:00 AM', venue: 'KR Market, Pete Area', address: 'K.R. Market, North Bangalore', zone: 'North Bangalore', city: 'Bangalore', organizer_id: o5.id, price: 349, capacity: 25, tickets_sold: 18, image_url: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&q=80', language: 'en', tags: ['photography', 'heritage', 'walk'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Chennai Jazz Evening — Nungambakkam', description: "A sophisticated evening of jazz standards and original compositions at Chennai's most intimate jazz venue. The Madras Jazz Collective performs 2 sets.", category: 'Music', date: '2026-04-18', time: '07:30 PM', end_time: '10:00 PM', venue: 'The Jazz Room, Nungambakkam', address: 'Nungambakkam High Rd, Central Chennai', zone: 'Central Chennai', city: 'Chennai', organizer_id: o4.id, price: 699, capacity: 60, tickets_sold: 43, image_url: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=80', language: 'ta', tags: ['jazz', 'live-music', 'fine-dining'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'ECR Beach Sports Festival', description: 'A day of sun, sand, and sport. Beach volleyball, kabaddi, tug of war, and water sports on the East Coast Road beach. Open to all ages. BBQ and food stalls on the beach.', category: 'Sports', date: '2026-04-20', time: '08:00 AM', end_time: '06:00 PM', venue: 'ECR Beach, Uthandi', address: 'ECR, East Chennai', zone: 'East Chennai', city: 'Chennai', organizer_id: o4.id, price: 399, capacity: 400, tickets_sold: 267, image_url: 'https://images.unsplash.com/photo-1526676037888-7ad474b672fb?w=800&q=80', language: 'ta', tags: ['sports', 'beach', 'outdoor', 'family'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Bharatanatyam Showcase — T Nagar', description: 'An enchanting evening of classical Bharatanatyam performances by students of Kalakshetra and guest artists. A celebration of Tamil heritage and classical dance.', category: 'Arts', date: '2026-04-25', time: '06:00 PM', end_time: '09:30 PM', venue: 'Narada Gana Sabha', address: 'T.T.K. Road, Alwarpet, South Chennai', zone: 'South Chennai', city: 'Chennai', organizer_id: o5.id, price: 499, capacity: 300, tickets_sold: 214, image_url: 'https://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?w=800&q=80', language: 'ta', tags: ['bharatanatyam', 'classical', 'dance', 'heritage'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Mylapore Street Food Tour', description: 'A 2-hour guided walk through the bustling lanes of Mylapore. Taste 10+ street food items — from idiyappam to sundal to jigarthanda — with a local food historian.', category: 'Food', date: '2026-04-26', time: '09:00 AM', end_time: '11:30 AM', venue: 'Mylapore Temple Tank', address: 'Mylapore, Central Chennai', zone: 'Central Chennai', city: 'Chennai', organizer_id: o2.id, price: 349, capacity: 20, tickets_sold: 16, image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&q=80', language: 'ta', tags: ['street-food', 'food-tour', 'heritage', 'mylapore'], status: 'active', created_at: now() },
    { id: uuidv4(), title: 'Anna Nagar Comedy Night', description: 'Tamil stand-up at its finest. 4 comedians, 90 minutes of unstoppable laughter. Performances in Tamil and English. Topics range from Chennai traffic to filter coffee.', category: 'Entertainment', date: '2026-05-02', time: '07:30 PM', end_time: '09:30 PM', venue: 'Kalai Kaviri Hall', address: 'Anna Nagar, West Chennai', zone: 'West Chennai', city: 'Chennai', organizer_id: o6.id, price: 599, capacity: 200, tickets_sold: 134, image_url: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800&q=80', language: 'ta', tags: ['comedy', 'tamil', 'stand-up'], status: 'active', created_at: now() },
  ];
  store.events = events;
  save();
  console.log(`✅ Seeded ${events.length} events and ${organizers.length} organizers`);
}
