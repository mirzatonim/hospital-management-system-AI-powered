package tithi.hospital.tithi_general_hospital.lab.service;

import org.springframework.stereotype.Service;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;
import tithi.hospital.tithi_general_hospital.lab.repository.LabTestRepository;

import java.util.List;

@Service
public class LabTestService {

    private final LabTestRepository repository;

    public LabTestService(LabTestRepository repository) {
        this.repository = repository;
    }

    public LabTest save(LabTest test) {
        return repository.save(test);
    }

    public List<LabTest> getActiveTests() {
        return repository.findByActiveTrue();
    }

    public LabTest getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Test not found with id: " + id));
    }

    public void deactivate(Long id) {
        LabTest test = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Test not found"));
        test.setActive(false);
        repository.save(test);
    }
    public void activate(Long id) {
        LabTest test = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Test not found"));
        test.setActive(true);
        repository.save(test);
    }
}
