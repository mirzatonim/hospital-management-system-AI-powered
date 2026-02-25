package tithi.hospital.tithi_general_hospital.lab.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import tithi.hospital.tithi_general_hospital.lab.entity.LabTest;
import tithi.hospital.tithi_general_hospital.lab.service.LabTestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lab/tests")
@RequiredArgsConstructor
public class LabTestController {

    private final LabTestService service;

    @PostMapping
    public LabTest create(@RequestBody LabTest test) {
        return service.save(test);
    }

    @GetMapping
    public List<LabTest> getActiveTests() {
        return service.getActiveTests();
    }

    @PostMapping("/{id}/activate")
    public void activate(@PathVariable Long id) {
        service.activate(id);
    }

    @PostMapping("/{id}/deactivate")
    public void deactivate(@PathVariable Long id) {
        service.deactivate(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public LabTest update(@PathVariable Long id, @RequestBody LabTest testDetails) {
        LabTest test = service.getById(id);
        test.setTestName(testDetails.getTestName());
        test.setCategory(testDetails.getCategory());
        test.setPrice(testDetails.getPrice());
        test.setDescription(testDetails.getDescription());

        return service.save(test);
    }
}

