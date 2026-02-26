import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { DatePipe } from '@angular/common';
import { TestSlip } from '../models/test-slip.model';
import { PatientService } from '../services/patients.service';

interface TestSlipData {
  patientName: string;
  patientId: number;
  visitDate: string;
  tests: { name: string; price: number }[];
  totalAmount: number;
}

@Component({
  selector: 'app-test-slip',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './test-slip.component.html',
  styleUrls: ['./test-slip.component.css']
})
export class TestSlipComponent implements OnInit {
  slip: TestSlip | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private patientService: PatientService,
    private location: Location
  ) {}

  ngOnInit() {
    const patientId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadTestSlip(patientId);
  }

  loadTestSlip(patientId: number) {
    this.patientService.getTestSlip(patientId).subscribe({
      next: (slip: any) => {
        this.slip = slip;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Failed to load test slip:', err);
        alert('Failed to load test slip: ' + (err.error?.message || err.message));
        this.loading = false;
      }
    });
  }

  printSlip() {
    window.print();
  }

  getCurrentDate(): Date {
    return new Date();
  }

  goBack() {
    this.location.back();
  }
}
