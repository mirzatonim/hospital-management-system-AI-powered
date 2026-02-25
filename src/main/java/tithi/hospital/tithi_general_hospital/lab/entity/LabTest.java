package tithi.hospital.tithi_general_hospital.lab.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "lab_tests")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class LabTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String testName;

    private String category;

    @Column(nullable = false)
    private double price;

    private String description;

    private boolean active = true;
}

