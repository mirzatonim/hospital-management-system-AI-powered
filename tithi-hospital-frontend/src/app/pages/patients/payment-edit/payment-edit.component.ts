import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-payment-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-edit.component.html',
  styleUrls: ['./payment-edit.component.css']
})
export class PaymentEditComponent implements OnChanges {
  @Input() show = false;
  @Input() currentBillAmount = 0;
  @Input() currentLessAmount = 0;
  @Input() currentPaidAmount = 0;
  @Input() visitId!: number;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ manualLessAmount: number; paidAmount: number }>();

  editData = {
    manualLessAmount: 0,
    paidAmount: 0
  };

  ngOnChanges(changes: SimpleChanges) {
    // Initialize with current values
    if (this.show) {
        this.editData.manualLessAmount = this.currentLessAmount;
        this.editData.paidAmount = this.currentPaidAmount;
    }
  }

  get netPayable(): number {
    return Math.max(0, this.currentBillAmount - (this.editData.manualLessAmount || 0));
  }

  get dueAmount(): number {
    return Math.max(0, this.netPayable - (this.editData.paidAmount || 0));
  }

  isValid(): boolean {
    const lessAmount = this.editData.manualLessAmount || 0;
    const paidAmount = this.editData.paidAmount || 0;
    return lessAmount >= 0 && paidAmount >= 0 && lessAmount <= this.currentBillAmount;
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    if (this.isValid()) {
      this.save.emit({
        manualLessAmount: this.editData.manualLessAmount || 0,
        paidAmount: this.editData.paidAmount || 0
      });
    }
  }
}
