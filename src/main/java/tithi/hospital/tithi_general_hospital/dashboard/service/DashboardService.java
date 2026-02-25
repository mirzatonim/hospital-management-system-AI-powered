package tithi.hospital.tithi_general_hospital.dashboard.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tithi.hospital.tithi_general_hospital.common.enums.Role;
import tithi.hospital.tithi_general_hospital.dashboard.dto.DashboardStats;
import tithi.hospital.tithi_general_hospital.reception.model.Patient;
import tithi.hospital.tithi_general_hospital.reception.model.Visit;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;
import tithi.hospital.tithi_general_hospital.auth.model.User;
import tithi.hospital.tithi_general_hospital.reception.repository.PatientRepository;
import tithi.hospital.tithi_general_hospital.reception.repository.VisitRepository;
import tithi.hospital.tithi_general_hospital.lab.repository.LabTestRepository;
import tithi.hospital.tithi_general_hospital.auth.service.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PatientRepository patientRepo;
    private final VisitRepository visitRepo;
    private final LabTestRepository labTestRepo;
    private final UserRepository userRepo;

    public DashboardStats getDashboardStats() {
        DashboardStats stats = new DashboardStats();

        // Total counts
        stats.setTotalPatients(patientRepo.count());
        stats.setTotalDoctors(userRepo.countByRole(Role.DOCTOR));
        stats.setTotalStaffs(userRepo.countByRole(Role.RECEPTIONIST));
        stats.setTotalTests(labTestRepo.countActiveTests());

        // Today's statistics
        LocalDate today = LocalDate.now();
        stats.setTodayRegistrations(patientRepo.countByCreatedAtAfter(today.atStartOfDay()));
        stats.setTodayCollection(visitRepo.findTotalPaidAmountByDate(today));

        // Recent activities
        stats.setRecentActivities(getRecentActivities());

        return stats;
    }

    private List<DashboardStats.ActivityLog> getRecentActivities() {
        // Get recent patient registrations
        List<Patient> recentPatients = patientRepo.findTop5ByOrderByCreatedAtDesc();

        return recentPatients.stream()
                .map(this::createPatientActivityLog)
                .collect(Collectors.toList());
    }

    private DashboardStats.ActivityLog createPatientActivityLog(Patient patient) {
        DashboardStats.ActivityLog log = new DashboardStats.ActivityLog();
        log.setAction("PATIENT_REGISTERED");
        log.setDescription("New patient registered: " + patient.getName());
        log.setPerformedBy("System");
        log.setTimestamp(patient.getCreatedAt());
        log.setEntityType("PATIENT");
        log.setEntityId(patient.getId());
        return log;
    }
}