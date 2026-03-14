import {
  DashboardOutlined,
  WorkOutlined,
  PersonOutlined,
  AccountBalanceWalletOutlined,
  SettingsOutlined,
  ListAltOutlined,
  AddCircleOutlined,
  PeopleOutlined,
  BarChartOutlined,
  GavelOutlined,
  MonetizationOnOutlined,
  AssignmentOutlined,
  FindInPageOutlined,
  SensorsOutlined,
  DescriptionOutlined,
  StorefrontOutlined,
} from '@mui/icons-material';

export const clientNav = [
  { label: 'Dashboard',    path: '/client/dashboard',     icon: DashboardOutlined },
  { label: 'Marketplace',  path: '/marketplace/projects', icon: StorefrontOutlined },
  { label: 'My Purchases', path: '/marketplace/my-purchases', icon: ListAltOutlined },
  { label: 'Post a Job',   path: '/client/post-job',      icon: AddCircleOutlined },
  { label: 'My Jobs',      path: '/client/my-jobs',       icon: WorkOutlined },
  { label: 'All Proposals',path: '/client/all-proposals', icon: ListAltOutlined },
  { label: 'Statistics',   path: '/client/statistics',    icon: BarChartOutlined },
  { label: 'Wallet',       path: '/client/wallet',        icon: AccountBalanceWalletOutlined },
  { label: 'Profile',      path: '/client/profile',       icon: PersonOutlined },
  { label: 'Settings',     path: '/client/settings',      icon: SettingsOutlined },
];

export const developerNav = [
  { label: 'Dashboard',       path: '/developer/dashboard',       icon: DashboardOutlined },
  { label: 'Marketplace',     path: '/marketplace/projects',      icon: StorefrontOutlined },
  { label: 'Sell Project',    path: '/marketplace/sell',          icon: AddCircleOutlined },
  { label: 'Sales & Listings', path: '/marketplace/my-purchases',  icon: MonetizationOnOutlined },
  { label: 'Find Jobs',        path: '/developer/find-jobs',       icon: FindInPageOutlined },
  { label: 'My Proposals',     path: '/developer/my-proposals',    icon: DescriptionOutlined },
  { label: 'Active Projects',  path: '/developer/active-projects', icon: AssignmentOutlined },
  { label: 'Wallet',           path: '/developer/wallet',          icon: AccountBalanceWalletOutlined },
  { label: 'Statistics',        path: '/developer/statistics',      icon: BarChartOutlined },
  { label: 'Profile',          path: '/developer/profile',         icon: PersonOutlined },
  { label: 'Settings',         path: '/developer/settings',        icon: SettingsOutlined },
];

export const adminNav = [
  { label: 'Dashboard',        path: '/admin/dashboard',   icon: DashboardOutlined },
  { label: 'Commission',       path: '/admin/commission',  icon: MonetizationOnOutlined },
  { label: 'Marketplace',      path: '/admin/marketplace', icon: StorefrontOutlined },
  { label: 'Disputes',         path: '/admin/disputes',    icon: GavelOutlined },
  { label: 'Manage Users',     path: '/admin/users',       icon: PeopleOutlined },
  { label: 'Monitor Tasks',    path: '/admin/tasks',       icon: WorkOutlined },
  { label: 'Statistics',        path: '/admin/statistics',  icon: BarChartOutlined },
  { label: 'Settings',         path: '/admin/settings',    icon: SettingsOutlined },
];
