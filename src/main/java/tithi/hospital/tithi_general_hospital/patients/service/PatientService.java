package tithi.hospital.tithi_general_hospital.patients.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tithi.hospital.tithi_general_hospital.patients.dto.*;
import tithi.hospital.tithi_general_hospital.reception.dto.VisitDto;
import tithi.hospital.tithi_general_hospital.reception.model.Patient;
import tithi.hospital.tithi_general_hospital.reception.model.Visit;
import tithi.hospital.tithi_general_hospital.reception.repository.PatientRepository;
import tithi.hospital.tithi_general_hospital.reception.repository.VisitRepository;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepo;
    private final VisitRepository visitRepo;

    public PatientListResponse findAllWithTotal(String name, String phone, LocalDate visitDate) {
        PatientListResponse response = new PatientListResponse();

        List<Visit> visits = visitRepo.findByVisitDate(visitDate);

        if (name != null || phone != null) {
            visits = visits.stream()
                    .filter(v -> {
                        boolean nameMatch = name == null ||
                                v.getPatient().getName().toLowerCase().contains(name.toLowerCase());
                        boolean phoneMatch = phone == null ||
                                v.getPatient().getPhone().contains(phone);
                        return nameMatch && phoneMatch;
                    })
                    .collect(Collectors.toList());
        }

        List<PatientDto> patients = visits.stream()
                .map(v -> toDto(v.getPatient(), v))
                .collect(Collectors.toList());

        // ✅ Sum all paid amounts with null check
        Double total = visits.stream()
                .mapToDouble(v -> v.getPaidAmount() != null ? v.getPaidAmount() : 0.0)
                .sum();

        response.setPatients(patients);
        response.setTotalAmount(total);
        response.setFilterDate(visitDate.toString());

        return response;
    }

    public PatientDto findById(Long id) {
        Patient patient = patientRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return toDto(patient);
    }

    public List<VisitDto> getVisitsByPatientId(Long patientId) {
        return visitRepo.findByPatientId(patientId).stream()
                .map(this::toVisitDto)
                .collect(Collectors.toList());
    }

    public PatientDto update(Long id, PatientUpdateDto dto) {
        Patient patient = patientRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        patient.setName(dto.getName());
        patient.setPhone(dto.getPhone());
        patient.setAge(dto.getAge());
        patient.setGender(dto.getGender());
        patient.setAddress(dto.getAddress());
        patient.setBloodGroup(dto.getBloodGroup());

        Patient saved = patientRepo.save(patient);
        return toDto(saved);
    }

    private PatientDto toDto(Patient p, Visit v) {
        PatientDto dto = new PatientDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setPhone(p.getPhone());
        dto.setAge(p.getAge());
        dto.setGender(p.getGender());
        dto.setAddress(p.getAddress());
        dto.setBloodGroup(p.getBloodGroup());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setUpdatedAt(p.getUpdatedAt());
        dto.setTotalVisits((int) visitRepo.countByPatientId(p.getId()));

        dto.setVisitId(v.getId());
        dto.setLatestVisitDate(v.getVisitDate());

        // Handle null values for amounts
        Double totalAmount = v.getTotalAmount() != null ? v.getTotalAmount() : 0.0;
        Double discountAmount = v.getDiscountAmount() != null ? v.getDiscountAmount() : 0.0;
        Double manualLessAmount = v.getManualLessAmount() != null ? v.getManualLessAmount() : 0.0;
        Double paidAmount = v.getPaidAmount() != null ? v.getPaidAmount() : 0.0;
        Double dueAmount = v.getDueAmount() != null ? v.getDueAmount() : 0.0;

        // Set all amount details
        dto.setLatestVisitTotalAmount(totalAmount);
        dto.setLatestVisitPaidAmount(paidAmount);
        dto.setLatestVisitDueAmount(dueAmount);

        // Calculate net amount with null safety
        double netAmount = totalAmount - discountAmount - manualLessAmount;
        dto.setLatestVisitNetAmount(netAmount);

        // Determine payment status
        String paymentStatus;
        if (dueAmount <= 0) {
            paymentStatus = "PAID";
        } else if (paidAmount > 0) {
            paymentStatus = "PARTIAL";
        } else {
            paymentStatus = "UNPAID";
        }
        dto.setPaymentStatus(paymentStatus);

        // For backward compatibility - show net amount
        dto.setLatestVisitAmount(netAmount);

        return dto;
    }

    private PatientDto toDto(Patient p) {
        PatientDto dto = new PatientDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setPhone(p.getPhone());
        dto.setAge(p.getAge());
        dto.setGender(p.getGender());
        dto.setAddress(p.getAddress());
        dto.setBloodGroup(p.getBloodGroup());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setUpdatedAt(p.getUpdatedAt());
        dto.setTotalVisits((int) visitRepo.countByPatientId(p.getId()));

        // Get latest visit information if exists
        Visit latestVisit = visitRepo.findTopByPatientIdOrderByVisitDateDesc(p.getId());
        if (latestVisit != null) {
            dto.setVisitId(latestVisit.getId());
            dto.setLatestVisitDate(latestVisit.getVisitDate());

            // Handle null values
            Double totalAmount = latestVisit.getTotalAmount() != null ? latestVisit.getTotalAmount() : 0.0;
            Double discountAmount = latestVisit.getDiscountAmount() != null ? latestVisit.getDiscountAmount() : 0.0;
            Double manualLessAmount = latestVisit.getManualLessAmount() != null ? latestVisit.getManualLessAmount() : 0.0;
            Double paidAmount = latestVisit.getPaidAmount() != null ? latestVisit.getPaidAmount() : 0.0;
            Double dueAmount = latestVisit.getDueAmount() != null ? latestVisit.getDueAmount() : 0.0;

            dto.setLatestVisitTotalAmount(totalAmount);
            dto.setLatestVisitPaidAmount(paidAmount);
            dto.setLatestVisitDueAmount(dueAmount);

            double netAmount = totalAmount - discountAmount - manualLessAmount;
            dto.setLatestVisitNetAmount(netAmount);

            // Determine payment status
            String paymentStatus;
            if (dueAmount <= 0) {
                paymentStatus = "PAID";
            } else if (paidAmount > 0) {
                paymentStatus = "PARTIAL";
            } else {
                paymentStatus = "UNPAID";
            }
            dto.setPaymentStatus(paymentStatus);

            // For backward compatibility
            dto.setLatestVisitAmount(netAmount);
        }

        return dto;
    }

    public VisitDto toVisitDto(Visit visit) {
        VisitDto dto = new VisitDto();
        dto.setId(visit.getId());
        dto.setVisitDate(visit.getVisitDate());
        dto.setTotalAmount(visit.getTotalAmount());
        dto.setDiscountAmount(visit.getDiscountAmount());
        dto.setManualLessAmount(visit.getManualLessAmount());
        dto.setPaidAmount(visit.getPaidAmount());
        dto.setDueAmount(visit.getDueAmount());
        dto.setStatus("completed");

        List<VisitDto.TestItemDto> testItems = visit.getTests().stream()
                .map(vt -> {
                    VisitDto.TestItemDto item = new VisitDto.TestItemDto();
                    item.setTestName(vt.getLabTest().getTestName());
                    item.setPrice(vt.getLabTest().getPrice());
                    item.setCategory(vt.getLabTest().getCategory());
                    return item;
                })
                .collect(Collectors.toList());

        dto.setTests(testItems);

        return dto;
    }

    public void deleteVisit(Long visitId) {
        Visit visit = visitRepo.findById(visitId)
                .orElseThrow(() -> new RuntimeException("Visit not found"));

        Long patientId = visit.getPatient().getId();
        long visitCount = visitRepo.countByPatientId(patientId);

        if (visitCount <= 1) {
            visitRepo.deleteById(visitId);
            patientRepo.deleteById(patientId);
        } else {
            visitRepo.deleteById(visitId);
        }
    }

    public TestSlipDto getTestSlip(Long patientId) {
        Patient patient = patientRepo.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Visit latestVisit = visitRepo.findTopByPatientIdOrderByVisitDateDesc(patientId);
        if (latestVisit == null) {
            throw new RuntimeException("No visits found for this patient");
        }

        TestSlipDto slip = new TestSlipDto();
        slip.setPatientId(patient.getId());
        slip.setPatientName(patient.getName());
        slip.setPhone(patient.getPhone());
        slip.setAge(patient.getAge());
        slip.setGender(patient.getGender());
        slip.setVisitDate(latestVisit.getVisitDate());
        slip.setTotalAmount(latestVisit.getTotalAmount());
        slip.setNetAmount(latestVisit.getTotalAmount() - (latestVisit.getManualLessAmount() != null ? latestVisit.getManualLessAmount() : 0.0));
        slip.setDiscountAmount(latestVisit.getDiscountAmount());
        slip.setManualLessAmount(latestVisit.getManualLessAmount());
        slip.setPaidAmount(latestVisit.getPaidAmount());
        slip.setDueAmount(latestVisit.getDueAmount());


        List<TestSlipDto.TestItemDto> testItems = latestVisit.getTests().stream()
                .map(vt -> {
                    TestSlipDto.TestItemDto item = new TestSlipDto.TestItemDto();
                    item.setTestName(vt.getLabTest().getTestName());
                    item.setPrice(vt.getLabTest().getPrice());
                    return item;
                })
                .collect(Collectors.toList());

        slip.setTests(testItems);
        return slip;
    }

    public PatientListResponse findAllWithTotalInRange(String name, String phone, LocalDate startDate, LocalDate endDate) {
        PatientListResponse response = new PatientListResponse();

        List<Visit> visits = visitRepo.findByVisitDateBetween(startDate, endDate);

        if (name != null || phone != null) {
            visits = visits.stream()
                    .filter(v -> v != null && v.getPatient() != null)
                    .filter(v -> {
                        boolean nameMatch = name == null ||
                                v.getPatient().getName().toLowerCase().contains(name.toLowerCase());
                        boolean phoneMatch = phone == null ||
                                v.getPatient().getPhone().contains(phone);
                        return nameMatch && phoneMatch;
                    })
                    .collect(Collectors.toList());
        }

        Double totalCollection = visits.stream()
                .mapToDouble(v -> v.getPaidAmount() != null ? v.getPaidAmount() : 0.0)
                .sum();

        Map<Patient, List<Visit>> patientVisitsMap = visits.stream()
                .filter(v -> v != null && v.getPatient() != null)
                .collect(Collectors.groupingBy(Visit::getPatient));

        List<PatientDto> patients = new ArrayList<>();
        double total = 0.0;
        for (Map.Entry<Patient, List<Visit>> entry : patientVisitsMap.entrySet()) {
            Patient patient = entry.getKey();
            List<Visit> patientVisits = entry.getValue();

            Visit latestVisitInPeriod = patientVisits.stream()
                    .filter(Objects::nonNull)
                    .max(Comparator.comparing(Visit::getVisitDate))
                    .orElse(null);

            if (latestVisitInPeriod != null) {
                PatientDto dto = toDto(patient, latestVisitInPeriod);
                patients.add(dto);
            }
        }

        response.setPatients(patients);
        response.setTotalAmount(totalCollection);
        response.setFilterDate(startDate + " to " + endDate);

        return response;
    }

    public PatientListResponse findAllWithTotalAll(String name, String phone) {
        PatientListResponse response = new PatientListResponse();

        List<Patient> allPatients = patientRepo.findAll();

        List<Patient> filteredPatients = allPatients.stream()
                .filter(p -> {
                    boolean nameMatch = name == null ||
                            p.getName().toLowerCase().contains(name.toLowerCase());
                    boolean phoneMatch = phone == null ||
                            p.getPhone().contains(phone);
                    return nameMatch && phoneMatch;
                })
                .collect(Collectors.toList());

        List<Visit> allVisits = visitRepo.findAll();
        Double totalCollection = allVisits.stream()
                .mapToDouble(v -> v.getPaidAmount() != null ? v.getPaidAmount() : 0.0)
                .sum();

        List<PatientDto> patientDtos = new ArrayList<>();
        for (Patient patient : filteredPatients) {
            List<Visit> patientVisits = visitRepo.findByPatientId(patient.getId());

            if (patientVisits.isEmpty()) {
                PatientDto dto = toDto(patient);
                dto.setLatestVisitAmount(0.0);
                dto.setLatestVisitNetAmount(0.0);
                dto.setLatestVisitPaidAmount(0.0);
                dto.setLatestVisitDueAmount(0.0);
                dto.setPaymentStatus("NO VISITS");
                patientDtos.add(dto);

            } else {

                Double totalAmount = patientVisits.stream()
                        .mapToDouble(v -> v.getTotalAmount() != null ? v.getTotalAmount() : 0.0)
                        .sum();

                Double totalDiscount = patientVisits.stream()
                        .mapToDouble(v -> v.getDiscountAmount() != null ? v.getDiscountAmount() : 0.0)
                        .sum();

                Double totalManualLess = patientVisits.stream()
                        .mapToDouble(v -> v.getManualLessAmount() != null ? v.getManualLessAmount() : 0.0)
                        .sum();

                Double totalPaid = patientVisits.stream()
                        .mapToDouble(v -> v.getPaidAmount() != null ? v.getPaidAmount() : 0.0)
                        .sum();

                Double totalDue = patientVisits.stream()
                        .mapToDouble(v -> v.getDueAmount() != null ? v.getDueAmount() : 0.0)
                        .sum();

                // Get latest visit date for display
                LocalDate latestVisitDate = patientVisits.stream()
                        .map(Visit::getVisitDate)
                        .max(LocalDate::compareTo)
                        .orElse(null);

                PatientDto dto = new PatientDto();
                dto.setId(patient.getId());
                dto.setName(patient.getName());
                dto.setPhone(patient.getPhone());
                dto.setAge(patient.getAge());
                dto.setGender(patient.getGender());
                dto.setAddress(patient.getAddress());
                dto.setBloodGroup(patient.getBloodGroup());
                dto.setCreatedAt(patient.getCreatedAt());
                dto.setUpdatedAt(patient.getUpdatedAt());
                dto.setTotalVisits(patientVisits.size());

                // ✅ Aggregated amounts for this patient
                dto.setLatestVisitTotalAmount(totalAmount);
                dto.setLatestVisitNetAmount(totalAmount - totalDiscount - totalManualLess);
                dto.setLatestVisitPaidAmount(totalPaid);
                dto.setLatestVisitDueAmount(totalDue);
                dto.setLatestVisitDate(latestVisitDate);

                // Determine payment status based on total due
                String paymentStatus;
                if (totalDue <= 0) {
                    paymentStatus = "PAID";
                } else if (totalPaid > 0) {
                    paymentStatus = "PARTIAL";
                } else {
                    paymentStatus = "UNPAID";
                }
                dto.setPaymentStatus(paymentStatus);

                // For backward compatibility - show net amount
                dto.setLatestVisitAmount(totalAmount - totalDiscount - totalManualLess);

                patientDtos.add(dto);
            }
        }

        response.setPatients(patientDtos);
        response.setTotalAmount(totalCollection);
        response.setFilterDate("All Records");

        return response;
    }

    public Visit updateVisitPayment(Long visitId, PaymentUpdateRequest request) {
        Visit visit = visitRepo.findById(visitId)
                .orElseThrow(() -> new RuntimeException("Visit not found"));

        // Get current values
        Double currentTotal = visit.getTotalAmount() != null ? visit.getTotalAmount() : 0.0;
        Double currentDiscount = visit.getDiscountAmount() != null ? visit.getDiscountAmount() : 0.0;
        Double currentManualLess = visit.getManualLessAmount() != null ? visit.getManualLessAmount() : 0.0;
        Double currentPaid = visit.getPaidAmount() != null ? visit.getPaidAmount() : 0.0;

        // Update manual less amount if provided
        if (request.getManualLessAmount() != null) {
            visit.setManualLessAmount(request.getManualLessAmount());
        }

        // Update paid amount if provided
        if (request.getPaidAmount() != null) {
            visit.setPaidAmount(request.getPaidAmount());
        }

        // Recalculate net amount and due amount
        Double newManualLess = visit.getManualLessAmount() != null ? visit.getManualLessAmount() : 0.0;
        Double newPaid = visit.getPaidAmount() != null ? visit.getPaidAmount() : 0.0;

        Double netAmount = Math.max(0, currentTotal - currentDiscount - newManualLess);
        Double dueAmount = Math.max(0, netAmount - newPaid);

        visit.setDueAmount(dueAmount);

        return visitRepo.save(visit);
    }
}