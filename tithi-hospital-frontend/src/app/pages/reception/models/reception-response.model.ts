import { Patient } from '../../patients/models/patient.model';

export interface ReceptionResponse {
  patient: Patient;
  visitDate: string;
  totalAmount: number;
  discountAmount?: number;
  netAmount?: number;
  paidAmount?: number;
  dueAmount?: number;
  // Add other fields your backend returns
}
