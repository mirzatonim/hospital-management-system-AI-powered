package tithi.hospital.tithi_general_hospital.reception.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tithi.hospital.tithi_general_hospital.reception.model.Visit;

import java.time.LocalDate;
import java.util.List;

public interface VisitRepository extends JpaRepository<Visit, Long> {
    @Query("SELECT COUNT(v) FROM Visit v WHERE v.patient.id = :patientId")
    long countByPatientId(@Param("patientId") Long patientId);

    List<Visit> findByPatientId(Long patientId);
    List<Visit> findByVisitDate(LocalDate visitDate);
    Visit findTopByPatientIdOrderByVisitDateDesc(Long patientId);
    List<Visit> findByVisitDateBetween(LocalDate startDate, LocalDate endDate);

    @Query("SELECT COALESCE(SUM(v.paidAmount), 0) FROM Visit v WHERE v.visitDate = :date")
    Double findTotalPaidAmountByDate(@Param("date") LocalDate date);
}

