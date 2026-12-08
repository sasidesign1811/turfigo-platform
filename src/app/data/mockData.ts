export const turfs = [
  {
    id: 1,
    name: "Elite Sports Arena",
    sport: "Football",
    image: "https://images.unsplash.com/photo-1550881111-7cfde14b8573?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjB0dXJmJTIwZm9vdGJhbGwlMjBmaWVsZHxlbnwxfHx8fDE3NTU2NzEzODJ8MA&ixlib=rb-4.1.0&q=80&w=1080",
    pricePerHour: 800,
    rating: 4.8,
    reviews: 245,
    location: "Koramangala, Bengaluru",
    amenities: ["Parking", "Changing Room", "Water", "First Aid"],
    distance: "2.1 km",
    isOpen: true,
    capacity: 22,
    courtType: "Natural Grass"
  },
  {
    id: 2,
    name: "Courtside Basketball",
    sport: "Basketball",
    image: "https://images.unsplash.com/photo-1710378844976-93a6538671ef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXNrZXRiYWxsJTIwY291cnQlMjBpbmRvb3J8ZW58MXx8fHwxNzU1NjIxODY1fDA&ixlib=rb-4.1.0&q=80&w=1080",
    pricePerHour: 600,
    rating: 4.6,
    reviews: 189,
    location: "Indiranagar, Bengaluru", 
    amenities: ["AC", "Locker", "Shower", "Parking"],
    distance: "3.5 km",
    isOpen: true,
    capacity: 10,
    courtType: "Indoor Court"
  },
  {
    id: 3,
    name: "Ace Badminton Club",
    sport: "Badminton",
    image: "https://images.unsplash.com/photo-1626225015999-2e53f6aaa008?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWRtaW50b24lMjBjb3VydCUyMHNwb3J0c3xlbnwxfHx8fDE3NTU2NzEzODJ8MA&ixlib=rb-4.1.0&q=80&w=1080",
    pricePerHour: 400,
    rating: 4.7,
    reviews: 156,
    location: "HSR Layout, Bengaluru",
    amenities: ["AC", "Cafeteria", "Parking", "Pro Shop"],
    distance: "1.8 km",
    isOpen: false,
    capacity: 2,
    courtType: "Wooden Floor"
  }
]

export const events = [
  {
    id: 1,
    title: "Weekend Football Tournament",
    date: "Aug 24, 2025",
    time: "9:00 AM",
    venue: "Elite Sports Arena",
    participants: 24,
    maxParticipants: 32,
    entryFee: 200,
    prizePool: 15000,
    status: "Open",
    image: "https://images.unsplash.com/photo-1684616921914-0feda50eb0d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjBjb21tdW5pdHklMjBwZW9wbGUlMjBwbGF5aW5nfGVufDF8fHx8MTc1NTY2NzQxOHww&ixlib=rb-4.1.0&q=80&w=1080"
  },
  {
    id: 2,
    title: "3v3 Basketball League",
    date: "Aug 26, 2025", 
    time: "6:00 PM",
    venue: "Courtside Basketball",
    participants: 18,
    maxParticipants: 24,
    entryFee: 150,
    prizePool: 8000,
    status: "Open",
    image: "https://images.unsplash.com/photo-1710378844976-93a6538671ef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXNrZXRiYWxsJTIwY291cnQlMjBpbmRvb3J8ZW58MXx8fHwxNzU1NjIxODY1fDA&ixlib=rb-4.1.0&q=80&w=1080"
  }
]

export const recentActivities = [
  { title: "Football at Elite Sports Arena", date: "Aug 20", amount: 800 },
  { title: "Basketball Tournament", date: "Aug 18", amount: 150 },
  { title: "Badminton at Ace Club", date: "Aug 15", amount: 400 }
]

