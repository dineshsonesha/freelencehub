// ─── ADMIN MOCK DATA ────────────────────────────────────────────────────────

export const adminProfile = {
  id: 'admin_001',
  name: 'Admin Center',
  email: 'admin@freelancehub.io',
  avatar: 'https://i.pravatar.cc/150?img=60',
  role: 'Super Admin',
};

export const platformStats = {
  totalUsers: 4820,
  activeClients: 1240,
  activeDevelopers: 2380,
  totalJobs: 3102,
  activeJobs: 287,
  completedJobs: 2641,
  totalRevenue: 924500,
  monthlyRevenue: 78200,
  totalCommission: 92450,
  monthlyCommission: 7820,
  disputes: 14,
  resolvedDisputes: 189,
  avgResolutionTime: '1.8 days',
};

export const revenueChart = [
  { month: 'Aug', revenue: 48000, commission: 4800 },
  { month: 'Sep', revenue: 52000, commission: 5200 },
  { month: 'Oct', revenue: 61000, commission: 6100 },
  { month: 'Nov', revenue: 57000, commission: 5700 },
  { month: 'Dec', revenue: 69000, commission: 6900 },
  { month: 'Jan', revenue: 78200, commission: 7820 },
];

export const userGrowthChart = [
  { month: 'Aug', clients: 820, developers: 1600 },
  { month: 'Sep', clients: 920, developers: 1780 },
  { month: 'Oct', clients: 1020, developers: 1920 },
  { month: 'Nov', clients: 1100, developers: 2080 },
  { month: 'Dec', clients: 1180, developers: 2240 },
  { month: 'Jan', clients: 1240, developers: 2380 },
];

export const allUsers = [
  { id: 'c_001', name: 'Sophia Mitchell', email: 'sophia@techventures.io', role: 'client', status: 'active', joined: '2023-03-15', totalSpent: 42850, jobs: 22 },
  { id: 'dev_001', name: 'Carlos Rivera', email: 'carlos@devstudio.io', role: 'developer', status: 'active', joined: '2022-07-10', totalEarned: 68420, completedJobs: 47 },
  { id: 'dev_002', name: 'James Okafor', email: 'james@nodemaster.io', role: 'developer', status: 'active', joined: '2021-11-05', totalEarned: 91200, completedJobs: 62 },
  { id: 'c_002', name: 'Marcus Lee', email: 'marcus@shopify.io', role: 'client', status: 'active', joined: '2024-01-20', totalSpent: 8600, jobs: 5 },
  { id: 'dev_003', name: 'Priya Sharma', email: 'priya@uidesigns.io', role: 'developer', status: 'suspended', joined: '2023-06-18', totalEarned: 32100, completedJobs: 31 },
  { id: 'c_003', name: 'Alice Wong', email: 'alice@startupstudio.io', role: 'client', status: 'active', joined: '2023-09-01', totalSpent: 19200, jobs: 12 },
  { id: 'dev_004', name: 'Luca Ferretti', email: 'luca@backendpro.io', role: 'developer', status: 'active', joined: '2022-03-22', totalEarned: 54800, completedJobs: 38 },
  { id: 'c_004', name: 'Ryan Park', email: 'ryan@digitamagency.io', role: 'client', status: 'inactive', joined: '2024-06-12', totalSpent: 3200, jobs: 3 },
  { id: 'dev_005', name: 'Sarah Chen', email: 'sarah@fullstackstudio.io', role: 'developer', status: 'active', joined: '2021-08-30', totalEarned: 112300, completedJobs: 84 },
  { id: 'c_005', name: 'Omar Hassan', email: 'omar@fintechco.io', role: 'client', status: 'active', joined: '2023-12-14', totalSpent: 24500, jobs: 9 },
];

export const disputes = [
  {
    id: 'dis_001',
    title: 'Incomplete delivery – React Dashboard',
    client: 'Sophia Mitchell',
    developer: 'Carlos Rivera',
    amount: 4200,
    status: 'open',
    priority: 'high',
    created: '2025-01-20',
    description: 'Client claims only 60% of deliverables were completed but full payment was released.',
  },
  {
    id: 'dis_002',
    title: 'Code quality issues – Node.js API',
    client: 'Alice Wong',
    developer: 'Luca Ferretti',
    amount: 2800,
    status: 'under-review',
    priority: 'medium',
    created: '2025-01-18',
    description: 'Developer delivered code with multiple security vulnerabilities not matching the agreed spec.',
  },
  {
    id: 'dis_003',
    title: 'Missed deadline – WordPress Site',
    client: 'Ryan Park',
    developer: 'Priya Sharma',
    amount: 850,
    status: 'resolved',
    priority: 'low',
    created: '2025-01-10',
    description: 'Developer missed deadline by 3 weeks. Resolved with partial refund.',
  },
];

export const commissions = [
  { id: 'com_001', job: 'SaaS Dashboard – TechVentures', developer: 'Carlos Rivera', client: 'Sophia Mitchell', totalAmount: 4200, commission: 420, rate: '10%', date: '2025-01-28', status: 'collected' },
  { id: 'com_002', job: 'Node.js API – TechVentures', developer: 'James Okafor', client: 'Sophia Mitchell', totalAmount: 3200, commission: 320, rate: '10%', date: '2025-01-25', status: 'collected' },
  { id: 'com_003', job: 'Mobile App Design', developer: 'Priya Sharma', client: 'Alice Wong', totalAmount: 1800, commission: 180, rate: '10%', date: '2025-01-20', status: 'pending' },
  { id: 'com_004', job: 'E-commerce Full Stack', developer: 'Sarah Chen', client: 'Omar Hassan', totalAmount: 8400, commission: 840, rate: '10%', date: '2025-01-15', status: 'collected' },
];

export const monitoredProjects = [
  { id: 'mp_001', title: 'SaaS Dashboard – React', client: 'Sophia Mitchell', developer: 'Carlos Rivera', budget: 4200, progress: 65, status: 'on-track', deadline: '2025-02-28' },
  { id: 'mp_002', title: 'Node.js API Platform', client: 'Sophia Mitchell', developer: 'James Okafor', budget: 3200, progress: 100, status: 'completed', deadline: '2025-01-28' },
  { id: 'mp_003', title: 'Health Tracker App', client: 'Alice Wong', developer: 'Sarah Chen', budget: 5800, progress: 30, status: 'at-risk', deadline: '2025-03-01' },
  { id: 'mp_004', title: 'Booking Platform', client: 'Omar Hassan', developer: 'Luca Ferretti', budget: 7200, progress: 55, status: 'on-track', deadline: '2025-04-01' },
];

export const adminMessages = [
  { id: 'msg_001', from: 'Carlos Rivera', to: 'Sophia Mitchell', content: 'Here is the deployment link...', flagged: false, date: '2025-01-28' },
  { id: 'msg_002', from: 'Priya Sharma', to: 'Ryan Park', content: 'I cannot deliver on time due to personal issues...', flagged: true, date: '2025-01-27' },
  { id: 'msg_003', from: 'James Okafor', to: 'Sophia Mitchell', content: 'All endpoints are live on staging...', flagged: false, date: '2025-01-26' },
];

export const systemAlerts = [
  { id: 'al_001', message: '14 active disputes require attention', type: 'warning', time: '1h ago' },
  { id: 'al_002', message: 'Daily revenue exceeded ₹3,000', type: 'success', time: '3h ago' },
  { id: 'al_003', message: 'New user registrations up 18% this week', type: 'info', time: '1d ago' },
  { id: 'al_004', message: 'Priya Sharma account flagged for review', type: 'error', time: '2d ago' },
];
