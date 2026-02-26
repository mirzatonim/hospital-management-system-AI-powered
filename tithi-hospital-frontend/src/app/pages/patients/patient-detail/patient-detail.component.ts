import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterModule, Router } from '@angular/router';
import { PatientService } from '../services/patients.service';
import { Patient } from '../models/patient.model';
import { Visit } from '../models/visit.model';
import { CommonModule } from '@angular/common';
import { PaymentEditComponent } from '../payment-edit/payment-edit.component';


@Component({
  selector: 'app-patient-detail',
  templateUrl: './patient-detail.component.html',
  styleUrls: ['./patient-detail.component.css'],
  imports: [CommonModule, RouterModule, PaymentEditComponent]
})
export class PatientDetailComponent implements OnInit {

  breadcrumbs = [
    { label: 'Home', link: '/' },
    { label: 'Patients', link: '/patients' }
  ];
  patient: Patient | null = null;
  visits: Visit[] = [];
  loading = true;
  error: string | null = null;

  expandedVisits: Set<number> = new Set();

  showPaymentModal = false;
  selectedVisitForEdit: Visit | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/patients']);
      return;
    }
    this.breadcrumbs.push({ label: `Patient #${id}`, link: '' });
    this.loadPatient(id);
    this.loadVisits(id);
  }

  loadPatient(id: number) {
    this.patientService.getById(id).subscribe({
      next: (patient) => {
        this.patient = patient;
        this.loading = false;
      },
      error: (err) => {
        this.handleError('Failed to load patient details');
        this.loading = false;
      }
    });
  }

  loadVisits(patientId: number) {
    this.patientService.getVisitsByPatientId(patientId).subscribe({
      next: (visits) => {
        this.visits = visits;
      },
      error: (err) => {
        console.warn('Could not load visit history:', err);
        this.visits = [];
      }
    });
  }

  toggleVisit(visitId: number) {
    if (this.expandedVisits.has(visitId)) {
      this.expandedVisits.delete(visitId);
    }  else {
      this.expandedVisits.add(visitId);
    }
  }

  isVisitExpanded(visitId: number): boolean {
    return this.expandedVisits.has(visitId);
  }

  scheduleVisit() {
    this.router.navigate(['/reception']);
  }

  private handleError(message: string) {
    this.error = message;
    this.loading = false;
    console.error(message);
  }

  editPatient(id: number) {
    this.router.navigate(['/patients/edit', id]);
  }

  openPaymentEdit(visit: Visit) {
    this.selectedVisitForEdit = visit;
    this.showPaymentModal = true;
  }

  onModalClose() {
    this.showPaymentModal = false;
    this.selectedVisitForEdit = null;
  }

  onPaymentSave(paymentData: { manualLessAmount : number; paidAmount: number }) {
    if (!this.selectedVisitForEdit) return;

    const patientId = this.patient?.id || 0;
    const visitId = this.selectedVisitForEdit.id;

    this.patientService.updateVisitPayment(patientId, visitId, paymentData).subscribe({
      next: (updatedVisit) => {
        const index = this.visits.findIndex(v => v.id === visitId);
        if (index !== -1) {
          this.visits[index] = updatedVisit;
        }
        this.refreshPatientData();

        this.onModalClose();
        alert('Payment updated successfully!');
      },
      error: (err: any) => {
        alert('Failed to update payment: ' + (err.error?.message || err.message));
      }
    });
  }

  private refreshPatientData() {
    if (this.patient?.id) {
        this.loadPatient(this.patient.id);
        this.loadVisits(this.patient.id);
    }

  }
}
