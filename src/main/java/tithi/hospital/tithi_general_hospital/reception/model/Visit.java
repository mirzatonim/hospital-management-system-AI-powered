package tithi.hospital.tithi_general_hospital.reception.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "visits")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
public class Visit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    private LocalDate visitDate = LocalDate.now();
    private Double totalAmount;

    @NotNull
    private Double discountAmount = 0.0;
    @NotNull
    private Double manualLessAmount = 0.0;
    @NotNull
    private Double paidAmount = 0.0;
    @NotNull
    private Double dueAmount = 0.0;

    @OneToMany(mappedBy = "visit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VisitTest> tests = new ArrayList<>();


}