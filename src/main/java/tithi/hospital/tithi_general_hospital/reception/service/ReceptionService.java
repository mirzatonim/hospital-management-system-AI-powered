package tithi.hospital.tithi_general_hospital.reception.service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;
import tithi.hospital.tithi_general_hospital.lab.repository.LabTestRepository;
import tithi.hospital.tithi_general_hospital.reception.dto.PatientRequest;
import tithi.hospital.tithi_general_hospital.reception.model.Patient;
import tithi.hospital.tithi_general_hospital.reception.model.Visit;
import tithi.hospital.tithi_general_hospital.reception.model.VisitTest;
import tithi.hospital.tithi_general_hospital.reception.repository.PatientRepository;
import tithi.hospital.tithi_general_hospital.reception.repository.VisitRepository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReceptionService {

    private final PatientRepository patientRepo;
    private final LabTestRepository labtestRepo;
    private final VisitRepository visitRepo;

    @Transactional
    public Visit registerPatient(PatientRequest request) {
        if (request.getTestIds() == null || request.getTestIds().isEmpty()) {
            throw new IllegalArgumentException("At least one test must be selected");
        }

        List<LabTest> tests = labtestRepo.findActiveByIds(request.testIds);
        if (tests.size() != request.testIds.size()) {
            throw new IllegalArgumentException("One or more selected tests are inactive or invalid");
        }

        Patient patient = patientRepo.findByPhone(request.phone)
                .orElseGet(() -> {
                    Patient newP = new Patient();
                    newP.setName(request.name);
                    newP.setPhone(request.phone);
                    newP.setAge(request.age);
                    newP.setGender(request.gender);
                    newP.setAddress(request.address);
                    return patientRepo.save(newP);
                });

        Visit visit = new Visit();
        visit.setPatient(patient);
        visit.setVisitDate(LocalDate.now());

        // Calculate amounts
        double baseTotal = tests.stream().mapToDouble(LabTest::getPrice).sum();
        double discount = request.getDiscountAmount() != null ? request.getDiscountAmount() : 0.0;
        double manualLess = request.getManualLessAmount() != null ? request.getManualLessAmount() : 0.0;
        double paid = request.getPaidAmount() != null ? request.getPaidAmount() : 0.0;

        double finalAmount = Math.max(0, baseTotal - discount - manualLess);
        double dueAmount = Math.max(0, finalAmount - paid);

        List<VisitTest> visitTests = new ArrayList<>();
        for (LabTest test : tests) {
            VisitTest vt = new VisitTest();
            vt.setVisit(visit);
            vt.setLabTest(test);
            vt.setPriceAtVisit(test.getPrice());
            visitTests.add(vt);
        }

        visit.setTests(visitTests);
        visit.setTotalAmount(baseTotal);
        visit.setDiscountAmount(discount);
        visit.setManualLessAmount(manualLess);
        visit.setPaidAmount(paid);
        visit.setDueAmount(dueAmount);

        return visitRepo.save(visit);
    }
}