// Enhanced Staff Management Data
export const staffMembers = [
  {
    id: 1,
    name: "Rajesh Kumar",
    phone: "+91 9876543210",
    email: "rajesh@elitesports.com",
    role: "Manager",
    status: "Active",
    joinDate: "2025-01-15",
    salary: 45000,
    performance: 92,
    department: "Operations",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    workSchedule: "9:00 AM - 6:00 PM",
    emergencyContact: "+91 9876543220"
  },
  {
    id: 2,
    name: "Priya Sharma",
    phone: "+91 9876543211",
    email: "priya@elitesports.com",
    role: "Ground Staff",
    status: "Active",
    joinDate: "2025-02-01",
    salary: 25000,
    performance: 88,
    department: "Field Operations",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616c64ba692?w=150&h=150&fit=crop&crop=face",
    workSchedule: "6:00 AM - 2:00 PM",
    emergencyContact: "+91 9876543221"
  },
  {
    id: 3,
    name: "Amit Singh",
    phone: "+91 9876543212",
    email: "amit@elitesports.com",
    role: "Ground Staff",
    status: "Active",
    joinDate: "2025-02-10",
    salary: 25000,
    performance: 85,
    department: "Field Operations",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    workSchedule: "2:00 PM - 10:00 PM",
    emergencyContact: "+91 9876543222"
  },
  {
    id: 4,
    name: "Sneha Patel",
    phone: "+91 9876543213",
    email: "sneha@elitesports.com",
    role: "Receptionist",
    status: "Active",
    joinDate: "2025-01-20",
    salary: 22000,
    performance: 94,
    department: "Customer Service",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
    workSchedule: "9:00 AM - 6:00 PM",
    emergencyContact: "+91 9876543223"
  },
  {
    id: 5,
    name: "Arjun Reddy",
    phone: "+91 9876543214",
    email: "arjun@elitesports.com",
    role: "Maintenance",
    status: "Inactive",
    joinDate: "2025-01-10",
    salary: 20000,
    performance: 78,
    department: "Maintenance",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
    workSchedule: "5:00 AM - 1:00 PM",
    emergencyContact: "+91 9876543224"
  }
]

// Enhanced Customer Data
export const customers = [
  {
    id: 1,
    name: "Vikas Reddy",
    email: "vikas.reddy@gmail.com",
    phone: "+91 9876543214",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face",
    totalBookings: 24,
    totalSpent: 19200,
    lastVisit: "2025-08-20",
    memberSince: "2024-12-15",
    preferredSport: "Football",
    loyaltyPoints: 480,
    status: "Premium",
    averageRating: 4.8
  },
  {
    id: 2,
    name: "Priya Sharma",
    email: "priya.sharma@gmail.com",
    phone: "+91 9876543215",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616c64ba692?w=50&h=50&fit=crop&crop=face",
    totalBookings: 18,
    totalSpent: 14400,
    lastVisit: "2025-08-19",
    memberSince: "2025-01-10",
    preferredSport: "Basketball",
    loyaltyPoints: 288,
    status: "Regular",
    averageRating: 4.6
  },
  {
    id: 3,
    name: "Amit Singh",
    email: "amit.singh@gmail.com",
    phone: "+91 9876543216",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face",
    totalBookings: 31,
    totalSpent: 24800,
    lastVisit: "2025-08-18",
    memberSince: "2024-11-20",
    preferredSport: "Football",
    loyaltyPoints: 620,
    status: "VIP",
    averageRating: 4.9
  },
  {
    id: 4,
    name: "Sneha Patel",
    email: "sneha.patel@gmail.com",
    phone: "+91 9876543217",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face",
    totalBookings: 15,
    totalSpent: 12000,
    lastVisit: "2025-08-17",
    memberSince: "2025-02-05",
    preferredSport: "Badminton",
    loyaltyPoints: 240,
    status: "Regular",
    averageRating: 4.5
  }
]

