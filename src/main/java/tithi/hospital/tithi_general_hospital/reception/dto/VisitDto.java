package tithi.hospital.tithi_general_hospital.reception.dto;

import lombok.Data;
import tithi.hospital.tithi_general_hospital.patients.dto.TestSlipDto;

import java.time.LocalDate;
import java.util.List;

@Data
public class VisitDto {
    private Long id;
    private LocalDate visitDate;
    private String department;
    private String doctorName;
    private String status;
    private Double totalAmount;
    private Double discountAmount;
    private Double paidAmount;
    private Double dueAmount;
    private Double manualLessAmount;

    private List<TestItemDto> tests;

    @Data
    public static class TestItemDto {
        private String testName;
        private Double price;
        private String category;
    }
}