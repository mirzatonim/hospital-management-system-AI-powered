import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ReceptionService } from './reception.service';
import { LabTest } from '../lab/models/lab-test.model';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

interface PatientCreateRequest {
  name: string;
  age: number;
  gender: string;
  phone: string;
  address?: string;
  emergencyContact?: string;
  testIds: number[];
  discountAmount?: number;
  manualLessAmount?: number;
  paidAmount?: number;
}

@Component({
  standalone: true,
  selector: 'app-reception',
  templateUrl: './reception.component.html',
  styleUrls: ['./reception.component.css'],
  imports: [ReactiveFormsModule, CommonModule, RouterModule]
})
export class ReceptionComponent implements OnInit {

  breadcrumbs = [
    { label: 'Home', link: '/dashboard' },
    { label: 'Reception', link: '/reception' }
  ];

  patientForm!: FormGroup;
  tests: LabTest[] = [];
  selectedTests: LabTest[] = [];
  submitted = false;
  loading = false;

  genders = ['Male', 'Female', 'Other'];

  constructor(
    private fb: FormBuilder,
    private service: ReceptionService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initForm();
    this.loadTests();
  }

  initForm() {
    this.patientForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      age: ['', [Validators.required, Validators.min(0), Validators.max(150)]],
      gender: ['Male', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^01[3-9]\\d{8}$')]],
      address: [''],
      emergencyContact: ['', [Validators.pattern('^01[3-9]\\d{8}$')]],

      // Payment fields
      discountAmount: [0, [Validators.min(0)]],
      manualLessAmount: [0, [Validators.min(0)]],
      paidAmount: [0, [Validators.min(0)]]
    });
  }

  loadTests() {
    this.service.getTests().subscribe({
      next: (tests) => this.tests = tests,
      error: (err) => {
        console.error('Failed to load tests:', err);
        alert('Failed to load available tests. Please refresh the page.');
      }
    });
  }

  addToCart(test: LabTest) {
    if (!this.isTestSelected(test.id)) {
      this.selectedTests.push({...test});
    }
  }

  removeFromCart(testId: number) {
    this.selectedTests = this.selectedTests.filter(t => t.id !== testId);
  }

  isTestSelected(testId: number): boolean {
    return this.selectedTests.some(t => t.id === testId);
  }

  // Get total test amount (sum of all test prices)
  get totalTestAmount(): number {
    return this.selectedTests.reduce((sum, test) => sum + (test.price || 0), 0);
  }

  // Get discount amount from form
  get discountAmount(): number {
    const value = this.patientForm.get('discountAmount')?.value;
    return value ? Number(value) : 0;
  }

  // Get manual less amount from form
  get manualLessAmount(): number {
    const value = this.patientForm.get('manualLessAmount')?.value;
    return value ? Number(value) : 0;
  }

  // Calculate net payable amount
  get netAmount(): number {
    const total = this.totalTestAmount;
    const discount = this.discountAmount;
    const manualLess = this.manualLessAmount;

    let net = total;

    // Apply discount (not more than total)
    if (discount > 0) {
      net -= Math.min(discount, total);
    }

    // Apply manual less (not more than remaining)
    if (manualLess > 0) {
      net -= Math.min(manualLess, net);
    }

    // Ensure net amount is not negative
    return Math.max(net, 0);
  }

  // Get paid amount from form
  get paidAmount(): number {
    const value = this.patientForm.get('paidAmount')?.value;
    return value ? Number(value) : 0;
  }

  // Get due amount (net amount - paid amount)
  get dueAmount(): number {
    const net = this.netAmount;
    const paid = this.paidAmount;
    return Math.max(net - paid, 0);
  }

  onSubmit() {
    if (this.patientForm.invalid || this.selectedTests.length === 0) {
      this.markFormGroupTouched();

      if (this.selectedTests.length === 0) {
        alert('Please select at least one test.');
      }
      return;
    }

    this.loading = true;
    const formData = this.patientForm.value;

    const request: PatientCreateRequest = {
      name: formData.name,
      age: formData.age,
      gender: formData.gender,
      phone: formData.phone,
      testIds: this.selectedTests.map(t => t.id!),
      ...(formData.address && { address: formData.address }),
      ...(formData.emergencyContact && { emergencyContact: formData.emergencyContact }),
      ...(formData.discountAmount > 0 && { discountAmount: formData.discountAmount }),
      ...(formData.manualLessAmount > 0 && { manualLessAmount: formData.manualLessAmount }),
      ...(formData.paidAmount > 0 && { paidAmount: formData.paidAmount })
    };

    this.service.registerPatient(request).subscribe({
      next: (response: any) => {
        this.loading = false;
//         alert('Patient registered successfully!');
        this.resetForm();
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        this.loading = false;
        let errorMessage = 'Registration failed';

        if (err.status === 0) {
          errorMessage = 'Cannot connect to server. Please check your connection.';
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.message) {
          errorMessage = err.message;
        }

        alert('Registration failed: ' + errorMessage);
      }
    });
  }

  markFormGroupTouched() {
    Object.values(this.patientForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }

  resetForm() {
    this.patientForm.reset({
      gender: 'Male',
      discountAmount: 0,
      manualLessAmount: 0,
      paidAmount: 0
    });
    this.selectedTests = [];
    this.submitted = false;
  }
}
