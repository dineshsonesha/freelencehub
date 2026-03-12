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
} from '@mui/icons-material';

export const clientNav = [
  { label: 'Dashboard',    path: '/client/dashboard',     icon: DashboardOutlined },
  { label: 'Post a Job',   path: '/client/post-job',      icon: AddCircleOutlined },
  { label: 'My Jobs',      path: '/client/my-jobs',       icon: WorkOutlined },
  { label: 'Marketplace',  path: '/client/marketplace',   icon: WorkOutlined },
  { label: 'My Purchases', path: '/client/marketplace/purchases', icon: ListAltOutlined },
  { label: 'All Proposals',path: '/client/all-proposals', icon: ListAltOutlined },
  { label: 'Statistics',   path: '/client/statistics',    icon: BarChartOutlined },
  { label: 'Wallet',       path: '/client/wallet',        icon: AccountBalanceWalletOutlined },
  { label: 'Profile',      path: '/client/profile',       icon: PersonOutlined },
  { label: 'Settings',     path: '/client/settings',      icon: SettingsOutlined },
];

export const developerNav = [
  { label: 'Dashboard',       path: '/developer/dashboard',       icon: DashboardOutlined },
  { label: 'Find Jobs',        path: '/developer/find-jobs',       icon: FindInPageOutlined },
  { label: 'Marketplace',      path: '/developer/marketplace',     icon: WorkOutlined },
  { label: 'Sell Project',     path: '/developer/sell-project',    icon: AddCircleOutlined },
  { label: 'My Listings',      path: '/developer/marketplace-manage', icon: ListAltOutlined },
  { label: 'My Purchases',     path: '/developer/marketplace/purchases', icon: DescriptionOutlined },
  { label: 'My Proposals',     path: '/developer/my-proposals',    icon: DescriptionOutlined },
  { label: 'Active Projects',  path: '/developer/active-projects', icon: AssignmentOutlined },
  { label: 'Wallet',           path: '/developer/wallet',          icon: AccountBalanceWalletOutlined },
  { label: 'Statistics',        path: '/developer/statistics',      icon: BarChartOutlined },
  { label: 'Profile',          path: '/developer/profile',         icon: PersonOutlined },
  { label: 'Settings',         path: '/developer/settings',        icon: SettingsOutlined },
];

export const adminNav = [
  { label: 'Dashboard',        path: '/admin/dashboard',   icon: DashboardOutlined },
  { label: 'Marketplace',      path: '/admin/marketplace', icon: WorkOutlined },
  { label: 'Commission',       path: '/admin/commission',  icon: MonetizationOnOutlined },
  { label: 'Disputes',         path: '/admin/disputes',    icon: GavelOutlined },
  { label: 'Manage Users',     path: '/admin/users',       icon: PeopleOutlined },
  { label: 'Monitor Tasks',    path: '/admin/tasks',       icon: WorkOutlined },
  { label: 'Statistics',        path: '/admin/statistics',  icon: BarChartOutlined },
  { label: 'Settings',         path: '/admin/settings',    icon: SettingsOutlined },
];
