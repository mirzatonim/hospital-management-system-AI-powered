package tithi.hospital.tithi_general_hospital.reception.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tithi.hospital.tithi_general_hospital.reception.model.Patient;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByPhone(String phone);

    long countByCreatedAtAfter(LocalDateTime dateTime);
    List<Patient> findTop5ByOrderByCreatedAtDesc();

}

