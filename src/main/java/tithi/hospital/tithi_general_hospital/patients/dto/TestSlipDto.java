package tithi.hospital.tithi_general_hospital.patients.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class TestSlipDto {
    private Long patientId;
    private String patientName;
    private String phone;
    private Integer age;
    private String gender;
    private LocalDate visitDate;
    private Double totalAmount;
    private Double netAmount;
    private Double discountAmount;
    private Double manualLessAmount;
    private Double paidAmount;
    private Double dueAmount;
    private String paymentStatus;

    private List<TestItemDto> tests;

    @Data
    public static class TestItemDto {
        private String testName;
        private Double price;
    }
}