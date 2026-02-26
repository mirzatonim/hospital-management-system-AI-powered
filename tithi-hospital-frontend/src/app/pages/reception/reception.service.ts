import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReceptionService {
  private baseUrl = 'http://localhost:8080/api/reception';

  constructor(private http: HttpClient) {}

  getTests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/tests`);
  }

  registerPatient(data: any): Observable<any> { // 👈 Use any for now
    return this.http.post<any>(`${this.baseUrl}/register`, data);
  }
}
