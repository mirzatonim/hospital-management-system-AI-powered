package tithi.hospital.tithi_general_hospital.reception.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;

@Entity
@Table(name = "visit_tests")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class VisitTest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "visit_id", nullable = false)
    @JsonIgnore
    private Visit visit;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_test_id", nullable = false)
    private LabTest labTest;

    private Double priceAtVisit;
}