export interface TestSlip {
  patientId: number;
  patientName: string;
  phone: string;
  age: number;
  gender: string;
  visitDate: string;
  totalAmount: number;
  tests: TestItem[];

  manualLessAmount?: number;
  netAmount: number;
  paidAmount: number;
  dueAmount: number;
}

export interface TestItem {
  testName: string;
  price: number;
}
