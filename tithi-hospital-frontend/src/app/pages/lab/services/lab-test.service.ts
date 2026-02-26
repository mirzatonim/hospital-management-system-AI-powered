import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LabTest } from '../models/lab-test.model';

@Injectable({ providedIn: 'root' })
export class LabTestService {
  private baseUrl = 'http://localhost:8080/api/lab/tests';

  constructor(private http: HttpClient) {}

  getAllTests(): Observable<LabTest[]> {
    return this.http.get<LabTest[]>(this.baseUrl);
  }

  createTest(test: LabTest): Observable<LabTest> {
    return this.http.post<LabTest>(this.baseUrl, test);
  }

  updateTest(id: number, test: LabTest): Observable<LabTest> {
    return this.http.put<LabTest>(`${this.baseUrl}/${id}`, test);
  }

  toggleActive(id: number, active: boolean): Observable<void> {
    const url = active
      ? `${this.baseUrl}/${id}/activate`
      : `${this.baseUrl}/${id}/deactivate`;
    return this.http.post<void>(url, {});
  }
}
