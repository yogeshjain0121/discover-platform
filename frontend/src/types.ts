export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  end_time?: string;
  venue: string;
  address: string;
  zone: string;
  city: string;
  organizer_id: string;
  organizer_name?: string;
  price: number;
  capacity: number;
  tickets_sold: number;
  available: number;
  image_url?: string;
  language: string;
  tags: string[];
  status: string;
  created_at: string;
}

export interface Booking {
  id: string;
  user_id?: string;
  event_id: string;
  quantity: number;
  attendees: Attendee[];
  base_amount: number;
  fee_amount: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  ticket_code: string;
  created_at: string;
  event_title?: string;
  event_date?: string;
  event_time?: string;
  event_venue?: string;
  event_city?: string;
  event_zone?: string;
  event_image?: string;
  event_address?: string;
}

export interface Attendee {
  name: string;
  email?: string;
}

export interface UserProfile {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  city: string;
  zones: string[];
  interests: string[];
  language: 'en' | 'hi' | 'ta';
}

export interface OrganizerDashboard {
  organizer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    upi_id?: string;
  };
  stats: {
    total_events: number;
    total_tickets_sold: number;
    gross_revenue: number;
    convenience_fees: number;
    net_revenue: number;
  };
  events: Array<Event & {
    booked_count: number;
    gross_revenue: number;
    net_revenue: number;
    booking_count: number;
    occupancy: number;
  }>;
}

export type Language = 'en' | 'hi' | 'ta';

export const CITIES = ['Bangalore', 'Chennai'];

export const ZONES: Record<string, string[]> = {
  Bangalore: ['North Bangalore', 'South Bangalore', 'East Bangalore', 'West Bangalore', 'Central Bangalore'],
  Chennai: ['North Chennai', 'South Chennai', 'East Chennai', 'West Chennai', 'Central Chennai'],
};

export const CATEGORIES = ['Music', 'Food', 'Arts', 'Sports', 'Entertainment', 'Wellness', 'Networking'];

export const CATEGORY_ICONS: Record<string, string> = {
  Music: '🎵',
  Food: '🍜',
  Arts: '🎨',
  Sports: '⚽',
  Entertainment: '🎭',
  Wellness: '🧘',
  Networking: '🤝',
};

export const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', icon: '📱' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
  { id: 'wallet', label: 'Wallet (Paytm / PhonePe)', icon: '👛' },
];
