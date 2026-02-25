package tithi.hospital.tithi_general_hospital.reception.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.List;

@Data
public class PatientRequest {

    @NotBlank
    public String name;

    @NotBlank
    @Pattern(regexp = "^01[3-9]\\d{8}$", message = "Invalid BD mobile number")
    public String phone;

    @Min(0) @Max(150)
    public Integer age;

    @NotBlank
    public String gender;

    public String address;
    public String emergencyContact;

    @NotNull @NotEmpty
    public List<Long> testIds;

    public Double discountAmount = 0.0;
    public Double manualLessAmount = 0.0;
    public Double paidAmount = 0.0;
}

