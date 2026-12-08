import React, { createContext, useContext, useState, useEffect } from "react";
import { format, addDays, subDays } from "date-fns";
import * as platform from "../platform/store";

// Keeps ids unique when several bookings are created in the same millisecond (e.g. imports from the customer app)
let bookingSeq = 0;

// Types
export interface CourtItem {
  id: string | number;
  name: string;
  sport: string;
  type: string;
  capacity: number;
  priceOffPeak: number;
  pricePeak: number;
  status: "Active" | "Maintenance";
  description?: string;
}

export interface BookingItem {
  id: string | number;
  bookingId: string;
  locationId?: string;
  locationName?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  sport: string;
  courtName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "6:00 PM - 7:00 PM"
  duration: number;
  amount: number;
  advancePaid: number;
  remainingBalance: number;
  paymentStatus: "paid" | "partial" | "pending";
  paymentMethod: "UPI" | "Cash" | "Card" | "Online";
  status: "confirmed" | "pending" | "completed" | "cancelled";
  bookedVia: "public_link" | "staff_counter" | "phone_booking" | "customer_app";
  notes?: string;
  createdAt: string;
  /** Server stamp of the last owner edit this copy has seen (bookings that came from the player app or booking link). */
  syncedAt?: string;
}

export interface CustomerItem {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  totalBookings: number;
  totalSpent: number;
  lastVisit: string;
  memberSince: string;
  preferredSport: string;
  loyaltyPoints: number;
  status: "VIP" | "Premium" | "Regular";
  averageRating: number;
  notes?: string;
}

export interface ExpenseItem {
  id: string | number;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: string;
  vendor?: string;
  notes?: string;
  status: "Paid" | "Pending";
}

export interface StaffItem {
  id: string | number;
  name: string;
  phone: string;
  email: string;
  role: string;
  status: "Active" | "Inactive" | "On Leave";
  joinDate: string;
  salary: number;
  performance: number;
  department: string;
  avatar: string;
  workSchedule: string;
  emergencyContact: string;
}

export interface EventItem {
  id: string | number;
  title: string;
  date: string;
  time: string;
  venue: string;
  sport: string;
  participants: number;
  maxParticipants: number;
  entryFee: number;
  prizePool: number;
  status: "Open" | "Full" | "Completed" | "Upcoming";
  image: string;
  description?: string;
}

export interface NotificationItem {
  id: string | number;
  title: string;
  message: string;
  type: "booking" | "payment" | "maintenance" | "staff" | "achievement";
  timestamp: string;
  read: boolean;
  priority: "low" | "normal" | "high";
  actionUrl?: string;
}

export interface VenueLocation {
  id: string;
  name: string;
  slug: string;
  shortName: string;
  area: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  courts: CourtItem[];
  amenities: string[];
  openTime: string;
  closeTime: string;
  tokenAdvanceAmount: number;
  operationalHours?: Record<
    string,
    { open: string; close: string; isOpen: boolean }
  >;
  sportsPricing?: Record<string, { peak: number; offPeak: number }>;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  key: string;
  createdDate: string;
  lastUsed: string;
  status: "Active" | "Revoked";
}

export interface WebhookConfig {
  id: string;
  url: string;
  secret: string;
  events: string[];
  status: "Active" | "Paused";
  lastTriggered?: string;
}

export interface BusinessProfile {
  businessName: string;
  slug: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstNumber: string;
  panNumber: string;
  openTime: string;
  closeTime: string;
  tokenAdvanceAmount: number; // default ₹200 or 20%
  currency: string;
  amenities: string[];
  courts: CourtItem[];
}

interface TurfigoContextType {
  venue: BusinessProfile;
  updateVenue: (updates: Partial<BusinessProfile>) => void;
  locations: VenueLocation[];
  addLocation: (location: Omit<VenueLocation, "id">) => VenueLocation;
  activeLocationId: string;
  setActiveLocationId: (id: string) => void;
  activeVenue: VenueLocation;
  locationBookings: BookingItem[];
  locationCourts: CourtItem[];
  bookings: BookingItem[];
  addBooking: (
    booking: Omit<BookingItem, "id" | "bookingId" | "createdAt">,
  ) => BookingItem;
  updateBooking: (id: string | number, updates: Partial<BookingItem>) => void;
  /** Applies what the server says about a booking without sending it back. */
  syncBookingFromServer: (id: string | number, updates: Partial<BookingItem>) => void;
  cancelBooking: (id: string | number, reason?: string) => void;
  markBookingPaid: (
    id: string | number,
    method?: "UPI" | "Cash" | "Card",
  ) => void;
  checkSlotConflict: (
    courtName: string,
    date: string,
    timeSlot: string,
    excludeId?: string | number,
    locationId?: string,
  ) => boolean;
  customers: CustomerItem[];
  addCustomer: (
    customer: Omit<
      CustomerItem,
      | "id"
      | "totalBookings"
      | "totalSpent"
      | "loyaltyPoints"
      | "averageRating"
      | "memberSince"
    >,
  ) => CustomerItem;
  updateCustomer: (id: string | number, updates: Partial<CustomerItem>) => void;
  expenses: ExpenseItem[];
  addExpense: (expense: Omit<ExpenseItem, "id">) => ExpenseItem;
  deleteExpense: (id: string | number) => void;
  staff: StaffItem[];
  updateStaff: (id: string | number, updates: Partial<StaffItem>) => void;
  addStaff: (member: Omit<StaffItem, "id">) => StaffItem;
  events: EventItem[];
  addEvent: (event: Omit<EventItem, "id">) => EventItem;
  updateEvent: (id: string | number, updates: Partial<EventItem>) => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string | number) => void;
  apiKeys: ApiKeyItem[];
  webhooks: WebhookConfig[];
  generateApiKey: (name: string) => ApiKeyItem;
  revokeApiKey: (id: string) => void;
  saveWebhook: (config: Omit<WebhookConfig, "id">) => WebhookConfig;
  deleteWebhook: (id: string) => void;
  testWebhook: (id: string) => Promise<boolean>;
  getWhatsAppShareLink: (booking: BookingItem) => string;
  getWhatsAppReminderLink: (booking: BookingItem) => string;
  revenueLedger: Array<{
    id: string | number;
    date: string;
    time: string;
    customer: string;
    phone: string;
    sport: string;
    court: string;
    method: string;
    amount: number;
    status: string;
  }>;
  // Quick helpers
  todaysBookings: BookingItem[];
  upcomingBookings: BookingItem[];
  pendingPaymentBookings: BookingItem[];
  stats: {
    totalRevenue: number;
    todayRevenue: number;
    todayBookingsCount: number;
    pendingPaymentsCount: number;
    pendingPaymentsAmount: number;
    occupancyRate: number;
    activeCustomersCount: number;
  };
}

