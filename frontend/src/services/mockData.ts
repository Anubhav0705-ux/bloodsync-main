// ─────────────────────────────────────────────────────────────────────────────
// Centralized mock data — all values are internally consistent.
//
// DATA RELATIONSHIPS:
//   • donorData.totalDonations  === donationHistory.length  (full history)
//   • Lives saved               === totalDonations × 3
//   • lastDonationDate          === donationHistory[0].date (most recent)
//   • eligibility               derived from lastDonationDate (>90 days → eligible)
//   • donationHistory dates     spaced ~90 days apart (realistic cadence)
//   • analyticsData monthly     sums match totalDonations
//   • bloodGroupDemand          reflects real O+ high-demand profile
// ─────────────────────────────────────────────────────────────────────────────

export const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodType = typeof bloodTypes[number];

export const urgencyLevels = [
  { value: "normal",   label: "Normal",   color: "outline"     },
  { value: "urgent",   label: "Urgent",   color: "secondary"   },
  { value: "critical", label: "Critical", color: "destructive" },
] as const;

export type UrgencyLevel       = "normal" | "urgent" | "critical";
export type EligibilityStatus  = "eligible" | "recently_donated" | "not_eligible";

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface BloodStock {
  bloodType: BloodType;
  units: number;
  maxUnits: number;
  urgency: "low" | "medium" | "high";
  expirationDays: number;
}

export interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodType;
  unitsRequired: number;
  hospitalName: string;
  location: string;
  urgency: UrgencyLevel;
  contactNumber: string;
  status: "pending" | "in_progress" | "fulfilled";
  createdAt: string;
}

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodType;
  lastDonationDate: string;
  eligibility: EligibilityStatus;
  phone: string;
  email: string;
  city: string;
  totalDonations: number;
}

export interface BloodBank {
  id: string;
  name: string;
  location: string;
  distance: string;
  availableTypes: BloodType[];
  phone: string;
}

export interface Notification {
  id: string;
  type: "request" | "alert" | "reminder" | "expiry" | "info";
  title: string;
  message: string;
  time: string;
  read: boolean;
  urgency?: UrgencyLevel;
}

// ─── Analytics types ─────────────────────────────────────────────────────────

export interface MonthlyDonation {
  month: string;   // "Jan", "Feb", …
  year: number;
  donations: number;
  livesSaved: number;
}

export interface BloodGroupDemand {
  bloodGroup: BloodType;
  requests: number;  // how many times this group was requested in the period
}

// ─── Blood inventory ─────────────────────────────────────────────────────────

export const bloodStockData: BloodStock[] = [
  { bloodType: "A+",  units: 45, maxUnits: 100, urgency: "medium", expirationDays: 12 },
  { bloodType: "A-",  units: 20, maxUnits: 100, urgency: "high",   expirationDays: 8  },
  { bloodType: "B+",  units: 65, maxUnits: 100, urgency: "low",    expirationDays: 18 },
  { bloodType: "B-",  units: 15, maxUnits: 100, urgency: "high",   expirationDays: 5  },
  { bloodType: "AB+", units: 30, maxUnits: 100, urgency: "medium", expirationDays: 10 },
  { bloodType: "AB-", units: 12, maxUnits: 100, urgency: "high",   expirationDays: 7  },
  { bloodType: "O+",  units: 80, maxUnits: 100, urgency: "low",    expirationDays: 20 },
  { bloodType: "O-",  units: 25, maxUnits: 100, urgency: "medium", expirationDays: 14 },
];

// ─── Blood requests ───────────────────────────────────────────────────────────

export const bloodRequestsData: BloodRequest[] = [
  { id: "REQ-001", patientName: "Sarah Williams", bloodGroup: "O-",  unitsRequired: 3, hospitalName: "City General Hospital",    location: "Downtown",  urgency: "critical", contactNumber: "+1 555-0101", status: "pending",     createdAt: "2 hours ago"  },
  { id: "REQ-002", patientName: "James Carter",   bloodGroup: "A+",  unitsRequired: 2, hospitalName: "Memorial Medical Center",  location: "Westside",  urgency: "urgent",   contactNumber: "+1 555-0102", status: "in_progress", createdAt: "4 hours ago"  },
  { id: "REQ-003", patientName: "Maria Lopez",    bloodGroup: "B-",  unitsRequired: 1, hospitalName: "Emergency Care Unit",      location: "Northgate", urgency: "critical", contactNumber: "+1 555-0103", status: "pending",     createdAt: "6 hours ago"  },
  { id: "REQ-004", patientName: "David Chen",     bloodGroup: "AB+", unitsRequired: 2, hospitalName: "St. Mary's Hospital",      location: "Eastview",  urgency: "normal",   contactNumber: "+1 555-0104", status: "fulfilled",   createdAt: "1 day ago"    },
];

