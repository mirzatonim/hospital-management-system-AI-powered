package tithi.hospital.tithi_general_hospital.lab.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LabTestRepository extends JpaRepository<LabTest, Long> {

    List<LabTest> findByActiveTrue();

    @Query("SELECT t FROM LabTest t WHERE t.id IN :ids AND t.active = true")
    List<LabTest> findActiveByIds(@Param("ids") List<Long> ids);

    @Query("SELECT COUNT(*) FROM LabTest l WHERE l.active = true")
    long countActiveTests();
}
