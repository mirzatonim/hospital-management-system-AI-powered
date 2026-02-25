package tithi.hospital.tithi_general_hospital.reception.controller;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;
import tithi.hospital.tithi_general_hospital.lab.repository.LabTestRepository;
import tithi.hospital.tithi_general_hospital.reception.dto.PatientRequest;
import tithi.hospital.tithi_general_hospital.reception.model.Visit;
import tithi.hospital.tithi_general_hospital.reception.service.ReceptionService;

import java.util.List;

@RestController
@RequestMapping("/api/reception")
public class ReceptionController {

    private final ReceptionService service;
    private final LabTestRepository labtestRepo;

    public ReceptionController(ReceptionService service, LabTestRepository labtestRepo) {
        this.service = service;
        this.labtestRepo = labtestRepo;
    }

    @GetMapping("/tests")
    public List<LabTest> getAllTests() {
        return labtestRepo.findByActiveTrue();
    }

    @PostMapping("/register")
    public Visit register(@Valid @RequestBody PatientRequest request) {
        return service.registerPatient(request);
    }
}