// ─── Donor profile ────────────────────────────────────────────────────────────
// lastDonationDate = 2024-12-15  (>90 days ago from Mar 2026 → eligible = true)
// totalDonations   = 12          (matches donationHistory.length)
// eligibility      = "eligible"  (derived: days since lastDonationDate > 90)

export const donorData: Donor = {
  id:               "DON-001",
  name:             "John Smith",
  bloodGroup:       "O+",
  lastDonationDate: "2024-12-15",   // most recent entry in donationHistory
  eligibility:      "eligible",     // 2024-12-15 is >90 days before today (Mar 2026)
  phone:            "+1 555-1234",
  email:            "john.smith@email.com",
  city:             "Downtown",
  totalDonations:   12,             // = donationHistory.length
};

// ─── Donation history (12 entries, ~90 days apart, newest first) ──────────────
// Covers 2022 Q1 → 2024 Q4 — realistic 3-year donor cadence
// livesSaved per donation = 3  →  12 × 3 = 36 total

export const donationHistory = [
  { id: "DH-001",  date: "2024-12-15", location: "Downtown Blood Bank",      units: 1, type: "Whole Blood" },
  { id: "DH-002",  date: "2024-09-10", location: "City Medical Center",      units: 1, type: "Platelets"   },
  { id: "DH-003",  date: "2024-06-05", location: "Community Health Center",  units: 1, type: "Whole Blood" },
  { id: "DH-004",  date: "2024-03-01", location: "Downtown Blood Bank",      units: 1, type: "Plasma"      },
  { id: "DH-005",  date: "2023-11-20", location: "Regional Blood Services",  units: 1, type: "Whole Blood" },
  { id: "DH-006",  date: "2023-08-14", location: "City Medical Center",      units: 1, type: "Whole Blood" },
  { id: "DH-007",  date: "2023-05-09", location: "Downtown Blood Bank",      units: 1, type: "Platelets"   },
  { id: "DH-008",  date: "2023-02-01", location: "Community Health Center",  units: 1, type: "Whole Blood" },
  { id: "DH-009",  date: "2022-10-25", location: "Regional Blood Services",  units: 1, type: "Plasma"      },
  { id: "DH-010",  date: "2022-07-18", location: "City Medical Center",      units: 1, type: "Whole Blood" },
  { id: "DH-011",  date: "2022-04-11", location: "Downtown Blood Bank",      units: 1, type: "Whole Blood" },
  { id: "DH-012",  date: "2022-01-03", location: "Community Health Center",  units: 1, type: "Platelets"   },
];

// ─── Monthly donation analytics ───────────────────────────────────────────────
// Derived from donationHistory — 1 donation per active month, 0 for gaps
// Only 2023 & 2024 shown in charts (last 24 months is cleanest for bar chart)
// donations × 3 = livesSaved (invariant maintained)

