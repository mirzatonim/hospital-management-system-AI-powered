import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patient } from '../models/patient.model';
import { TestSlip } from '../models/test-slip.model';
import { Visit } from '../models/visit.model';

export interface PatientListResponse {
  patients: Patient[];
  totalAmount: number | null;
  filterDate: string | null;
}

@Injectable({ providedIn: 'root' })
export class PatientService {
  private baseUrl = 'http://localhost:8080/api/patients';

  constructor(private http: HttpClient) {}

  getAll(
    name?: string,
    phone?: string,
    visitDate?: string,
    startDate?: string,
    endDate?: string
  ): Observable<PatientListResponse> {
    let params = new HttpParams();
    if (name) params = params.set('name', name);
    if (phone) params = params.set('phone', phone);
    if (visitDate) params = params.set('visitDate', visitDate);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<PatientListResponse>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/${id}`);
  }

  getVisitsByPatientId(patientId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${patientId}/visits`);
  }

  updatePatient(id: number, patient: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/${id}`, patient);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  deleteVisit(visitId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/visits/${visitId}`);
  }

  getTestSlip(patientId: number): Observable<TestSlip> {
    return this.http.get<TestSlip>(`${this.baseUrl}/${patientId}/test-slip`);
  }
  updateVisitPayment(
    patientId: number,
    visitId: number,
    paymentData: { manualLessAmount: number; paidAmount: number }
  ): Observable<Visit> {
    return this.http.put<Visit>(
      `${this.baseUrl}/${patientId}/visits/${visitId}/payment`,
      paymentData
    );
  }

}
export interface PatientListResponse {
  patients: Patient[];
  totalAmount: number | null;
  filterDate: string | null;
}
