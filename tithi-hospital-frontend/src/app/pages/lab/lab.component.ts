import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { LabTest } from './models/lab-test.model';
import { LabTestService } from './services/lab-test.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LabTestFormComponent } from './lab-test-form/lab-test-form.component';

@Component({
  selector: 'app-lab',
  templateUrl: './lab.component.html',
  styleUrls: ['./lab.component.css'],
  imports: [CommonModule, LabTestFormComponent, ReactiveFormsModule, RouterModule]
})
export class LabComponent implements OnInit {
  breadcrumbs = [
    { label: 'Home', link: '/' },
    { label: 'Lab', link: '/lab' }
  ];

  tests: LabTest[] = [];
  loading = false;
  showForm = false;
  editingTest: LabTest | null = null;

  constructor(
    private labService: LabTestService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadTests();
  }

  loadTests() {
    this.loading = true;
    this.labService.getAllTests().subscribe({
      next: (tests: LabTest[]) => {
        this.tests = tests;
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
        alert('Failed to load lab tests');
      }
    });
  }

  openCreateForm() {
    this.editingTest = null;
    this.showForm = true;
  }

  openEditForm(test: LabTest) {
    this.editingTest = { ...test };
    this.showForm = true;
  }

  onFormClose() {
    this.showForm = false;
    this.editingTest = null;
    this.loadTests(); // Refresh list
  }

  toggleActive(test: LabTest) {
    const newActive = !test.active;
    if (confirm(`Are you sure you want to ${newActive ? 'activate' : 'deactivate'} "${test.testName}"?`)) {
      this.labService.toggleActive(test.id!, newActive).subscribe({
        next: () => this.loadTests(),
        error: () => alert('Failed to update test status')
      });
    }
  }
}
