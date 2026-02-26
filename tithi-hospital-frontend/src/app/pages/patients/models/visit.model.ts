export interface Visit {
  id: number;
  visitDate: string;
  department: string;
  doctorName: string;
  status?: 'pending' | 'completed' | 'cancelled';
  amount?: number;
  totalAmount?: number;
  manualLessAmount?: number;
  paidAmount?: number;
  dueAmount?: number;
  paymentStatus?: 'PAID' | 'PARTIAL' | 'UNPAID';
  tests: TestItem[];
}

export interface TestItem {
  testName: string;
  price: number;
  category: string;
}