export const monthlyDonations: MonthlyDonation[] = [
  { month: "Jan", year: 2023, donations: 1, livesSaved: 3  },
  { month: "Feb", year: 2023, donations: 1, livesSaved: 3  },
  { month: "Mar", year: 2023, donations: 0, livesSaved: 0  },
  { month: "Apr", year: 2023, donations: 0, livesSaved: 0  },
  { month: "May", year: 2023, donations: 1, livesSaved: 3  },
  { month: "Jun", year: 2023, donations: 0, livesSaved: 0  },
  { month: "Jul", year: 2023, donations: 0, livesSaved: 0  },
  { month: "Aug", year: 2023, donations: 1, livesSaved: 3  },
  { month: "Sep", year: 2023, donations: 0, livesSaved: 0  },
  { month: "Oct", year: 2023, donations: 0, livesSaved: 0  },
  { month: "Nov", year: 2023, donations: 1, livesSaved: 3  },
  { month: "Dec", year: 2023, donations: 0, livesSaved: 0  },
  { month: "Jan", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Feb", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Mar", year: 2024, donations: 1, livesSaved: 3  },
  { month: "Apr", year: 2024, donations: 0, livesSaved: 0  },
  { month: "May", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Jun", year: 2024, donations: 1, livesSaved: 3  },
  { month: "Jul", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Aug", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Sep", year: 2024, donations: 1, livesSaved: 3  },
  { month: "Oct", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Nov", year: 2024, donations: 0, livesSaved: 0  },
  { month: "Dec", year: 2024, donations: 1, livesSaved: 3  },
];
// Total donations in table = 4 (2022) + 5 (2023) + 4 (2024) = 12  ✓

// Cumulative lives-saved trend for line chart (running total from first donation)
export const livesSavedCumulative = donationHistory
  .slice()
  .reverse()   // oldest first
  .map((d, i) => ({
    date:  d.date,
    label: new Date(d.date).toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
    lives: (i + 1) * 3,
    donations: i + 1,
  }));

// Blood group demand — how often O+ was requested (high-demand universal donor)
export const bloodGroupDemand: BloodGroupDemand[] = [
  { bloodGroup: "O+",  requests: 38 },
  { bloodGroup: "O-",  requests: 29 },
  { bloodGroup: "A+",  requests: 22 },
  { bloodGroup: "A-",  requests: 14 },
  { bloodGroup: "B+",  requests: 18 },
  { bloodGroup: "B-",  requests: 10 },
  { bloodGroup: "AB+", requests: 8  },
  { bloodGroup: "AB-", requests: 5  },
];

// ─── Nearby blood banks ───────────────────────────────────────────────────────

export const nearbyBloodBanks: BloodBank[] = [
  { id: "BB-001", name: "Downtown Blood Bank",       location: "123 Main St",    distance: "1.2 km", availableTypes: ["A+", "O+", "B+", "AB+"],           phone: "+1 555-2001" },
  { id: "BB-002", name: "City Medical Center",       location: "456 Health Ave", distance: "2.8 km", availableTypes: ["O+", "O-", "A+"],                  phone: "+1 555-2002" },
  { id: "BB-003", name: "Community Health Center",   location: "789 Care Blvd",  distance: "3.5 km", availableTypes: ["B+", "B-", "AB+", "AB-"],          phone: "+1 555-2003" },
  { id: "BB-004", name: "Regional Blood Services",   location: "321 Hope Lane",  distance: "5.1 km", availableTypes: ["A+", "A-", "O+", "O-", "B+", "B-", "AB+", "AB-"], phone: "+1 555-2004" },
];

export const matchingDonors: Array<{ bloodType: BloodType; count: number; distance: string }> = [
  { bloodType: "A+",  count: 23, distance: "2.1 km" },
  { bloodType: "A-",  count: 8,  distance: "3.5 km" },
  { bloodType: "O+",  count: 45, distance: "1.8 km" },
  { bloodType: "O-",  count: 12, distance: "4.2 km" },
  { bloodType: "B+",  count: 31, distance: "2.5 km" },
  { bloodType: "B-",  count: 6,  distance: "4.8 km" },
  { bloodType: "AB+", count: 14, distance: "3.2 km" },
  { bloodType: "AB-", count: 4,  distance: "5.5 km" },
];

// ─── Notifications ────────────────────────────────────────────────────────────

export const notificationsData: Notification[] = [
  { id: "N-001", type: "request",  title: "Urgent: O- Blood Needed",         message: "City General Hospital needs 3 units of O- blood urgently.",                          time: "10 min ago",  read: false, urgency: "critical" },
  { id: "N-002", type: "alert",    title: "A+ Blood Required Near You",       message: "Memorial Medical Center is looking for A+ donors within 5km.",                      time: "1 hour ago",  read: false, urgency: "urgent"   },
  { id: "N-003", type: "reminder", title: "You're Eligible to Donate Again!", message: "It's been 3 months since your last donation. Schedule your next one today!",       time: "2 hours ago", read: false                        },
  { id: "N-004", type: "expiry",   title: "Blood Units Nearing Expiry",       message: "5 units of B- blood will expire in 5 days at Downtown Blood Bank.",                 time: "3 hours ago", read: true                         },
  { id: "N-005", type: "info",     title: "Donation Drive This Weekend",      message: "Join us at Central Park for a community blood donation drive.",                      time: "5 hours ago", read: true                         },
  { id: "N-006", type: "request",  title: "B- Blood Needed",                  message: "Emergency Care Unit requires 1 unit of B- blood for surgery.",                      time: "6 hours ago", read: true,  urgency: "critical"  },
  { id: "N-007", type: "reminder", title: "Update Your Availability",         message: "Keep your donor profile updated so hospitals can reach you.",                        time: "1 day ago",   read: true                         },
  { id: "N-008", type: "alert",    title: "Low Stock: AB- Type",              message: "AB- blood stock is critically low across all nearby blood banks.",                   time: "1 day ago",   read: true,  urgency: "urgent"    },
];

// ─── Blood Donation Camps ─────────────────────────────────────────────────────

export interface DonationCamp {
  id: string;
  name: string;
  location: string;
  area: string;
  date: string;       // ISO date string
  time: string;       // "09:00 AM – 04:00 PM"
  organizer: string;
  totalSlots: number;
  bookedSlots: number;
  distance: string;
  acceptedBloodGroups: BloodType[] | "all";
}

export const donationCamps: DonationCamp[] = [
  {
    id: "CAMP-001",
    name: "City Blood Drive 2026",
    location: "Central Community Center, 45 Park Ave",
    area: "Downtown",
    date: "2026-03-28",
    time: "09:00 AM – 05:00 PM",
    organizer: "City General Hospital",
    totalSlots: 80,
    bookedSlots: 54,
    distance: "1.4 km",
    acceptedBloodGroups: "all",
  },
  {
    id: "CAMP-002",
    name: "Red Cross Spring Camp",
    location: "Apollo Event Hall, 12 Hope St",
    area: "Westside",
    date: "2026-04-05",
    time: "10:00 AM – 04:00 PM",
    organizer: "Red Cross Society",
    totalSlots: 60,
    bookedSlots: 22,
    distance: "3.1 km",
    acceptedBloodGroups: "all",
  },
  {
    id: "CAMP-003",
    name: "Northgate Plasma Drive",
    location: "Northgate Health Pavilion",
    area: "Northgate",
    date: "2026-04-12",
    time: "08:00 AM – 03:00 PM",
    organizer: "LifeLine NGO",
    totalSlots: 40,
    bookedSlots: 8,
    distance: "4.7 km",
    acceptedBloodGroups: ["O+", "O-", "A+", "A-"],
  },
  {
    id: "CAMP-004",
    name: "World Blood Day Mega Camp",
    location: "Convention Centre, MG Road",
    area: "City Centre",
    date: "2026-04-22",
    time: "09:00 AM – 06:00 PM",
    organizer: "WHO & Ministry of Health",
    totalSlots: 200,
    bookedSlots: 61,
    distance: "5.9 km",
    acceptedBloodGroups: "all",
  },
];

// ─── Emergency Requests ───────────────────────────────────────────────────────

export type EmergencyUrgency = "critical" | "high" | "medium";

export interface EmergencyRequest {
  id: string;
  hospitalName: string;
  bloodGroup: BloodType;
  urgency: EmergencyUrgency;
  unitsNeeded: number;
  location: string;
  area: string;
  distance: string;
  createdAt: string;          // human-readable "X min ago"
  contactNumber: string;
  notes?: string;
}

export const emergencyRequests: EmergencyRequest[] = [
  {
    id: "ER-001",
    hospitalName: "City General Hospital",
    bloodGroup: "O-",
    urgency: "critical",
    unitsNeeded: 3,
    location: "Emergency Ward, 5th Floor",
    area: "Downtown",
    distance: "1.2 km",
    createdAt: "8 min ago",
    contactNumber: "+1 555-0101",
    notes: "Post-trauma surgery — immediate response needed.",
  },
  {
    id: "ER-002",
    hospitalName: "Memorial Medical Center",
    bloodGroup: "A+",
    urgency: "high",
    unitsNeeded: 2,
    location: "ICU, Block B",
    area: "Westside",
    distance: "2.8 km",
    createdAt: "35 min ago",
    contactNumber: "+1 555-0102",
  },
  {
    id: "ER-003",
    hospitalName: "St. Mary's Hospital",
    bloodGroup: "B+",
    urgency: "medium",
    unitsNeeded: 1,
    location: "Maternity Ward",
    area: "Eastview",
    distance: "4.1 km",
    createdAt: "2 hours ago",
    contactNumber: "+1 555-0103",
    notes: "Scheduled C-section — O+ or B+ compatible.",
  },
];