const TurfigoContext = createContext<TurfigoContextType | undefined>(undefined);

export const DEFAULT_LOCATIONS: VenueLocation[] = [
  {
    id: "loc-1",
    name: "Turfigo Arena Anna Nagar",
    slug: "turfigo-anna-nagar",
    shortName: "Anna Nagar",
    area: "Anna Nagar West Extension",
    city: "Chennai",
    address: "12, 4th Main Road, Anna Nagar West Extension, Chennai 600040",
    phone: "+91 98401 23456",
    email: "annanagar@turfigo.com",
    openTime: "06:00",
    closeTime: "23:00",
    tokenAdvanceAmount: 200,
    amenities: [
      "FIFA 2-Star Astro Turf",
      "High-Mast Floodlights (1000 Lux)",
      "Air-Conditioned Changing Rooms & Showers",
      "RO Purified Water Station",
      "Player Dugouts & Spectator Gallery",
      "Beverage Bar & Snacks Lounge",
      "Dedicated Car & Bike Parking",
      "Equipment Rental (Balls & Bibs)",
    ],
    courts: [
      {
        id: 1,
        name: "Court A",
        sport: "Football",
        type: "FIFA 5s Turf",
        capacity: 20,
        priceOffPeak: 900,
        pricePeak: 1400,
        status: "Active",
        description: "5-a-side AstroTurf with rubber in-fills",
      },
      {
        id: 2,
        name: "Court B",
        sport: "Football",
        type: "7s Championship Turf",
        capacity: 24,
        priceOffPeak: 1200,
        pricePeak: 1800,
        status: "Active",
        description: "7-a-side match field with tournament goals",
      },
      {
        id: 3,
        name: "Court C",
        sport: "Cricket",
        type: "Box Cricket Arena",
        capacity: 16,
        priceOffPeak: 800,
        pricePeak: 1200,
        status: "Active",
        description: "Enclosed net arena with fast bounce synthetic pitch",
      },
    ],
  },
  {
    id: "loc-2",
    name: "Turfigo Sports Hub ECR",
    slug: "turfigo-ecr",
    shortName: "ECR Beach Road",
    area: "Injambakkam, ECR",
    city: "Chennai",
    address: "45, East Coast Road, Injambakkam, Chennai 600115",
    phone: "+91 98409 88776",
    email: "ecr@turfigo.com",
    openTime: "05:30",
    closeTime: "23:30",
    tokenAdvanceAmount: 200,
    amenities: [
      "BWF Approved Cushion Flooring",
      "Multi-Sport LED Floodlights",
      "Sea Breeze Open-Air Cafeteria",
      "Shower & Locker Rooms",
      "EV Charging Stations",
      "Dedicated Car Parking",
    ],
    courts: [
      {
        id: 4,
        name: "Court D",
        sport: "Badminton",
        type: "BWF Standard Mat",
        capacity: 4,
        priceOffPeak: 450,
        pricePeak: 700,
        status: "Active",
        description: "Indoor shock-absorbent wooden cushioned mat",
      },
      {
        id: 5,
        name: "Court E",
        sport: "Basketball",
        type: "Multi-Sport Court",
        capacity: 10,
        priceOffPeak: 600,
        pricePeak: 950,
        status: "Active",
        description: "Acrylic outdoor court with glass backboards",
      },
    ],
  },
];

// Default Chennai Seed Profile
const DEFAULT_VENUE: BusinessProfile = {
  businessName: "Turfigo Chennai Arena",
  slug: "turfigo-chennai-arena",
  ownerName: "Rajesh Patel",
  email: "chennai@turfigo.com",
  phone: "+91 98401 23456",
  address: "12, 4th Main Road, Anna Nagar West Extension",
  city: "Chennai",
  state: "Tamil Nadu",
  pincode: "600040",
  gstNumber: "33AABCT1234F1Z9",
  panNumber: "AABCT1234F",
  openTime: "06:00",
  closeTime: "23:00",
  tokenAdvanceAmount: 200,
  currency: "₹",
  amenities: [
    "FIFA 2-Star Astro Turf",
    "High-Mast Floodlights (1000 Lux)",
    "Air-Conditioned Changing Rooms & Showers",
    "RO Purified Water Station",
    "Player Dugouts & Spectator Gallery",
    "Beverage Bar & Snacks Lounge",
    "Dedicated Car & Bike Parking",
    "Equipment Rental (Balls & Bibs)",
  ],
  courts: [
    {
      id: 1,
      name: "Court A",
      sport: "Football",
      type: "FIFA 5s Turf",
      capacity: 20,
      priceOffPeak: 900,
      pricePeak: 1400,
      status: "Active",
      description: "5-a-side AstroTurf with rubber in-fills",
    },
    {
      id: 2,
      name: "Court B",
      sport: "Football",
      type: "7s Championship Turf",
      capacity: 24,
      priceOffPeak: 1200,
      pricePeak: 1800,
      status: "Active",
      description: "7-a-side match field with tournament goals",
    },
    {
      id: 3,
      name: "Court C",
      sport: "Cricket",
      type: "Box Cricket Arena",
      capacity: 16,
      priceOffPeak: 800,
      pricePeak: 1200,
      status: "Active",
      description: "Enclosed net arena with fast bounce synthetic pitch",
    },
    {
      id: 4,
      name: "Court D",
      sport: "Badminton",
      type: "BWF Standard Mat",
      capacity: 4,
      priceOffPeak: 450,
      pricePeak: 700,
      status: "Active",
      description: "Indoor shock-absorbent wooden cushioned mat",
    },
    {
      id: 5,
      name: "Court E",
      sport: "Basketball",
      type: "Multi-Sport Court",
      capacity: 10,
      priceOffPeak: 600,
      pricePeak: 950,
      status: "Active",
      description: "Acrylic outdoor court with glass backboards",
    },
  ],
};

