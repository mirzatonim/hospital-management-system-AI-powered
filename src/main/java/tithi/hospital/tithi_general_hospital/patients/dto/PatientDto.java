package tithi.hospital.tithi_general_hospital.patients.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class PatientDto {
    private Long id;
    private String name;
    private String phone;
    private Integer age;
    private String gender;
    private String bloodGroup;
    private String address;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private int totalVisits;

    // Latest visit information
    private Long visitId;
    private LocalDate latestVisitDate;

    // Amount details
    private Double latestVisitTotalAmount;    // Total bill amount
    private Double latestVisitPaidAmount;     // Amount paid
    private Double latestVisitDueAmount;      // Amount due
    private Double latestVisitNetAmount;      // Net amount after discounts (total - discount - manual less)
    private String paymentStatus;             // "PAID", "PARTIAL", "UNPAID"

    // For backward compatibility
    private Double latestVisitAmount;
}