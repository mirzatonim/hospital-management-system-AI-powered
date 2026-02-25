package tithi.hospital.tithi_general_hospital.patients.dto;

import lombok.Data;

@Data
public class PaymentUpdateRequest {
    private Double manualLessAmount;
    private Double paidAmount;
}
