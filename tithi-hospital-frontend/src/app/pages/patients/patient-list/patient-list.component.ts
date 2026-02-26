import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PatientService, PatientListResponse } from '../services/patients.service';
import { Patient } from '../models/patient.model';
import { CommonModule, DatePipe } from '@angular/common';
import { Subscription, interval } from 'rxjs';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../auth/auth.service';

@Component({
  selector: 'app-patient-list',
  templateUrl: './patient-list.component.html',
  styleUrls: ['./patient-list.component.css'],
  imports: [CommonModule, ReactiveFormsModule, RouterLink, DatePipe]
})
export class PatientListComponent implements OnInit, OnDestroy {
  patients: Patient[] = [];
  totalAmount: number | null = null;
  totalDue: number = 0; // Add this property
  filterDate: string | null = null;
  searchForm: FormGroup;
  private autoRefreshSubscription: Subscription | null = null;
  activeFilter: string = 'today';
  currentSort: { field: string, direction: 'asc' | 'desc' } = { field: 'id', direction: 'asc' };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private patientService: PatientService
  ) {
    const today = new Date().toISOString().split('T')[0];
    this.filterDate = today;
    this.searchForm = this.fb.group({
      name: [''],
      phone: [''],
      visitDate: [today],
      startDate: [''],
      endDate: ['']
    });
  }

  ngOnInit() {
    this.loadPatients();

    this.autoRefreshSubscription = interval(30000).subscribe(() => {
      const currentViewDate = this.searchForm.get('visitDate')?.value;
      const today = new Date().toISOString().split('T')[0];
      if (currentViewDate === today) {
        this.loadPatients();
      }
    });
  }

  ngOnDestroy() {
    if (this.autoRefreshSubscription) {
      this.autoRefreshSubscription.unsubscribe();
    }
  }

  loadPatients() {
    const { name, phone, visitDate, startDate, endDate } = this.searchForm.value;
    this.patientService.getAll(name, phone, visitDate, startDate, endDate).subscribe((response: any) => {

      this.patients = response.patients;
      this.filterDate = response.filterDate || visitDate || 'Selected Period';
      this.totalAmount = response.totalAmount;

//       this.filterDate = response.filterDate || this.searchForm.get('visitDate')?.value;

      // Calculate total due
      this.calculateTotalDue();

      this.sortPatients();
    });
  }

  // Add this method to calculate total due
  calculateTotalDue() {
    this.totalDue = this.patients.reduce((sum, patient) => {
      const dueAmount = patient.latestVisitDueAmount || 0;
      return sum + dueAmount;
    }, 0);
  }

  onSearch() {
    this.activeFilter = 'custom';
    this.loadPatients();
  }

  onReset() {
    const today = new Date().toISOString().split('T')[0];
    this.searchForm.reset({
      name: '',
      phone: '',
      visitDate: today
    });
    this.activeFilter = 'today';
    this.currentSort = { field: 'id', direction: 'asc' };
    this.loadPatients();
  }

  filterByDate(filter: string) {
    this.activeFilter = filter;
    const today = new Date();

    switch (filter) {
      case 'today':
        this.searchForm.patchValue({
          visitDate: today.toISOString().split('T')[0],
          name: '',
          phone: ''
        });
        break;

      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        this.searchForm.patchValue({
          visitDate: yesterday.toISOString().split('T')[0],
          name: '',
          phone: ''
        });
        break;

      case 'week':
        const currentDay = today.getDay();

        let daysToSubtract;
        if (currentDay === 6) {
          daysToSubtract = 0;
        } else {
          daysToSubtract = currentDay + 1;
        }

        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - daysToSubtract);

        this.searchForm.patchValue({
          visitDate: '',
          startDate: startOfWeek.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0],
          name: '',
          phone: ''
        });
        break;

      case 'month':
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        this.searchForm.patchValue({
          visitDate: '',
          startDate: startOfMonth.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0],
          name: '',
          phone: ''
        });
        break;

      case 'all':
        this.searchForm.patchValue({
          visitDate: '',
          startDate: '',
          endDate: '',
          name: '',
          phone: ''
        });
        break;
    }

    this.loadPatients();
  }

  sortPatients() {
    if (!this.currentSort.field) return;

    this.patients.sort((a, b) => {
      let aValue = a[this.currentSort.field as keyof Patient];
      let bValue = b[this.currentSort.field as keyof Patient];

      if (aValue === undefined || aValue === null) return this.currentSort.direction === 'asc' ? -1 : 1;
      if (bValue === undefined || bValue === null) return this.currentSort.direction === 'asc' ? 1 : -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return this.currentSort.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.currentSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  onSort(field: string) {
    if (this.currentSort.field === field) {
      this.currentSort.direction = this.currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.currentSort = { field, direction: 'asc' };
    }
    this.sortPatients();
  }

  getSortIcon(field: string): string {
    if (this.currentSort.field !== field) return '⇅';
    return this.currentSort.direction === 'asc' ? '↑' : '↓';
  }

  get today(): Date {
    return new Date();
  }

  goToReception() {
    this.router.navigate(['/reception']);
  }

  viewTestSlip(patient: Patient) {
    this.router.navigate(['/patients', patient.id, 'test-slip']);
  }

  viewPatientDetails(patient: Patient) {
    this.router.navigate(['/patients', patient.id]);
  }

  editPatient(id: number) {
    this.router.navigate(['/patients/edit', id]);
  }

  deleteVisit(visitId: number) {
    if (confirm('Are you sure you want to delete this visit record?')) {
      this.patientService.deleteVisit(visitId).subscribe({
        next: () => {
          this.loadPatients();
          alert('Record deleted successfully!');
        },
        error: (err) => {
          alert('Failed to delete record: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  get userRole(): string | null {
    return this.authService.getRole();
  }

  onFormSubmit(event: Event) {
    event.preventDefault();
    this.onSearch();
  }

  // Helper method to get payment status class
  getPaymentStatusClass(paymentStatus: string): string {
    switch (paymentStatus?.toUpperCase()) {
      case 'PAID': return 'badge-paid';
      case 'PARTIAL': return 'badge-partial';
      case 'UNPAID': return 'badge-unpaid';
      default: return 'badge-unknown';
    }
  }
}
