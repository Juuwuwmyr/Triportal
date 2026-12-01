export const mockUsers = [
  { id: 1, firstName: 'System', lastName: 'Administrator', email: 'admin@triportal.gov', role: 'admin', status: 'active', joined: '2023-01-01', phone: '+1-555-0100' },
  { id: 2, firstName: 'Maria', lastName: 'Santos', email: 'maria.santos@triportal.gov', role: 'staff', status: 'active', joined: '2023-03-15', phone: '+1-555-0101' },
  { id: 3, firstName: 'James', lastName: 'Rivera', email: 'james.rivera@triportal.gov', role: 'staff', status: 'active', joined: '2023-04-20', phone: '+1-555-0102' },
  { id: 4, firstName: 'Angela', lastName: 'Cruz', email: 'angela.cruz@example.com', role: 'user', status: 'active', joined: '2023-06-10', phone: '+1-555-0103' },
  { id: 5, firstName: 'Roberto', lastName: 'Dela Cruz', email: 'roberto.dc@example.com', role: 'user', status: 'inactive', joined: '2023-07-22', phone: '+1-555-0104' },
  { id: 6, firstName: 'Elena', lastName: 'Reyes', email: 'elena.reyes@example.com', role: 'user', status: 'active', joined: '2023-09-05', phone: '+1-555-0105' },
  { id: 7, firstName: 'Carlos', lastName: 'Mendoza', email: 'carlos.m@example.com', role: 'staff', status: 'active', joined: '2023-10-18', phone: '+1-555-0106' },
  { id: 8, firstName: 'Patricia', lastName: 'Gomez', email: 'patricia.g@example.com', role: 'user', status: 'inactive', joined: '2024-01-30', phone: '+1-555-0107' },
  { id: 9, firstName: 'Miguel', lastName: 'Fernandez', email: 'miguel.f@example.com', role: 'user', status: 'active', joined: '2024-02-14', phone: '+1-555-0108' },
  { id: 10, firstName: 'Sofia', lastName: 'Villanueva', email: 'sofia.v@example.com', role: 'user', status: 'active', joined: '2024-03-01', phone: '+1-555-0109' },
];

export const mockTrips = [
  { id: 1, name: 'Palawan Island Expedition', destination: 'Palawan, Philippines', startDate: '2026-02-10', endDate: '2026-02-17', status: 'upcoming', guide: 'Maria Santos', participants: 24, budget: 48000 },
  { id: 2, name: 'Banaue Rice Terraces Tour', destination: 'Banaue, Ifugao', startDate: '2026-01-15', endDate: '2026-01-18', status: 'ongoing', guide: 'James Rivera', participants: 16, budget: 22400 },
  { id: 3, name: 'Chocolate Hills Adventure', destination: 'Bohol, Philippines', startDate: '2025-11-20', endDate: '2025-11-24', status: 'completed', guide: 'Carlos Mendoza', participants: 30, budget: 36000 },
  { id: 4, name: 'Vigan Heritage Walk', destination: 'Vigan, Ilocos Sur', startDate: '2025-10-05', endDate: '2025-10-07', status: 'completed', guide: 'Maria Santos', participants: 20, budget: 18000 },
  { id: 5, name: 'Mayon Volcano Trek', destination: 'Legazpi, Albay', startDate: '2025-09-12', endDate: '2025-09-15', status: 'cancelled', guide: 'James Rivera', participants: 12, budget: 14400 },
  { id: 6, name: 'Siargao Surf Camp', destination: 'Siargao, Surigao del Norte', startDate: '2026-03-05', endDate: '2026-03-12', status: 'upcoming', guide: 'Carlos Mendoza', participants: 18, budget: 32400 },
  { id: 7, name: 'Tagaytay Highland Retreat', destination: 'Tagaytay, Cavite', startDate: '2026-02-28', endDate: '2026-03-01', status: 'upcoming', guide: 'Maria Santos', participants: 40, budget: 28000 },
  { id: 8, name: 'Coron Diving Safari', destination: 'Coron, Palawan', startDate: '2025-12-10', endDate: '2025-12-15', status: 'completed', guide: 'James Rivera', participants: 10, budget: 20000 },
  { id: 9, name: 'Hundred Islands Day Trip', destination: 'Alaminos, Pangasinan', startDate: '2025-08-20', endDate: '2025-08-20', status: 'completed', guide: 'Carlos Mendoza', participants: 50, budget: 25000 },
  { id: 10, name: 'Mount Pulag Summit', destination: 'Benguet, Philippines', startDate: '2026-04-10', endDate: '2026-04-13', status: 'upcoming', guide: 'James Rivera', participants: 15, budget: 18750 },
  { id: 11, name: 'El Nido Island Hopping', destination: 'El Nido, Palawan', startDate: '2025-07-18', endDate: '2025-07-23', status: 'completed', guide: 'Maria Santos', participants: 22, budget: 44000 },
  { id: 12, name: 'Davao Cultural Tour', destination: 'Davao City', startDate: '2026-01-20', endDate: '2026-01-22', status: 'ongoing', guide: 'Carlos Mendoza', participants: 28, budget: 22400 },
];

export const mockAnnouncements = [
  { id: 1, title: 'New Travel Policy Effective February 2026', content: 'All official travel requests must be submitted at least 15 working days in advance. Requests submitted less than 15 days before the travel date will require special justification and department head approval.', date: '2026-01-20', priority: 'high', status: 'published' },
  { id: 2, title: 'System Maintenance Scheduled — January 30, 2026', content: 'The Triportal system will undergo scheduled maintenance on January 30, 2026 from 10:00 PM to 2:00 AM. All services will be temporarily unavailable during this window.', date: '2026-01-18', priority: 'medium', status: 'published' },
  { id: 3, title: 'Q1 2026 Travel Calendar Now Available', content: 'The official travel calendar for the first quarter of 2026 has been published. All departments are requested to align their travel plans accordingly.', date: '2026-01-10', priority: 'low', status: 'published' },
  { id: 4, title: 'Updated Per Diem Rates for 2026', content: 'The Commission on Audit has released updated per diem rates effective January 1, 2026. Please review the attached guidelines before submitting travel claims.', date: '2026-01-05', priority: 'high', status: 'published' },
  { id: 5, title: 'Reminder: Travel Report Submission Deadline', content: 'All travel reports for December 2025 must be submitted no later than January 31, 2026. Late submissions will not be processed for reimbursement.', date: '2025-12-28', priority: 'medium', status: 'published' },
  { id: 6, title: 'Draft: International Travel Guidelines Update', content: 'Draft guidelines for international travel are under review. Comments and suggestions from department heads are welcome until February 5, 2026.', date: '2026-01-22', priority: 'low', status: 'draft' },
  { id: 7, title: 'Holiday Travel Blackout Dates 2026', content: 'Travel bookings through the portal will not be processed during the following blackout dates: April 9-11, June 12, August 21, November 1-2, December 24-31.', date: '2026-01-15', priority: 'medium', status: 'draft' },
];

export const monthlyBookingStats = [
  { month: 'Aug', bookings: 38, revenue: 76000 },
  { month: 'Sep', bookings: 42, revenue: 84000 },
  { month: 'Oct', bookings: 35, revenue: 70000 },
  { month: 'Nov', bookings: 55, revenue: 110000 },
  { month: 'Dec', bookings: 48, revenue: 96000 },
  { month: 'Jan', bookings: 62, revenue: 124000 },
];

export const summaryStats = {
  totalUsers: 10420,
  totalTrips: 3218,
  activeBookings: 142,
  totalRevenue: 2847500,
};
