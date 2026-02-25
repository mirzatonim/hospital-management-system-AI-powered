package tithi.hospital.tithi_general_hospital.patients.dto;

import lombok.Data;
import java.util.List;

@Data
public class PatientListResponse {
    private List<PatientDto> patients;
    private Double totalAmount;
    private String filterDate;
}