// Generate Dynamic Initial Bookings based on Current System Date
const generateInitialBookings = (): BookingItem[] => {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const tomorrowStr = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const day2Str = format(addDays(new Date(), 2), "yyyy-MM-dd");
  const day3Str = format(addDays(new Date(), 3), "yyyy-MM-dd");
  const yesterdayStr = format(subDays(new Date(), 1), "yyyy-MM-dd");

  return [
    // Today's Bookings
    {
      id: 1,
      bookingId: "TF-CHN-8921",
      customerName: "Karthik Narayanan",
      customerPhone: "+91 98402 11223",
      customerEmail: "karthik.n@gmail.com",
      sport: "Football",
      courtName: "Court A",
      date: todayStr,
      timeSlot: "6:00 AM - 7:00 AM",
      duration: 60,
      amount: 900,
      advancePaid: 900,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      notes: "Morning 5s friendly",
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      bookingId: "TF-CHN-8922",
      customerName: "Ashwin Kumar",
      customerPhone: "+91 98410 44556",
      customerEmail: "ashwin.cricket@gmail.com",
      sport: "Cricket",
      courtName: "Court C",
      date: todayStr,
      timeSlot: "7:00 AM - 8:00 AM",
      duration: 60,
      amount: 800,
      advancePaid: 200,
      remainingBalance: 600,
      paymentStatus: "partial",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      notes: "Token advance paid online; balance cash at venue",
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      bookingId: "TF-CHN-8923",
      customerName: "Arvind Swamy",
      customerPhone: "+91 98405 77889",
      customerEmail: "arvind.swamy@gmail.com",
      sport: "Badminton",
      courtName: "Court D",
      date: todayStr,
      timeSlot: "9:00 AM - 10:00 AM",
      duration: 60,
      amount: 450,
      advancePaid: 450,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "Card",
      status: "confirmed",
      bookedVia: "staff_counter",
      createdAt: new Date().toISOString(),
    },
    {
      id: 4,
      bookingId: "TF-CHN-8924",
      customerName: "Chennai Strikers FC",
      customerPhone: "+91 98407 88990",
      customerEmail: "strikers.fc@gmail.com",
      sport: "Football",
      courtName: "Court B",
      date: todayStr,
      timeSlot: "6:00 PM - 7:00 PM",
      duration: 60,
      amount: 1800,
      advancePaid: 300,
      remainingBalance: 1500,
      paymentStatus: "partial",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      notes: "Peak hour match. Balance due at arrival.",
      createdAt: new Date().toISOString(),
    },
    {
      id: 5,
      bookingId: "TF-CHN-8925",
      customerName: "Anna Nagar Hoopers",
      customerPhone: "+91 98409 11335",
      customerEmail: "hoopers@chennai.com",
      sport: "Basketball",
      courtName: "Court E",
      date: todayStr,
      timeSlot: "7:00 PM - 8:00 PM",
      duration: 60,
      amount: 950,
      advancePaid: 0,
      remainingBalance: 950,
      paymentStatus: "pending",
      paymentMethod: "Cash",
      status: "pending",
      bookedVia: "phone_booking",
      notes: "Walk-in collection pending",
      createdAt: new Date().toISOString(),
    },
    {
      id: 6,
      bookingId: "TF-CHN-8926",
      customerName: "Marina Box Warriors",
      customerPhone: "+91 98404 66778",
      customerEmail: "warriors@cricket.com",
      sport: "Cricket",
      courtName: "Court C",
      date: todayStr,
      timeSlot: "8:00 PM - 9:00 PM",
      duration: 60,
      amount: 1200,
      advancePaid: 1200,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      createdAt: new Date().toISOString(),
    },

    // Tomorrow & Upcoming Bookings (Ensures Upcoming Bookings view is always populated!)
    {
      id: 7,
      bookingId: "TF-CHN-8927",
      customerName: "Vignesh Sundaram",
      customerPhone: "+91 98403 99001",
      customerEmail: "vignesh.sundar@gmail.com",
      sport: "Football",
      courtName: "Court A",
      date: tomorrowStr,
      timeSlot: "6:00 AM - 7:00 AM",
      duration: 60,
      amount: 900,
      advancePaid: 900,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      notes: "Weekend regular morning slot",
      createdAt: new Date().toISOString(),
    },
    {
      id: 8,
      bookingId: "TF-CHN-8928",
      customerName: "Priya Venkatesh",
      customerPhone: "+91 98406 22334",
      customerEmail: "priya.v@gmail.com",
      sport: "Badminton",
      courtName: "Court D",
      date: tomorrowStr,
      timeSlot: "7:00 AM - 8:00 AM",
      duration: 60,
      amount: 450,
      advancePaid: 200,
      remainingBalance: 250,
      paymentStatus: "partial",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      createdAt: new Date().toISOString(),
    },
    {
      id: 9,
      bookingId: "TF-CHN-8929",
      customerName: "HCL Tech Corporate Team",
      customerPhone: "+91 98411 77665",
      customerEmail: "sports@hcl.com",
      sport: "Football",
      courtName: "Court B",
      date: tomorrowStr,
      timeSlot: "5:00 PM - 6:00 PM",
      duration: 60,
      amount: 1800,
      advancePaid: 1800,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "Card",
      status: "confirmed",
      bookedVia: "staff_counter",
      notes: "Corporate tournament practice",
      createdAt: new Date().toISOString(),
    },
    {
      id: 10,
      bookingId: "TF-CHN-8930",
      customerName: "Madras Smashers Club",
      customerPhone: "+91 98412 88991",
      customerEmail: "smashers@club.com",
      sport: "Cricket",
      courtName: "Court C",
      date: day2Str,
      timeSlot: "6:00 PM - 7:00 PM",
      duration: 60,
      amount: 1200,
      advancePaid: 200,
      remainingBalance: 1000,
      paymentStatus: "partial",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      notes: "Token advance confirmed",
      createdAt: new Date().toISOString(),
    },
    {
      id: 11,
      bookingId: "TF-CHN-8931",
      customerName: "Rajesh Ramachandran",
      customerPhone: "+91 98401 55667",
      customerEmail: "rajesh.r@gmail.com",
      sport: "Football",
      courtName: "Court A",
      date: day3Str,
      timeSlot: "7:00 PM - 8:00 PM",
      duration: 60,
      amount: 1400,
      advancePaid: 1400,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "UPI",
      status: "confirmed",
      bookedVia: "public_link",
      createdAt: new Date().toISOString(),
    },

    // Yesterday for realistic trend metrics
    {
      id: 12,
      bookingId: "TF-CHN-8919",
      customerName: "Divya Krishnan",
      customerPhone: "+91 98408 66778",
      customerEmail: "divya.k@gmail.com",
      sport: "Badminton",
      courtName: "Court D",
      date: yesterdayStr,
      timeSlot: "6:00 PM - 7:00 PM",
      duration: 60,
      amount: 700,
      advancePaid: 700,
      remainingBalance: 0,
      paymentStatus: "paid",
      paymentMethod: "UPI",
      status: "completed",
      bookedVia: "public_link",
      createdAt: new Date().toISOString(),
    },
  ];
};