// Enhanced Booking Data - Comprehensive Demo Data
export const todaysBookings = [
  {
    id: 1,
    timeSlot: "6:00 AM - 7:00 AM",
    customerName: "Morning Runners Club",
    customerEmail: "runners@club.com",
    sport: "Football",
    courtName: "Court A",
    paymentMethod: "UPI",
    amount: 600,
    status: "Paid",
    phone: "+91 98765 12345",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 8,
    specialRequests: "Early morning practice session"
  },
  {
    id: 2,
    timeSlot: "7:00 AM - 8:00 AM",
    customerName: "Rajesh Kumar",
    customerEmail: "rajesh.k@email.com",
    sport: "Badminton",
    courtName: "Court B",
    paymentMethod: "Card",
    amount: 450,
    status: "Confirmed",
    phone: "+91 87654 32109",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 2,
    specialRequests: "Personal training session"
  },
  {
    id: 3,
    timeSlot: "8:00 AM - 9:00 AM",
    customerName: "Vikas Reddy",
    customerEmail: "vikas@email.com",
    sport: "Basketball",
    courtName: "Court A",
    paymentMethod: "UPI",
    amount: 800,
    status: "Confirmed",
    phone: "+91 98765 43210",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 10,
    specialRequests: "Team practice"
  },
  {
    id: 4,
    timeSlot: "9:00 AM - 10:00 AM",
    customerName: "Priya Sharma",
    customerEmail: "priya.s@email.com",
    sport: "Tennis",
    courtName: "Court C",
    paymentMethod: "Cash",
    amount: 550,
    status: "Paid",
    phone: "+91 76543 21098",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 2,
    specialRequests: "Coaching session"
  },
  {
    id: 5,
    timeSlot: "10:00 AM - 11:00 AM",
    customerName: "Mumbai Warriors",
    customerEmail: "warriors@team.com",
    sport: "Football",
    courtName: "Court A", 
    paymentMethod: "UPI",
    amount: 900,
    status: "Pending",
    phone: "+91 65432 10987",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 11,
    specialRequests: "Tournament preparation"
  },
  {
    id: 6,
    timeSlot: "11:00 AM - 12:00 PM",
    customerName: "Anita Patel",
    customerEmail: "anita.p@email.com",
    sport: "Badminton",
    courtName: "Court D",
    paymentMethod: "Card",
    amount: 400,
    status: "Confirmed",
    phone: "+91 54321 09876",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 2,
    specialRequests: "Regular booking"
  },
  {
    id: 7,
    timeSlot: "12:00 PM - 1:00 PM",
    customerName: "Deepak Mehta",
    customerEmail: "deepak@email.com",
    sport: "Cricket",
    courtName: "Court B",
    paymentMethod: "Card",
    amount: 500,
    status: "Paid",
    phone: "+91 54332 10987",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 6,
    specialRequests: "Net practice"
  },
  {
    id: 8,
    timeSlot: "1:00 PM - 2:00 PM",
    customerName: "Meera Gupta",
    customerEmail: "meera.g@email.com",
    sport: "Football",
    courtName: "Court A",
    paymentMethod: "UPI",
    amount: 500,
    status: "Pending",
    phone: "+91 21098 76543",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 8,
    specialRequests: "Ladies team practice"
  },
  {
    id: 9,
    timeSlot: "2:00 PM - 3:00 PM",
    customerName: "Tech Solutions FC",
    customerEmail: "tech@solutions.com",
    sport: "Football",
    courtName: "Court C",
    paymentMethod: "UPI",
    amount: 750,
    status: "Confirmed",
    phone: "+91 43210 98765",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 12,
    specialRequests: "Corporate team building"
  },
  {
    id: 10,
    timeSlot: "3:00 PM - 4:00 PM",
    customerName: "Ravi Singh",
    customerEmail: "ravi.s@email.com",
    sport: "Basketball",
    courtName: "Court E",
    paymentMethod: "Card",
    amount: 600,
    status: "Paid",
    phone: "+91 32109 87654",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 5,
    specialRequests: "Personal practice"
  },
  {
    id: 11,
    timeSlot: "4:00 PM - 5:00 PM",
    customerName: "Evening Sports Academy",
    customerEmail: "evening@academy.com",
    sport: "Tennis",
    courtName: "Court D",
    paymentMethod: "UPI",
    amount: 650,
    status: "Confirmed",
    phone: "+91 87654 56789",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 4,
    specialRequests: "Academy training"
  },
  {
    id: 12,
    timeSlot: "5:00 PM - 6:00 PM",
    customerName: "Fitness First Group",
    customerEmail: "fitness@first.com",
    sport: "Football",
    courtName: "Court A",
    paymentMethod: "Card",
    amount: 800,
    status: "Paid",
    phone: "+91 76543 12098",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 10,
    specialRequests: "Fitness training session"
  },
  {
    id: 13,
    timeSlot: "6:00 PM - 7:00 PM",
    customerName: "Cricket Champions",
    customerEmail: "champions@cricket.com",
    sport: "Cricket",
    courtName: "Court B",
    paymentMethod: "UPI",
    amount: 700,
    status: "Confirmed",
    phone: "+91 65432 87654",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 8,
    specialRequests: "Match preparation"
  },
  {
    id: 14,
    timeSlot: "7:00 PM - 8:00 PM",
    customerName: "Badminton Masters",
    customerEmail: "masters@badminton.com",
    sport: "Badminton",
    courtName: "Court C",
    paymentMethod: "Cash",
    amount: 500,
    status: "Pending",
    phone: "+91 54321 76543",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 4,
    specialRequests: "Advanced training"
  },
  {
    id: 15,
    timeSlot: "8:00 PM - 9:00 PM",
    customerName: "Night Owls Basketball",
    customerEmail: "nightowls@basketball.com",
    sport: "Basketball",
    courtName: "Court E",
    paymentMethod: "Card",
    amount: 750,
    status: "Paid",
    phone: "+91 43210 65432",
    bookingDate: "2025-08-21",
    duration: 60,
    teamSize: 8,
    specialRequests: "Evening league practice"
  }
]

