export type UserRole = 'super_admin' | 'admin' | 'accountant';

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ApiMeta {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
}

export interface ApiCollection<T> {
  data: T[];
  meta?: ApiMeta;
}

export interface ApiErrorPayload {
  message: string;
  errors?: Record<string, string[]>;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  role_label?: string;
  status?: 'active' | 'inactive';
  active: boolean;
  avatar_url?: string | null;
  permissions: string[];
  last_login_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone?: string | null;
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface AuthResponse {
  token: string;
  token_type: 'Bearer';
  user: AuthUser;
  expires_at?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  password: string;
  password_confirmation: string;
  token: string;
}

export interface Department {
  id: number;
  name: string;
  code?: string;
  manager_name?: string;
  active?: boolean;
  description?: string;
  status?: 'active' | 'inactive';
  members_count?: number;
  member_count?: number;
}

export interface Position {
  id: number;
  title?: string;
  level?: string;
  active?: boolean;
  name?: string;
  description?: string;
  status?: 'active' | 'inactive';
}

export type MemberStatus = 'active' | 'inactive' | 'suspended' | 'visitor';
export type MemberType = 'employee' | 'contractor' | 'visitor';

export interface Member {
  id: number;
  employee_no?: string;
  first_name?: string;
  last_name?: string;
  member_code?: string;
  full_name: string;
  email?: string | null;
  phone?: string;
  department_id: number;
  department?: Department;
  position_id: number;
  position?: Position;
  status: MemberStatus;
  type?: MemberType;
  badge_id?: number | null;
  badge_code?: string | null;
  avatar_url?: string | null;
  joined_at?: string;
  last_scan_at?: string | null;
  badge_number?: string | null;
  photo_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type BadgeStatus = 'active' | 'expired' | 'revoked' | 'pending';
export type BadgePaperSize = 'credit_card' | 'a6' | 'a4';
export type BadgeOrientation = 'portrait' | 'landscape';

export interface BadgeTemplate {
  id: number;
  template_name?: string;
  name: string;
  status?: 'active' | 'inactive';
  paper_size?: BadgePaperSize;
  orientation?: BadgeOrientation | 'horizontal' | 'vertical';
  logo_position?: string;
  qr_position?: string;
  photo_position?: string;
  background_color: string;
  header_color?: string;
  accent_color: string;
  text_color: string;
  font_style?: string;
  font_size?: number;
  show_expiry_date?: boolean;
  show_signature_line?: boolean;
  show_photo: boolean;
  show_qr: boolean;
  show_department: boolean;
  show_position: boolean;
  layout_options?: Record<string, unknown>;
  footer_text?: string;
  logo_url?: string | null;
}

export interface BadgeTemplateCreatePayload {
  template_name: string;
  orientation: 'horizontal' | 'vertical';
  logo_position: string;
  qr_position: string;
  photo_position: string;
  background_color: string;
  header_color: string;
  text_color: string;
  font_style: string;
  font_size: number;
  show_expiry_date: boolean;
  show_signature_line: boolean;
  layout_options?: Record<string, unknown>;
  status?: 'active' | 'inactive';
}

export interface Badge {
  id: number;
  code?: string;
  badge_number?: string;
  qr_code_value?: string;
  qr_code_url?: string | null;
  member_id: number;
  member?: Member;
  template_id?: number | null;
  template?: BadgeTemplate;
  issued_at?: string;
  expires_at?: string | null;
  status: BadgeStatus;
  printed_at?: string | null;
  printed_count?: number;
  last_printed_at?: string | null;
}

export type ScanDirection = 'entry' | 'exit' | 'both';
export type ScanResult = 'granted' | 'denied' | 'duplicate' | 'expired';

export interface ScanPoint {
  id: number;
  name: string;
  code?: string;
  location?: string;
  direction?: ScanDirection;
  active?: boolean;
  status?: 'active' | 'inactive';
  timezone?: string;
  description?: string;
}

export interface ScanLog {
  id: number;
  member_code_snapshot?: string;
  member_name_snapshot?: string;
  scan_datetime?: string;
  scan_status?: string;
  badge_code?: string;
  badge_number_snapshot?: string;
  member_name?: string;
  member_id?: number | null;
  scan_point_id: number;
  scan_point_name_snapshot?: string;
  scan_point?: ScanPoint;
  direction: Exclude<ScanDirection, 'both'>;
  result: ScanResult;
  reason?: string;
  scanned_at: string;
  operator_name?: string;
  device_label?: string;
}

export interface ScanRequestPayload {
  qr_code_value: string;
  scan_point_id: number;
  scanned_at?: string;
}

export interface ScanResponse {
  status: ScanResult;
  message: string;
  member?: Member | null;
  log: ScanLog;
}

export type ScanLimitType = 'global' | 'department' | 'position' | 'member';

export interface ScanSettings {
  id: number;
  limit_type: ScanLimitType;
  department_id?: number | null;
  position_id?: number | null;
  member_id?: number | null;
  daily_scan_limit: number;
}

export interface OrganizationSettings {
  org_name: string;
  org_code: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  timezone: string;
  website?: string;
  default_badge_template_id?: number | null;
}

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  active?: boolean;
  role_label?: string;
  status?: 'active' | 'inactive';
  last_login_at?: string | null;
}

export interface ActivityLog {
  id: number;
  action: string;
  actor_name: string;
  subject_type: string;
  subject_name: string;
  occurred_at: string;
  summary: string;
}

export interface DashboardMetrics {
  activeMembers: number;
  badgesIssued: number;
  scansToday: number;
  deniedScans: number;
  pendingRenewals: number;
  departments: number;
}

export interface DashboardTrendPoint {
  date: string;
  entries: number;
  exits: number;
  denied: number;
}

export interface RoleSummary {
  role: UserRole;
  users: number;
}

export interface DashboardOverviewData {
  metrics: DashboardMetrics;
  trend: DashboardTrendPoint[];
  roleSummary: RoleSummary[];
  recentActivity: ActivityLog[];
  recentScans: ScanLog[];
}

export interface DashboardChartRow {
  scan_date?: string;
  department_name_snapshot?: string;
  position_name_snapshot?: string;
  scan_point_name_snapshot?: string;
  scan_status?: string;
  total: number;
}

export interface DashboardLastScan {
  id: number;
  member_name?: string;
  member_code?: string;
  department_name?: string;
  position_name?: string;
  scan_point_name?: string;
  scan_status?: string;
  scan_datetime?: string;
  reason?: string;
}

export interface DashboardSummary {
  total_registered_members: number;
  active_members: number;
  total_scans_today: number;
  accepted_scans_today: number;
  rejected_scans_today: number;
  scan_points_count: number;
  members_exceeded_limit_today: number;
  last_scans: DashboardLastScan[];
  charts: {
    trend: DashboardChartRow[];
    by_department: DashboardChartRow[];
    by_position: DashboardChartRow[];
    by_scan_point: DashboardChartRow[];
    by_status: DashboardChartRow[];
  };
}

export interface ReportSnapshot {
  generated_at: string;
  attendance_rate: number;
  average_entry_time: string;
  total_scans: number;
  anomalies: number;
}

export interface DepartmentReportRow {
  name: string;
  scans: number;
  attendanceRate: number;
}

export interface ScanPointReportRow {
  name: string;
  scans: number;
  denied: number;
}

export interface LateArrivalRow {
  member_name: string;
  department_name: string;
  first_scan_at: string;
  minutes_late: number;
}

export interface ReportsData {
  snapshot: ReportSnapshot;
  departmentBreakdown: DepartmentReportRow[];
  scanPointBreakdown: ScanPointReportRow[];
  lateArrivals: LateArrivalRow[];
}

export interface ReportFilters {
  from: string;
  to: string;
  department_id?: number;
  scan_point_id?: number;
}

export interface ReportChartFilters {
  start_date?: string;
  end_date?: string;
  department_id?: number;
  position_id?: number;
  scan_point_id?: number;
  scan_status?: string;
}

export interface ReportChartsData {
  trend: DashboardChartRow[];
  by_department: DashboardChartRow[];
  by_position: DashboardChartRow[];
  by_scan_point: DashboardChartRow[];
  by_status: DashboardChartRow[];
}

export interface MemberFilters {
  search?: string;
  status?: MemberStatus | 'all';
}

export interface BadgeFilters {
  search?: string;
  status?: BadgeStatus | 'all';
}

export interface SelectOption {
  label: string;
  value: string | number;
}