// Initial Customers
const DEFAULT_CUSTOMERS: CustomerItem[] = [
  {
    id: 1,
    name: "Karthik Narayanan",
    email: "karthik.n@gmail.com",
    phone: "+91 98402 11223",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=face",
    totalBookings: 32,
    totalSpent: 38400,
    lastVisit: format(new Date(), "yyyy-MM-dd"),
    memberSince: "2024-10-12",
    preferredSport: "Football",
    loyaltyPoints: 640,
    status: "VIP",
    averageRating: 4.9,
    notes: "Prefers Court A morning slots with extra bibs",
  },
  {
    id: 2,
    name: "Ashwin Kumar",
    email: "ashwin.cricket@gmail.com",
    phone: "+91 98410 44556",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=face",
    totalBookings: 24,
    totalSpent: 26400,
    lastVisit: format(new Date(), "yyyy-MM-dd"),
    memberSince: "2025-01-05",
    preferredSport: "Cricket",
    loyaltyPoints: 480,
    status: "Premium",
    averageRating: 4.8,
    notes: "Regular Box Cricket tournament captain",
  },
  {
    id: 3,
    name: "Vignesh Sundaram",
    email: "vignesh.sundar@gmail.com",
    phone: "+91 98403 99001",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=face",
    totalBookings: 41,
    totalSpent: 52000,
    lastVisit: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    memberSince: "2024-08-15",
    preferredSport: "Football",
    loyaltyPoints: 820,
    status: "VIP",
    averageRating: 5.0,
    notes: "Prompt UPI payer. Books weekend 5s",
  },
  {
    id: 4,
    name: "Priya Venkatesh",
    email: "priya.v@gmail.com",
    phone: "+91 98406 22334",
    avatar:
      "https://images.unsplash.com/photo-1494790108755-2616c64ba692?w=120&h=120&fit=crop&crop=face",
    totalBookings: 18,
    totalSpent: 12600,
    lastVisit: format(subDays(new Date(), 2), "yyyy-MM-dd"),
    memberSince: "2025-02-10",
    preferredSport: "Badminton",
    loyaltyPoints: 360,
    status: "Regular",
    averageRating: 4.7,
  },
  {
    id: 5,
    name: "Arvind Swamy",
    email: "arvind.swamy@gmail.com",
    phone: "+91 98405 77889",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&crop=face",
    totalBookings: 14,
    totalSpent: 9800,
    lastVisit: format(new Date(), "yyyy-MM-dd"),
    memberSince: "2025-03-01",
    preferredSport: "Badminton",
    loyaltyPoints: 280,
    status: "Regular",
    averageRating: 4.6,
  },
  {
    id: 6,
    name: "Rajesh Ramachandran",
    email: "rajesh.r@gmail.com",
    phone: "+91 98401 55667",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop&crop=face",
    totalBookings: 19,
    totalSpent: 24500,
    lastVisit: format(subDays(new Date(), 3), "yyyy-MM-dd"),
    memberSince: "2024-11-20",
    preferredSport: "Football",
    loyaltyPoints: 390,
    status: "Premium",
    averageRating: 4.8,
  },
];

// Default Expenses
const DEFAULT_EXPENSES: ExpenseItem[] = [
  {
    id: 1,
    title: "TANGEDCO High-Mast Lighting Electricity Bill",
    category: "Electricity",
    amount: 28400,
    date: format(new Date(), "yyyy-MM-dd"),
    paymentMethod: "Net Banking",
    vendor: "TNEB Anna Nagar",
    status: "Paid",
  },
  {
    id: 2,
    title: "Silica Sand & EPDM Rubber Infill Top-Up",
    category: "Maintenance",
    amount: 14200,
    date: format(subDays(new Date(), 2), "yyyy-MM-dd"),
    paymentMethod: "UPI",
    vendor: "AstroTurf Care India",
    status: "Paid",
  },
  {
    id: 3,
    title: "Staff Bi-Weekly Honorarium & Payroll",
    category: "Staff Salary",
    amount: 45000,
    date: format(subDays(new Date(), 5), "yyyy-MM-dd"),
    paymentMethod: "Bank Transfer",
    vendor: "Turfigo Operations",
    status: "Paid",
  },
  {
    id: 4,
    title: "Commercial Generator Diesel Fuel (70 Liters)",
    category: "Generator / Utilities",
    amount: 6850,
    date: format(subDays(new Date(), 6), "yyyy-MM-dd"),
    paymentMethod: "Cash",
    vendor: "Indian Oil Petrol Bunk",
    status: "Paid",
  },
  {
    id: 5,
    title: "RO Water Plant Filter Cartridge Replacement",
    category: "Utilities",
    amount: 3500,
    date: format(subDays(new Date(), 8), "yyyy-MM-dd"),
    paymentMethod: "UPI",
    vendor: "Aquafresh Chennai",
    status: "Paid",
  },
  {
    id: 6,
    title: "Sports Drink & Energy Bar Refreshment Restock",
    category: "Cafeteria Inventory",
    amount: 8900,
    date: format(subDays(new Date(), 10), "yyyy-MM-dd"),
    paymentMethod: "UPI",
    vendor: "Metro Cash & Carry",
    status: "Paid",
  },
];

// Default Staff
const DEFAULT_STAFF: StaffItem[] = [
  {
    id: 1,
    name: "Rajesh Kumar",
    phone: "+91 98401 98765",
    email: "rajesh.ops@turfigo.com",
    role: "Operations Manager",
    status: "Active",
    joinDate: "2024-05-15",
    salary: 45000,
    performance: 96,
    department: "Management",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    workSchedule: "9:00 AM - 6:00 PM",
    emergencyContact: "+91 98401 98760",
  },
  {
    id: 2,
    name: "Murugan S",
    phone: "+91 98403 45678",
    email: "murugan.turf@turfigo.com",
    role: "Head Groundsman",
    status: "Active",
    joinDate: "2024-06-01",
    salary: 28000,
    performance: 94,
    department: "Field Operations",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
    workSchedule: "6:00 AM - 2:00 PM",
    emergencyContact: "+91 98403 45670",
  },
  {
    id: 3,
    name: "Priya V",
    phone: "+91 98405 12349",
    email: "priya.frontdesk@turfigo.com",
    role: "Cashier & Front-Desk",
    status: "Active",
    joinDate: "2024-08-10",
    salary: 24000,
    performance: 92,
    department: "Front Office",
    avatar:
      "https://images.unsplash.com/photo-1494790108755-2616c64ba692?w=150&h=150&fit=crop&crop=face",
    workSchedule: "2:00 PM - 10:00 PM",
    emergencyContact: "+91 98405 12340",
  },
  {
    id: 4,
    name: "Vignesh R",
    phone: "+91 98408 88776",
    email: "vignesh.field@turfigo.com",
    role: "Assistant Groundsman",
    status: "Active",
    joinDate: "2024-11-01",
    salary: 20000,
    performance: 89,
    department: "Field Operations",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    workSchedule: "2:00 PM - 10:00 PM",
    emergencyContact: "+91 98408 88770",
  },
];

