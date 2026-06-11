import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import type { SvgIconComponent } from '@mui/icons-material';

import type { UserRole } from '../api/types';

export type NavItem = {
  label: string;
  path: string;
  icon: SvgIconComponent;
  roles: UserRole[];
  permissions?: string[];
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard/admin',
    icon: DashboardOutlinedIcon,
    roles: ['admin'],
  },
  {
    label: 'Dashboard',
    path: '/dashboard/super-admin',
    icon: DashboardOutlinedIcon,
    roles: ['super_admin'],
  },
  {
    label: 'Dashboard',
    path: '/dashboard/accountant',
    icon: DashboardOutlinedIcon,
    roles: ['accountant'],
  },
  {
    label: 'Members',
    path: '/management/members',
    icon: GroupsOutlinedIcon,
    roles: ['super_admin', 'admin'],
    permissions: ['members.manage'],
  },
  {
    label: 'Organization Settings',
    path: '/management/org-settings',
    icon: SettingsOutlinedIcon,
    roles: ['super_admin', 'admin'],
    permissions: ['organization_settings.manage'],
  },
  {
    label: 'Users',
    path: '/management/users',
    icon: AdminPanelSettingsOutlinedIcon,
    roles: ['super_admin'],
    permissions: ['users.manage'],
  },
  {
    label: 'Badges',
    path: '/badges',
    icon: BadgeOutlinedIcon,
    roles: ['super_admin', 'admin'],
    permissions: ['badges.manage'],
  },
  {
    label: 'Scanning',
    path: '/scanner',
    icon: QrCodeScannerOutlinedIcon,
    roles: ['super_admin', 'admin'],
    permissions: ['scans.perform'],
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: AssessmentOutlinedIcon,
    roles: ['super_admin', 'admin', 'accountant'],
    permissions: ['reports.view'],
  },
  {
    label: 'My Profile',
    path: '/profile',
    icon: PersonOutlineOutlinedIcon,
    roles: ['super_admin', 'admin', 'accountant'],
  },
  {
    label: 'Settings',
    path: '/management/settings',
    icon: SettingsOutlinedIcon,
    roles: ['super_admin', 'admin'],
  },
];
