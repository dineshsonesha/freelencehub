// ─── DEVELOPER MOCK DATA ─────────────────────────────────────────────────────

export const developerProfile = {
  id: 'd_001',
  name: 'Alex Johnson',
  email: 'alex@devhub.io',
  avatar: 'https://i.pravatar.cc/150?img=11',
  title: 'Full-Stack Developer',
  location: 'New York, USA',
  rating: 4.9,
  completedJobs: 47,
  earnings: 38500,
  memberSince: '2022-06-10',
};

export const developerStats = {
  totalProposals: 62,
  activeProposals: 5,
  activeProjects: 3,
  completedProjects: 44,
  totalEarnings: 38500,
  pendingEarnings: 4200,
  profileViews: 890,
  avgRating: 4.9,
};

export const developerProposals = [
  {
    id: 'dp_001',
    jobId: 'j_010',
    jobTitle: 'React Dashboard with Chart.js',
    client: { name: 'David Lee', avatar: 'https://i.pravatar.cc/150?img=55' },
    bidAmount: 2800,
    duration: '2 weeks',
    status: 'pending',
    submittedAt: '2025-01-29',
  },
  {
    id: 'dp_002',
    jobId: 'j_011',
    jobTitle: 'Laravel REST API for Mobile App',
    client: { name: 'Emma White', avatar: 'https://i.pravatar.cc/150?img=43' },
    bidAmount: 3100,
    duration: '3 weeks',
    status: 'shortlisted',
    submittedAt: '2025-01-27',
  },
  {
    id: 'dp_003',
    jobId: 'j_009',
    jobTitle: 'Python Scraper & Data Pipeline',
    client: { name: 'Marcus Brown', avatar: 'https://i.pravatar.cc/150?img=62' },
    bidAmount: 1500,
    duration: '1 week',
    status: 'hired',
    submittedAt: '2025-01-15',
  },
];

export const developerProjects = [
  {
    id: 'proj_001',
    title: 'Python Scraper & Data Pipeline',
    client: { name: 'Marcus Brown', avatar: 'https://i.pravatar.cc/150?img=62' },
    budget: 1500,
    status: 'in-progress',
    progress: 60,
    startDate: '2025-01-16',
    deadline: '2025-02-10',
    milestones: [
      { title: 'Data extraction module', done: true },
      { title: 'Pipeline integration', done: true },
      { title: 'Dashboard connector', done: false },
    ],
  },
  {
    id: 'proj_002',
    title: 'E-commerce Mobile App',
    client: { name: 'Lisa Tran', avatar: 'https://i.pravatar.cc/150?img=20' },
    budget: 4500,
    status: 'in-progress',
    progress: 35,
    startDate: '2025-01-20',
    deadline: '2025-03-01',
    milestones: [
      { title: 'Auth & onboarding', done: true },
      { title: 'Product catalog UI', done: false },
      { title: 'Checkout & payments', done: false },
    ],
  },
];

export const developerWallet = {
  balance: 4200.0,
  pending: 800.0,
  totalEarned: 38500,
  transactions: [
    { id: 'dt_001', type: 'earning', amount: 1500, date: '2025-01-22', note: 'Milestone – Marcus Brown', status: 'completed' },
    { id: 'dt_002', type: 'withdrawal', amount: -2000, date: '2025-01-15', note: 'Bank transfer', status: 'completed' },
    { id: 'dt_003', type: 'earning', amount: 800, date: '2025-01-27', note: 'Partial milestone – Lisa Tran', status: 'pending' },
  ],
};

export const developerListings = [
  {
    id: 'ml_001',
    title: 'React Admin Dashboard Starter',
    category: 'React Component',
    price: 149,
    sales: 34,
    status: 'published',
    thumbnail: 'https://picsum.photos/seed/admin2/400/220',
    technologies: ['React', 'MUI'],
  },
  {
    id: 'ml_002',
    title: 'Django REST Boilerplate',
    category: 'Python Backend',
    price: 89,
    sales: 21,
    status: 'published',
    thumbnail: 'https://picsum.photos/seed/django/400/220',
    technologies: ['Django', 'DRF', 'PostgreSQL'],
  },
];

export const developerJobs = [
  {
    id: 'j_010',
    title: 'React Dashboard with Chart.js',
    category: 'Web Development',
    status: 'open',
    budget: { min: 2000, max: 4000, type: 'fixed' },
    skills: ['React', 'Chart.js', 'REST API'],
    proposals: 8,
    posted: '2025-01-28',
    deadline: '2025-03-10',
    description: 'Build an analytics dashboard with interactive charts and data tables.',
    experience: 'intermediate',
    client: { name: 'David Lee', avatar: 'https://i.pravatar.cc/150?img=55', rating: 4.6 },
  },
  {
    id: 'j_011',
    title: 'Node.js Microservices Architecture',
    category: 'Backend',
    status: 'open',
    budget: { min: 5000, max: 9000, type: 'fixed' },
    skills: ['Node.js', 'Docker', 'Kubernetes', 'AWS'],
    proposals: 4,
    posted: '2025-01-26',
    deadline: '2025-04-01',
    description: 'Architect and implement a scalable microservices backend for a SaaS platform.',
    experience: 'senior',
    client: { name: 'Tech Corp', avatar: 'https://i.pravatar.cc/150?img=50', rating: 5.0 },
  },
  {
    id: 'j_012',
    title: 'Flutter Mobile App for Fitness',
    category: 'Mobile',
    status: 'open',
    budget: { min: 60, max: 100, type: 'hourly' },
    skills: ['Flutter', 'Dart', 'Firebase'],
    proposals: 12,
    posted: '2025-01-25',
    deadline: '2025-03-15',
    description: 'Cross-platform fitness tracking app with workout plans and progress charts.',
    experience: 'junior',
    client: { name: 'StartupX', avatar: 'https://i.pravatar.cc/150?img=48', rating: 4.3 },
  },
];

export const developerMessages = [
  {
    id: 'conv_d01',
    with: { id: 'c_001', name: 'Marcus Brown', avatar: 'https://i.pravatar.cc/150?img=62', online: true },
    lastMessage: 'Can you push the scraper update today?',
    lastTime: '2025-01-29T10:05:00',
    unread: 1,
  },
  {
    id: 'conv_d02',
    with: { id: 'c_002', name: 'Lisa Tran', avatar: 'https://i.pravatar.cc/150?img=20', online: false },
    lastMessage: 'Looks great! Approve milestone 1.',
    lastTime: '2025-01-28T15:30:00',
    unread: 0,
  },
];