// Default Events
const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 1,
    title: "Chennai Super Fives Football League",
    date: format(addDays(new Date(), 4), "MMM dd, yyyy"),
    time: "6:00 PM",
    venue: "Turfigo Chennai Arena - Court A",
    sport: "Football",
    participants: 28,
    maxParticipants: 32,
    entryFee: 1500,
    prizePool: 35000,
    status: "Open",
    image:
      "https://images.unsplash.com/photo-1550881111-7cfde14b8573?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600",
    description:
      "5-a-side floodlight knockout tournament with certified referees and trophies.",
  },
  {
    id: 2,
    title: "Madras Box Cricket Corporate Cup",
    date: format(addDays(new Date(), 7), "MMM dd, yyyy"),
    time: "7:00 PM",
    venue: "Turfigo Chennai Arena - Court C",
    sport: "Cricket",
    participants: 14,
    maxParticipants: 16,
    entryFee: 1200,
    prizePool: 20000,
    status: "Open",
    image:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600",
    description:
      "6-a-side tennis ball box cricket showdown with live scoreboard.",
  },
  {
    id: 3,
    title: "Anna Nagar Badminton Open Singles",
    date: format(addDays(new Date(), 10), "MMM dd, yyyy"),
    time: "8:00 AM",
    venue: "Turfigo Chennai Arena - Court D",
    sport: "Badminton",
    participants: 22,
    maxParticipants: 24,
    entryFee: 500,
    prizePool: 10000,
    status: "Open",
    image:
      "https://images.unsplash.com/photo-1626225015999-2e53f6aaa008?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600",
    description:
      "BWF-mat competitive tournament with Yonex shuttlecocks provided.",
  },
];

// Default Notifications
const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: "Token Advance Confirmed",
    message:
      "Ashwin Kumar paid ₹200 Token Advance for Court C (7:00 AM). Balance ₹600 due at venue.",
    type: "payment",
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    read: false,
    priority: "normal",
    actionUrl: "bookings",
  },
  {
    id: 2,
    title: "Online Booking Received",
    message:
      "Karthik Narayanan booked Court A for 6:00 AM via public player link.",
    type: "booking",
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    read: false,
    priority: "normal",
    actionUrl: "bookings",
  },
  {
    id: 3,
    title: "Pending Balance Alert",
    message:
      "Chennai Strikers FC has ₹1,500 pending collection upon arrival for Court B.",
    type: "payment",
    timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
    read: false,
    priority: "high",
    actionUrl: "bookings",
  },
];

// Safe localStorage parser that guarantees arrays with non-empty defaults
function safeParseArray<T>(key: string, fallback: T[]): T[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) return fallback;
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (e) {
    console.warn(
      `[TurfigoStore] safeParseArray error for key "${key}", using fallback:`,
      e,
    );
    return fallback;
  }
}

function safeParseObject<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined" || !window.localStorage) return fallback;
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : fallback;
  } catch (e) {
    console.warn(
      `[TurfigoStore] safeParseObject error for key "${key}", using fallback:`,
      e,
    );
    return fallback;
  }
}

export const hourOf = (t: string | undefined, fallback: number) => {
  const h = parseInt((t || "").split(":")[0], 10);
  return Number.isNaN(h) ? fallback : h;
};

export const toPlatformCourt = (c: CourtItem) => ({
  id: String(c.id),
  name: c.name,
  sport: c.sport,
  type: c.type,
  capacity: c.capacity,
  priceOffPeak: c.priceOffPeak,
  pricePeak: c.pricePeak,
});

