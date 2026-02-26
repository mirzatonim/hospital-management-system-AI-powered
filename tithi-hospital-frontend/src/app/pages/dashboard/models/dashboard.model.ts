export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalStaffs: number;
  totalTests: number;
  todayRegistrations: number;
  todayCollection: number;
  recentActivities: ActivityLog[];
}

export interface ActivityLog {
  action: string;
  description: string;
  performedBy: string;
  timestamp: string;
  entityType: string;
  entityId: number;
}
