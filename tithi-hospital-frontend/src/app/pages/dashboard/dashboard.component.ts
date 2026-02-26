// dashboard.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from './service/dashboard.service';
import { DashboardStats } from './models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats: DashboardStats | null = null;
  loading = false;
  error: string | null = null;
  currentTime: Date = new Date();
  private timeInterval: any;

  quickActions = [
    { icon: '➕', label: 'New Patient', route: '/reception', color: 'blue' },
    { icon: '📅', label: 'Appointment', route: '/appointments', color: 'green' },
    { icon: '💊', label: 'Prescription', route: '/prescriptions', color: 'purple' },
    { icon: '💰', label: 'Billing', route: '/billing', color: 'orange' },
    { icon: '📋', label: 'Lab Test', route: '/lab', color: 'red' },
    { icon: '👨‍⚕️', label: 'Doctors', route: '/doctors', color: 'teal' }
  ];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    // Start live clock
    this.startLiveClock();

    // Load dashboard stats
    this.loadDashboardStats();
  }

  ngOnDestroy() {
    this.stopLiveClock();
  }

  startLiveClock() {
    this.timeInterval = setInterval(() => {
      this.currentTime = new Date();
    }, 1000);
  }

  stopLiveClock() {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
    }
  }

  getGreeting(): string {
    const hour = this.currentTime.getHours();
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  }

  loadDashboardStats() {
    this.loading = true;
    this.error = null;

    this.dashboardService.getDashboardStats().subscribe({
      next: (data: any) => {
        this.stats = this.formatDashboardData(data);
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err.message || 'Failed to load dashboard data. Please try again.';
        this.loading = false;
        console.error('Error loading dashboard stats:', err);
      }
    });
  }

  formatDashboardData(data: any): DashboardStats {
    return {
      totalPatients: data.totalPatients || 0,
      totalDoctors: data.totalDoctors || 0,
      totalStaffs: data.totalStaffs || 0,
      totalTests: data.totalTests || 0,
      todayRegistrations: data.todayRegistrations || 0,
      todayCollection: data.todayCollection || 0,
      recentActivities: data.recentActivities || []
    };
  }

  getActionIcon(action: string): string {
    const iconMap: { [key: string]: string } = {
      'PATIENT_REGISTERED': '👤',
      'TEST_COMPLETED': '🔬',
      'PAYMENT_RECEIVED': '💰',
      'APPOINTMENT': '📅',
      'PRESCRIPTION': '💊',
      'ADMISSION': '🏥',
      'DISCHARGE': '✅',
      'CHECKUP': '🩺',
      'LAB_REPORT': '📋',
      'MEDICINE': '💊'
    };
    return iconMap[action] || '📋';
  }

  getActionColor(action: string): string {
    const colorMap: { [key: string]: string } = {
      'PATIENT_REGISTERED': 'patient',
      'TEST_COMPLETED': 'test',
      'PAYMENT_RECEIVED': 'payment',
      'APPOINTMENT': 'success',
      'PRESCRIPTION': 'warning',
      'ADMISSION': 'primary',
      'DISCHARGE': 'success'
    };
    return colorMap[action] || 'default';
  }
}