export const TurfigoProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Load locations - guaranteed to be non-empty array
  const [locations, setLocations] = useState<VenueLocation[]>(() => {
    return safeParseArray("turfigo_locations", DEFAULT_LOCATIONS);
  });

  // Active location: always scoped to a specific individual ground (defaults to first ground: loc-1)
  const [activeLocationId, setActiveLocationId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("turfigo_active_location");
      if (saved && saved !== "all") {
        const validLocations = safeParseArray(
          "turfigo_locations",
          DEFAULT_LOCATIONS,
        );
        if (validLocations.some((l) => l.id === saved)) return saved;
      }
      localStorage.setItem("turfigo_active_location", "loc-1");
      return "loc-1";
    } catch {
      return "loc-1";
    }
  });

  // Scale Plan API Keys and Webhooks
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(() => {
    return safeParseArray("turfigo_api_keys", [
      {
        id: "key-1",
        name: "Production Backend Webhook Key",
        key: "tf_live_99a81c03bf4e9281e7d",
        createdDate: "2025-01-10",
        lastUsed: "Just now",
        status: "Active",
      },
      {
        id: "key-2",
        name: "Mobile App Client Key",
        key: "tf_live_44b72e19ca3d8819f01",
        createdDate: "2025-02-14",
        lastUsed: "2 hours ago",
        status: "Active",
      },
    ]);
  });

  const [webhooks, setWebhooks] = useState<WebhookConfig[]>(() => {
    return safeParseArray("turfigo_webhooks", [
      {
        id: "wh-1",
        url: "https://api.yourturf.com/webhooks/turfigo-events",
        secret: "whsec_892b11a9f029c3",
        events: ["booking.created", "payment.received", "booking.cancelled"],
        status: "Active",
        lastTriggered: "10 mins ago",
      },
    ]);
  });

  // Load initial from localStorage or defaults
  const [venue, setVenue] = useState<BusinessProfile>(() => {
    return safeParseObject("turfigo_venue_profile", DEFAULT_VENUE);
  });

  const [bookings, setBookings] = useState<BookingItem[]>(() => {
    const saved = safeParseArray<BookingItem>("turfigo_bookings", []);
    if (saved && saved.length > 0) return saved;
    // Tag initial bookings with location
    return generateInitialBookings().map((b) => {
      const cName = b.courtName || (b as any).court || "Court A";
      const isECR = cName.includes("Court D") || cName.includes("Court E");
      return {
        ...b,
        courtName: cName,
        locationId: isECR ? "loc-2" : "loc-1",
        locationName: isECR
          ? "Turfigo Sports Hub ECR"
          : "Turfigo Arena Anna Nagar",
      };
    });
  });

  const [customers, setCustomers] = useState<CustomerItem[]>(() => {
    return safeParseArray("turfigo_customers", DEFAULT_CUSTOMERS);
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    return safeParseArray("turfigo_expenses", DEFAULT_EXPENSES);
  });

  const [staff, setStaff] = useState<StaffItem[]>(() => {
    return safeParseArray("turfigo_staff", DEFAULT_STAFF);
  });

  const [events, setEvents] = useState<EventItem[]>(() => {
    return safeParseArray("turfigo_events", DEFAULT_EVENTS);
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    return safeParseArray("turfigo_notifications", DEFAULT_NOTIFICATIONS);
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("turfigo_locations", JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem("turfigo_active_location", activeLocationId);
  }, [activeLocationId]);

  useEffect(() => {
    localStorage.setItem("turfigo_api_keys", JSON.stringify(apiKeys));
  }, [apiKeys]);

  useEffect(() => {
    localStorage.setItem("turfigo_webhooks", JSON.stringify(webhooks));
  }, [webhooks]);

  useEffect(() => {
    localStorage.setItem("turfigo_venue_profile", JSON.stringify(venue));
  }, [venue]);

  useEffect(() => {
    localStorage.setItem("turfigo_bookings", JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem("turfigo_customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("turfigo_expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("turfigo_staff", JSON.stringify(staff));
  }, [staff]);

  useEffect(() => {
    localStorage.setItem("turfigo_events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(
      "turfigo_notifications",
      JSON.stringify(notifications),
    );
  }, [notifications]);

  // Active Venue resolution (always a specific separate ground)
  const safeLocations =
    Array.isArray(locations) && locations.length > 0
      ? locations
      : DEFAULT_LOCATIONS;
  const activeLocation = safeLocations.find((l) => l.id === activeLocationId);
  const activeVenue: VenueLocation =
    activeLocation || safeLocations[0] || DEFAULT_LOCATIONS[0];

  // Location-scoped courts (only courts belonging to this ground)
  const locationCourts: CourtItem[] =
    activeLocation &&
    Array.isArray(activeLocation.courts) &&
    activeLocation.courts.length > 0
      ? activeLocation.courts
      : safeLocations[0]?.courts || DEFAULT_LOCATIONS[0].courts;

  // Location-scoped bookings (only bookings belonging to this ground)
  const safeBookings = Array.isArray(bookings) ? bookings : [];
  const locationBookings: BookingItem[] = safeBookings.filter((b) => {
    if (!b) return false;
    if (b.locationId) return b.locationId === activeLocationId;
    const cName = b.courtName || (b as any).court || "";
    const isECR = cName.includes("Court D") || cName.includes("Court E");
    return activeLocationId === "loc-2" ? isECR : !isECR;
  });

  // Conflict detection
  const checkSlotConflict = (
    courtName: string,
    date: string,
    timeSlot: string,
    excludeId?: string | number,
    locationId?: string,
  ): boolean => {
    return bookings.some(
      (b) =>
        b.status !== "cancelled" &&
        b.courtName.toLowerCase() === courtName.toLowerCase() &&
        b.date === date &&
        b.timeSlot === timeSlot &&
        (excludeId === undefined || String(b.id) !== String(excludeId)) &&
        (locationId === undefined ||
          !b.locationId ||
          b.locationId === locationId),
    );
  };

  // Booking Actions
  const addBooking = (
    bookingData: Omit<BookingItem, "id" | "bookingId" | "createdAt">,
  ): BookingItem => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newBookingId = `TF-CHN-${randomSuffix}`;
    const courtLoc = locations.find((l) =>
      (l.courts || []).some(
        (c) => c.name.toLowerCase() === bookingData.courtName.toLowerCase(),
      ),
    );
    const locId =
      bookingData.locationId ||
      courtLoc?.id ||
      (activeLocationId && activeLocationId !== "all"
        ? activeLocationId
        : "loc-1");
    const matchedLoc = locations.find((l) => l.id === locId);
    const locName =
      bookingData.locationName ||
      matchedLoc?.name ||
      "Turfigo Arena Anna Nagar";

    const newBooking: BookingItem = {
      ...bookingData,
      locationId: locId,
      locationName: locName,
      id: Date.now() * 1000 + (bookingSeq++ % 1000),
      bookingId: newBookingId,
      createdAt: new Date().toISOString(),
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Update customer CRM record or create new one
    setCustomers((prev) => {
      const existing = prev.find(
        (c) =>
          c.phone.replace(/\s+/g, "") ===
          bookingData.customerPhone.replace(/\s+/g, ""),
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                totalBookings: c.totalBookings + 1,
                totalSpent: c.totalSpent + bookingData.amount,
                lastVisit: bookingData.date,
                loyaltyPoints:
                  c.loyaltyPoints + Math.floor(bookingData.amount / 10),
              }
            : c,
        );
      } else {
        const newCustomer: CustomerItem = {
          id: Date.now(),
          name: bookingData.customerName,
          phone: bookingData.customerPhone,
          email:
            bookingData.customerEmail ||
            `${bookingData.customerName.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
          totalBookings: 1,
          totalSpent: bookingData.amount,
          lastVisit: bookingData.date,
          memberSince: format(new Date(), "yyyy-MM-dd"),
          preferredSport: bookingData.sport,
          loyaltyPoints: Math.floor(bookingData.amount / 10),
          status: "Regular",
          averageRating: 5.0,
        };
        return [newCustomer, ...prev];
      }
    });

    // Push notification
    const newNotification: NotificationItem = {
      id: Date.now(),
      title: "New Booking Created",
      message: `${bookingData.customerName} reserved ${bookingData.courtName} at ${locName} (${bookingData.timeSlot}) for ₹${bookingData.amount}. Advance: ₹${bookingData.advancePaid}.`,
      type: "booking",
      timestamp: new Date().toISOString(),
      read: false,
      priority: bookingData.remainingBalance > 0 ? "high" : "normal",
      actionUrl: "bookings",
    };
    setNotifications((prev) => [newNotification, ...prev]);

    return newBooking;
  };

  const updateBooking = (
    id: string | number,
    updates: Partial<BookingItem>,
  ) => {
    setBookings((prev) =>
      prev.map((b) => (String(b.id) === String(id) ? { ...b, ...updates } : b)),
    );
    const cur = bookings.find((b) => String(b.id) === String(id));
    if (cur) pushOwnerEdit({ ...cur, ...updates });
  };

  const syncBookingFromServer = (id: string | number, updates: Partial<BookingItem>) => {
    setBookings((prev) => prev.map((b) => (String(b.id) === String(id) ? { ...b, ...updates } : b)));
  };

  // Bookings from the player app or the booking link exist on the server; edits go there so every device sees them
  const pushOwnerEdit = (b: BookingItem) => {
    const code = /\((TF-[A-Z0-9]+)\)/.exec(b.notes || "")?.[1];
    if (!code) return;
    void platform
      .ownerEditBooking(code, { name: b.customerName, phone: b.customerPhone, balance: b.remainingBalance, method: b.paymentMethod })
      .then((at) => { if (at) syncBookingFromServer(b.id, { syncedAt: at }); });
  };

  const cancelBooking = (id: string | number, reason?: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        String(b.id) === String(id)
          ? {
              ...b,
              status: "cancelled",
              notes: reason
                ? `${b.notes || ""} [Cancelled: ${reason}]`
                : b.notes,
            }
          : b,
      ),
    );

    const found = bookings.find((b) => String(b.id) === String(id));
    if (found) {
      setNotifications((prev) => [
        {
          id: Date.now(),
          title: "Booking Cancelled",
          message: `Booking #${found.bookingId} for ${found.customerName} on ${found.courtName} has been cancelled.`,
          type: "booking",
          timestamp: new Date().toISOString(),
          read: false,
          priority: "normal",
        },
        ...prev,
      ]);
    }
  };

  const markBookingPaid = (
    id: string | number,
    method: "UPI" | "Cash" | "Card" = "Cash",
  ) => {
    const cur = bookings.find((b) => String(b.id) === String(id));
    if (cur) pushOwnerEdit({ ...cur, advancePaid: cur.amount, remainingBalance: 0, paymentStatus: "paid", paymentMethod: method, status: "confirmed" });
    setBookings((prev) =>
      prev.map((b) => {
        if (String(b.id) === String(id)) {
          return {
            ...b,
            advancePaid: b.amount,
            remainingBalance: 0,
            paymentStatus: "paid",
            paymentMethod: method,
            status: "confirmed",
          };
        }
        return b;
      }),
    );
  };

  // Customer Actions
  const addCustomer = (
    customerData: Omit<
      CustomerItem,
      | "id"
      | "totalBookings"
      | "totalSpent"
      | "loyaltyPoints"
      | "averageRating"
      | "memberSince"
    >,
  ) => {
    const newCustomer: CustomerItem = {
      ...customerData,
      id: Date.now(),
      totalBookings: 0,
      totalSpent: 0,
      loyaltyPoints: 0,
      averageRating: 5.0,
      memberSince: format(new Date(), "yyyy-MM-dd"),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const updateCustomer = (
    id: string | number,
    updates: Partial<CustomerItem>,
  ) => {
    setCustomers((prev) =>
      prev.map((c) => (String(c.id) === String(id) ? { ...c, ...updates } : c)),
    );
  };

  // Expense Actions
  const addExpense = (expenseData: Omit<ExpenseItem, "id">) => {
    const newExpense: ExpenseItem = {
      ...expenseData,
      id: Date.now(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  };

  const deleteExpense = (id: string | number) => {
    setExpenses((prev) => prev.filter((e) => String(e.id) !== String(id)));
  };

  // Staff Actions
  const addStaff = (member: Omit<StaffItem, "id">) => {
    const newStaff: StaffItem = {
      ...member,
      id: Date.now(),
    };
    setStaff((prev) => [...prev, newStaff]);
    return newStaff;
  };

  const updateStaff = (id: string | number, updates: Partial<StaffItem>) => {
    setStaff((prev) =>
      prev.map((s) => (String(s.id) === String(id) ? { ...s, ...updates } : s)),
    );
  };

  // Event Actions
  const addEvent = (eventData: Omit<EventItem, "id">) => {
    const newEvent: EventItem = {
      ...eventData,
      id: Date.now(),
    };
    setEvents((prev) => [newEvent, ...prev]);
    return newEvent;
  };

  const updateEvent = (id: string | number, updates: Partial<EventItem>) => {
    setEvents((prev) =>
      prev.map((e) => (String(e.id) === String(id) ? { ...e, ...updates } : e)),
    );
  };

  // Notifications
  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: string | number) => {
    setNotifications((prev) =>
      prev.map((n) => (String(n.id) === String(id) ? { ...n, read: true } : n)),
    );
  };

  const updateVenue = (updates: Partial<BusinessProfile>) => {
    setVenue((prev) => ({ ...prev, ...updates }));
  };

  // WhatsApp Link Utilities
  const getWhatsAppShareLink = (booking: BookingItem): string => {
    const text =
      `*Turfigo Booking Confirmation* ⚽🏏🏸\n\n` +
      `Booking ID: *#${booking.bookingId}*\n` +
      `Name: ${booking.customerName}\n` +
      `Venue: ${booking.locationName || "Turfigo Arena"}\n` +
      `Court: ${booking.courtName} (${booking.sport})\n` +
      `Date: ${booking.date}\n` +
      `Time Slot: ${booking.timeSlot}\n\n` +
      `Total Slot Fee: ₹${booking.amount}\n` +
      `Advance Paid: ₹${booking.advancePaid}\n` +
      `Remaining Balance: *₹${booking.remainingBalance}* (Pay at Turf - Cash / UPI)\n\n` +
      `📍 Turfigo Sports Arena, Chennai. See you on the pitch!`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  };

  const getWhatsAppReminderLink = (booking: BookingItem): string => {
    const cleanPhone = booking.customerPhone.replace(/[^0-9]/g, "");
    const phoneWithCountry = cleanPhone.startsWith("91")
      ? cleanPhone
      : `91${cleanPhone.replace(/^0+/, "")}`;
    const text =
      `Hi ${booking.customerName}! Friendly reminder from *Turfigo Sports*:\n\n` +
      `Your match is scheduled for *${booking.courtName}* at *${booking.locationName || "Turfigo Arena"}* on *${booking.date}* at *${booking.timeSlot}*.\n` +
      (booking.remainingBalance > 0
        ? `Pending counter balance: *₹${booking.remainingBalance}* (Cash / Counter UPI).\n\n`
        : `All payments completed. ✅\n\n`) +
      `Please arrive 10 minutes before kickoff. Need to reschedule? Reply to this message.`;
    return `https://api.whatsapp.com/send?phone=${phoneWithCountry}&text=${encodeURIComponent(text)}`;
  };

  // Ground Location Management
  const addLocation = (locData: Omit<VenueLocation, "id">): VenueLocation => {
    const newId = `loc-${Date.now()}`;
    const created: VenueLocation = {
      ...locData,
      id: newId,
      slug:
        locData.slug ||
        locData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      courts:
        locData.courts && locData.courts.length > 0
          ? locData.courts
          : [
              {
                id: 1,
                name: "Court A",
                sport: "Football",
                type: "FIFA Turf",
                capacity: 14,
                priceOffPeak: 800,
                pricePeak: 1200,
                status: "Active",
                description: "Standard match turf",
              },
            ],
      amenities:
        locData.amenities && locData.amenities.length > 0
          ? locData.amenities
          : [
              "High-Mast Floodlights",
              "Air-Conditioned Changing Rooms",
              "RO Water",
              "Parking",
            ],
      openTime: locData.openTime || "06:00",
      closeTime: locData.closeTime || "23:00",
      tokenAdvanceAmount: locData.tokenAdvanceAmount || 200,
    };
    setLocations((prev) => [...prev, created]);
    setActiveLocationId(newId);
    // New grounds are submitted to Turfigo for approval before they appear in the customer app
    try {
      platform.submitTurf({
        name: created.name,
        ownerName: venue.ownerName,
        ownerPhone: created.phone || venue.phone,
        ownerEmail: created.email || venue.email,
        city: created.city || venue.city,
        area: created.area || created.city || "",
        address: created.address,
        lat: null,
        lng: null,
        courts: created.courts.map(toPlatformCourt),
        amenities: created.amenities,
        openHour: hourOf(created.openTime, 6),
        closeHour: hourOf(created.closeTime, 23),
        businessId: "elite-001",
        locationId: created.id,
      }).catch((err) => console.error("Could not submit ground for approval", err));
    } catch (err) {
      console.error("Could not submit ground for approval", err);
    }
    return created;
  };

  // Scale Plan API Keys & Webhook Methods
  const generateApiKey = (name: string): ApiKeyItem => {
    const randomHex = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 16).toString(16),
    ).join("");
    const newKey: ApiKeyItem = {
      id: `key-${Date.now()}`,
      name: name.trim() || "New Integration Key",
      key: `tf_live_${randomHex}`,
      createdDate: format(new Date(), "yyyy-MM-dd"),
      lastUsed: "Never",
      status: "Active",
    };
    setApiKeys((prev) => [newKey, ...prev]);
    return newKey;
  };

  const revokeApiKey = (id: string) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: "Revoked" } : k)),
    );
  };

  const saveWebhook = (config: Omit<WebhookConfig, "id">): WebhookConfig => {
    const newWebhook: WebhookConfig = {
      ...config,
      id: `wh-${Date.now()}`,
    };
    setWebhooks((prev) => [newWebhook, ...prev]);
    return newWebhook;
  };

  const deleteWebhook = (id: string) => {
    setWebhooks((prev) => prev.filter((w) => w.id !== id));
  };

  const testWebhook = async (id: string): Promise<boolean> => {
    const wh = webhooks.find((w) => w.id === id);
    if (wh) {
      setWebhooks((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, lastTriggered: "Just now" } : w,
        ),
      );
    }
    return true;
  };

  // Computed location-scoped views
  const safeLocBookings = Array.isArray(locationBookings)
    ? locationBookings
    : [];
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todaysBookings = safeLocBookings.filter(
    (b) => b && b.date === todayStr && b.status !== "cancelled",
  );
  const upcomingBookings = safeLocBookings.filter(
    (b) => b && b.date > todayStr && b.status !== "cancelled",
  );
  const pendingPaymentBookings = safeLocBookings.filter(
    (b) =>
      b &&
      (b.paymentStatus === "pending" || b.paymentStatus === "partial") &&
      b.status !== "cancelled",
  );

  // Dynamic location-scoped statistics
  const totalRevenue = safeLocBookings
    .filter((b) => b && b.status !== "cancelled")
    .reduce((acc, curr) => acc + (curr.advancePaid || 0), 0);
  const todayRevenue = todaysBookings.reduce(
    (acc, curr) => acc + (curr.advancePaid || 0),
    0,
  );
  const pendingPaymentsAmount = pendingPaymentBookings.reduce(
    (acc, curr) => acc + (curr.remainingBalance || 0),
    0,
  );
  const safeCourtsCount =
    Array.isArray(locationCourts) && locationCourts.length > 0
      ? locationCourts.length
      : 3;

  const stats = {
    totalRevenue,
    todayRevenue,
    todayBookingsCount: todaysBookings.length,
    pendingPaymentsCount: pendingPaymentBookings.length,
    pendingPaymentsAmount,
    occupancyRate: Math.min(
      94,
      Math.max(
        55,
        Math.round((todaysBookings.length / (safeCourtsCount * 15)) * 100) ||
          72,
      ),
    ),
    activeCustomersCount: Array.isArray(customers) ? customers.length : 0,
  };

  // Real-time Revenue Ledger derived from confirmed/paid bookings (scoped to active ground)
  const revenueLedger = React.useMemo(() => {
    return safeLocBookings
      .filter(
        (b) =>
          b.status !== "cancelled" &&
          (b.advancePaid > 0 ||
            b.paymentStatus === "paid" ||
            b.paymentStatus === "partial"),
      )
      .map((b) => ({
        id: b.id,
        date: b.date,
        time: (b.timeSlot || "6:00 PM").split(" - ")[0] || "6:00 PM",
        customer: b.customerName,
        phone: b.customerPhone,
        sport: b.sport,
        court: b.courtName || (b as any).court || "Court A",
        method: b.paymentMethod || "UPI",
        amount:
          b.paymentStatus === "paid" ? b.amount || 1200 : b.advancePaid || 200,
        status: b.paymentStatus,
      }));
  }, [safeLocBookings]);

  return (
    <TurfigoContext.Provider
      value={{
        venue,
        updateVenue,
        locations,
        addLocation,
        activeLocationId,
        setActiveLocationId,
        activeVenue,
        locationBookings,
        locationCourts,
        bookings,
        addBooking,
        updateBooking,
        syncBookingFromServer,
        cancelBooking,
        markBookingPaid,
        checkSlotConflict,
        customers,
        addCustomer,
        updateCustomer,
        expenses,
        addExpense,
        deleteExpense,
        staff,
        updateStaff,
        addStaff,
        events,
        addEvent,
        updateEvent,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        apiKeys,
        webhooks,
        generateApiKey,
        revokeApiKey,
        saveWebhook,
        deleteWebhook,
        testWebhook,
        getWhatsAppShareLink,
        getWhatsAppReminderLink,
        todaysBookings,
        upcomingBookings,
        pendingPaymentBookings,
        stats,
        revenueLedger,
      }}
    >
      {children}
    </TurfigoContext.Provider>
  );
};

export const useTurfigoStore = () => {
  const context = useContext(TurfigoContext);
  if (!context) {
    throw new Error("useTurfigoStore must be used within a TurfigoProvider");
  }
  return context;
};
