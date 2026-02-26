import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LabTestService } from '../services/lab-test.service';
import { LabTest } from '../models/lab-test.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-lab-test-form',
  templateUrl: './lab-test-form.component.html',
  styleUrls: ['./lab-test-form.component.css'],
  imports: [CommonModule, ReactiveFormsModule]
})
export class LabTestFormComponent implements OnInit {
  @Input() test: LabTest | null = null;
  @Output() close = new EventEmitter<void>();

  form: FormGroup;
  isSubmitting = false;
  isSuccess = false;

  constructor(
    private fb: FormBuilder,
    private labService: LabTestService
  ) {
    this.form = this.fb.group({
      testName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      category: ['', [Validators.maxLength(50)]],
      price: [0, [Validators.required, Validators.min(0.01), Validators.max(999999)]],
      description: ['', [Validators.maxLength(500)]]
    });
  }

  ngOnInit() {
    if (this.test) {
      this.form.patchValue(this.test);
    }
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.isSubmitting = true;
    const payload: LabTest = {
      ...this.form.value,
      active: true
    };

    const request = this.test?.id
      ? this.labService.updateTest(this.test.id, payload)
      : this.labService.createTest(payload);

    request.subscribe({
      next: () => {
        this.isSuccess = true;
        setTimeout(() => {
          this.close.emit();
        }, 1000);
      },
      error: (error) => {
        console.error('Operation failed:', error);
        alert(`Failed to ${this.test ? 'update' : 'create'} test. Please try again.`);
        this.isSubmitting = false;
        this.isSuccess = false;
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  onCancel() {
    if (!this.isSubmitting) {
      this.close.emit();
    }
  }

  // Helper methods for validation messages
  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);

    if (!field?.touched || !field?.errors) return '';

    if (field.errors['required']) {
      return 'This field is required';
    }

    if (field.errors['minlength']) {
      return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    }

    if (field.errors['maxlength']) {
      return `Maximum ${field.errors['maxlength'].requiredLength} characters allowed`;
    }

    if (field.errors['min']) {
      return `Minimum value is ${field.errors['min'].min}`;
    }

    if (field.errors['max']) {
      return `Maximum value is ${field.errors['max'].max}`;
    }

    return 'Invalid value';
  }

  // Check if field is required
  isFieldRequired(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return field?.hasValidator(Validators.required) || false;
  }
}
