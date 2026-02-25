package tithi.hospital.tithi_general_hospital.patients.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tithi.hospital.tithi_general_hospital.patients.dto.*;
import tithi.hospital.tithi_general_hospital.patients.service.PatientService;
import tithi.hospital.tithi_general_hospital.reception.dto.VisitDto;
import tithi.hospital.tithi_general_hospital.reception.model.Patient;
import tithi.hospital.tithi_general_hospital.reception.model.Visit;
import tithi.hospital.tithi_general_hospital.reception.repository.PatientRepository;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService service;

    @GetMapping
    public ResponseEntity<PatientListResponse> getAllPatients(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate visitDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {
        PatientListResponse response;

        if (visitDate != null) {
            response = service.findAllWithTotal(name, phone, visitDate);
        } else if (startDate != null || endDate != null) {
            LocalDate start = startDate != null ? startDate : LocalDate.now().minusDays(30);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            response = service.findAllWithTotalInRange(name, phone, start, end);
        } else {
            response = service.findAllWithTotalAll(name, phone);
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public PatientDto getPatientById(@PathVariable Long id) {
        return service.findById(id);
    }

    @GetMapping("/{id}/visits")
    public List<VisitDto> getVisitsByPatientId(@PathVariable Long id) {
        return service.getVisitsByPatientId(id);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientDto> updatePatient(
            @PathVariable Long id,
            @Valid @RequestBody PatientUpdateDto dto
    ) {
        PatientDto updated = service.update(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/visits/{visitId}")
    public ResponseEntity<Void> deleteVisit(@PathVariable Long visitId) {
        service.deleteVisit(visitId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/test-slip")
    public ResponseEntity<TestSlipDto> getTestSlip(@PathVariable Long id) {
        TestSlipDto slip = service.getTestSlip(id);
        return ResponseEntity.ok(slip);
    }

    @PutMapping("/{patientId}/visits/{visitId}/payment")
    public ResponseEntity<VisitDto> updateVisitPayment (
            @PathVariable Long patientId,
            @PathVariable Long visitId,
            @RequestBody PaymentUpdateRequest request) {

        Visit updateVisit = service.updateVisitPayment(visitId, request);
        VisitDto dto = service.toVisitDto(updateVisit);
        return ResponseEntity.ok(dto);
    }
}