// Upcoming Bookings Data
export const upcomingBookings = [
  {
    id: 101,
    timeSlot: "6:00 AM - 7:00 AM",
    customerName: "Early Birds FC",
    customerEmail: "earlybirds@fc.com",
    sport: "Football",
    courtName: "Court A",
    paymentMethod: "UPI",
    amount: 550,
    status: "Confirmed",
    phone: "+91 98765 11111",
    bookingDate: "2025-08-22",
    duration: 60,
    teamSize: 9,
    specialRequests: "Regular morning slot"
  },
  {
    id: 102,
    timeSlot: "8:00 AM - 9:00 AM",
    customerName: "Fitness First",
    customerEmail: "fitness@first.com",
    sport: "Badminton",
    courtName: "Court B",
    paymentMethod: "Card",
    amount: 400,
    status: "Paid",
    phone: "+91 87654 22222",
    bookingDate: "2025-08-22",
    duration: 60,
    teamSize: 2,
    specialRequests: "Fitness training"
  },
  {
    id: 103,
    timeSlot: "9:00 AM - 10:00 AM",
    customerName: "Vikash Sharma",
    customerEmail: "vikash.s@email.com",
    sport: "Football",
    courtName: "Court A",
    paymentMethod: "UPI",
    amount: 600,
    status: "Paid",
    phone: "+91 98765 43212",
    bookingDate: "2025-08-22",
    duration: 60,
    teamSize: 10,
    specialRequests: "Personal training"
  },
  {
    id: 104,
    timeSlot: "10:00 AM - 11:00 AM",
    customerName: "Chennai Super Stars",
    customerEmail: "chennai@superstars.com",
    sport: "Cricket",
    courtName: "Court C",
    paymentMethod: "UPI",
    amount: 850,
    status: "Confirmed",
    phone: "+91 76543 33333",
    bookingDate: "2025-08-22",
    duration: 60,
    teamSize: 11,
    specialRequests: "Team practice session"
  },
  {
    id: 105,
    timeSlot: "4:00 PM - 5:00 PM",
    customerName: "Youth Basketball League",
    customerEmail: "youth@basketball.com",
    sport: "Basketball",
    courtName: "Court E",
    paymentMethod: "Card",
    amount: 700,
    status: "Pending",
    phone: "+91 65432 44444",
    bookingDate: "2025-08-22",
    duration: 60,
    teamSize: 8,
    specialRequests: "Youth league training"
  }
]

