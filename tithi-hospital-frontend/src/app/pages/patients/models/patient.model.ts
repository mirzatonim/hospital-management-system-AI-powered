export interface Patient {
  id: number;
  name: string;
  phone: string;
  age: number;
  gender: string;
  bloodGroup?: string;
  address?: string;
  createdAt?: Date;
  updatedAt?: Date;
  totalVisits: number;
  emergencyContact: number;

  // Latest visit information
  visitId?: number;
  latestVisitDate?: Date;

  // Amount details
  latestVisitTotalAmount?: number;    // Total bill amount
  latestVisitPaidAmount?: number;     // Amount paid
  latestVisitDueAmount?: number;      // Amount due
  latestVisitNetAmount?: number;      // Net amount after discounts
  paymentStatus?: string;             // "PAID", "PARTIAL", "UNPAID"

  // For backward compatibility
  latestVisitAmount?: number;
}
