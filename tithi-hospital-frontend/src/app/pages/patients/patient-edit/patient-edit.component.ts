import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PatientService } from '../services/patients.service';
import { Patient } from '../models/patient.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-patient-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './patient-edit.component.html',
  styleUrls: ['./patient-edit.component.css']
})
export class PatientEditComponent implements OnInit {
  patientId!: number;
  editForm!: FormGroup;
  loading = false;
  saving = false;
  error: string | null = null;
  patientName: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private patientService: PatientService
  ) {}

  ngOnInit() {
    this.patientId = Number(this.route.snapshot.paramMap.get('id'));
    this.initializeForm();
    this.loadPatient();
  }

  initializeForm() {
    this.editForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10,11}$/)]],
      age: [0, [Validators.required, Validators.min(0), Validators.max(150)]],
      gender: ['Male', Validators.required],
      address: ['', Validators.required],
      email: ['', [Validators.email]],
      emergencyContact: [''],
      bloodGroup: [''],
      occupation: [''],
      maritalStatus: ['Single']
    });
  }

  loadPatient() {
    this.loading = true;
    this.patientService.getById(this.patientId).subscribe({
      next: (patient: any) => {
        this.patientName = patient.name;
        this.editForm.patchValue({
          name: patient.name || '',
          phone: patient.phone || '',
          age: patient.age || 0,
          gender: patient.gender || 'Male',
          address: patient.address || '',
          email: patient.email || '',
          emergencyContact: patient.emergencyContact || '',
          bloodGroup: patient.bloodGroup || '',
          occupation: patient.occupation || '',
          maritalStatus: patient.maritalStatus || 'Single'
        });
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Failed to load patient data';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onSubmit() {
    if (this.editForm.invalid) {
      this.markFormGroupTouched(this.editForm);
      return;
    }

    this.saving = true;
    const updatedData = this.editForm.value;

    this.patientService.updatePatient(this.patientId, updatedData).subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/patients', this.patientId]);
      },
      error: (err: any) => {
        this.saving = false;
        this.error = 'Failed to update patient. Please try again.';
        console.error(err);
      }
    });
  }

  cancel() {
    if (this.editForm.dirty) {
      if (confirm('You have unsaved changes. Are you sure you want to leave?')) {
        this.router.navigate(['/patients', this.patientId]);
      }
    } else {
      this.router.navigate(['/patients', this.patientId]);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.editForm.get(fieldName);
    if (!field || !field.errors || !field.touched) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    if (field.errors['maxlength']) return `Maximum ${field.errors['maxlength'].requiredLength} characters allowed`;
    if (field.errors['pattern']) {
      if (fieldName === 'phone') return 'Please enter a valid 10-11 digit phone number';
      return 'Invalid format';
    }
    if (field.errors['email']) return 'Please enter a valid email address';
    if (field.errors['min']) return `Minimum value is ${field.errors['min'].min}`;
    if (field.errors['max']) return `Maximum value is ${field.errors['max'].max}`;

    return 'Invalid value';
  }
}