// Financial Data
export const financialData = {
  dailyRevenue: [
    { date: "2025-08-14", revenue: 12400, bookings: 24, expenses: 3200 },
    { date: "2025-08-15", revenue: 15600, bookings: 31, expenses: 3800 },
    { date: "2025-08-16", revenue: 18200, bookings: 36, expenses: 4100 },
    { date: "2025-08-17", revenue: 14800, bookings: 29, expenses: 3600 },
    { date: "2025-08-18", revenue: 22400, bookings: 45, expenses: 5200 },
    { date: "2025-08-19", revenue: 28600, bookings: 52, expenses: 6400 },
    { date: "2025-08-20", revenue: 25200, bookings: 48, expenses: 5800 }
  ],
  monthlyTargets: {
    revenue: 450000,
    bookings: 800,
    customerAcquisition: 50
  },
  currentMonth: {
    revenue: 384600,
    bookings: 724,
    customerAcquisition: 42
  }
}

// Analytics Data
export const analyticsData = {
  sportPopularity: [
    { sport: "Football", bookings: 145, revenue: 116000, percentage: 45 },
    { sport: "Basketball", bookings: 81, revenue: 48600, percentage: 25 },
    { sport: "Badminton", bookings: 65, revenue: 26000, percentage: 20 },
    { sport: "Tennis", bookings: 32, revenue: 22400, percentage: 10 }
  ],
  peakHours: [
    { hour: "6 AM", occupancy: 25, revenue: 2000 },
    { hour: "7 AM", occupancy: 45, revenue: 3600 },
    { hour: "8 AM", occupancy: 65, revenue: 5200 },
    { hour: "9 AM", occupancy: 78, revenue: 6240 },
    { hour: "10 AM", occupancy: 85, revenue: 6800 },
    { hour: "11 AM", occupancy: 72, revenue: 5760 },
    { hour: "12 PM", occupancy: 68, revenue: 5440 },
    { hour: "1 PM", occupancy: 75, revenue: 6000 },
    { hour: "2 PM", occupancy: 82, revenue: 6560 },
    { hour: "3 PM", occupancy: 78, revenue: 6240 },
    { hour: "4 PM", occupancy: 90, revenue: 7200 },
    { hour: "5 PM", occupancy: 92, revenue: 7360 },
    { hour: "6 PM", occupancy: 95, revenue: 7600 },
    { hour: "7 PM", occupancy: 93, revenue: 7440 },
    { hour: "8 PM", occupancy: 88, revenue: 7040 },
    { hour: "9 PM", occupancy: 76, revenue: 6080 },
    { hour: "10 PM", occupancy: 56, revenue: 4480 }
  ],
  customerRetention: {
    newCustomers: 42,
    returningCustomers: 158,
    churnRate: 8.5,
    averageLifetimeValue: 15600
  }
}

// Notifications Data
export const notifications = [
  {
    id: 1,
    title: "New Booking Confirmed",
    message: "Vikas Reddy has booked Court A for tomorrow at 8:00 AM",
    type: "booking",
    timestamp: "2025-08-20T10:30:00Z",
    read: false,
    priority: "normal"
  },
  {
    id: 2,
    title: "Payment Received",
    message: "₹800 payment received from Team Eagles",
    type: "payment",
    timestamp: "2025-08-20T09:15:00Z",
    read: false,
    priority: "normal"
  },
  {
    id: 3,
    title: "Maintenance Alert",
    message: "Court B lighting needs maintenance - scheduled for tonight",
    type: "maintenance",
    timestamp: "2025-08-20T08:00:00Z",
    read: true,
    priority: "high"
  },
  {
    id: 4,
    title: "Staff Check-in",
    message: "Priya Sharma has checked in for the morning shift",
    type: "staff",
    timestamp: "2025-08-20T06:00:00Z",
    read: true,
    priority: "low"
  },
  {
    id: 5,
    title: "Revenue Milestone",
    message: "Congratulations! You've reached 85% of monthly revenue target",
    type: "achievement",
    timestamp: "2025-08-19T23:59:00Z",
    read: true,
    priority: "normal"
  }
]

// User Roles and Permissions
export const userRoles = {
  TURF_OWNER: 'turf_owner',
  MANAGER: 'manager', 
  GROUND_STAFF: 'ground_staff',
  CUSTOMER: 'customer'
}

export const rolePermissions = {
  [userRoles.TURF_OWNER]: ['all'],
  [userRoles.MANAGER]: ['bookings', 'customers', 'reports_basic', 'staff_view'],
  [userRoles.GROUND_STAFF]: ['checkin', 'payments', 'customer_lookup'],
  [userRoles.CUSTOMER]: ['booking', 'profile']
}

export const navigationTabs = [
  { id: 'home', label: 'Home' },
  { id: 'turfs', label: 'Turfs' },
  { id: 'saved', label: 'Saved' },
  { id: 'events', label: 'Events' },
  { id: 'profile', label: 'Profile' }
]

export const ownerNavigationTabs = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'staff', label: 'Staff' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'profile', label: 'Profile' }
]

export const sportsCategories = ['All', 'Football', 'Basketball', 'Badminton', 'Tennis', 'Cricket']

export const timeSlots = ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM']

export const profileMenuItems = [
  { label: "Payment Methods" },
  { label: "Booking History" },
  { label: "Notifications" },
  { label: "Help & Support" },
  { label: "Privacy Policy" }
]

// Business Settings Data
export const businessSettings = {
  basicInfo: {
    businessName: "Elite Sports Complex",
    ownerName: "Rajesh Patel",
    email: "admin@gmail.com",
    phone: "+91 9876543210",
    address: "123 Sports Street, Koramangala, Bengaluru 560034",
    gstNumber: "29ABCDE1234F1Z5",
    panNumber: "ABCDE1234F"
  },
  operationalHours: {
    monday: { open: "06:00", close: "22:00", isOpen: true },
    tuesday: { open: "06:00", close: "22:00", isOpen: true },
    wednesday: { open: "06:00", close: "22:00", isOpen: true },
    thursday: { open: "06:00", close: "22:00", isOpen: true },
    friday: { open: "06:00", close: "22:00", isOpen: true },
    saturday: { open: "06:00", close: "23:00", isOpen: true },
    sunday: { open: "07:00", close: "22:00", isOpen: true }
  },
  pricing: {
    football: { peak: 800, offPeak: 600 },
    basketball: { peak: 600, offPeak: 450 },
    badminton: { peak: 400, offPeak: 300 },
    tennis: { peak: 700, offPeak: 500 }
  },
  facilities: [
    { id: 1, name: "Court A", sport: "Football", capacity: 22, status: "Active" },
    { id: 2, name: "Court B", sport: "Basketball", capacity: 10, status: "Active" },
    { id: 3, name: "Court C", sport: "Badminton", capacity: 4, status: "Active" },
    { id: 4, name: "Court D", sport: "Tennis", capacity: 4, status: "Maintenance" }
  ]
}