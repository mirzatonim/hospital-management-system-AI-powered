package tithi.hospital.tithi_general_hospital.dashboard.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class DashboardStats {
    private Long totalPatients;
    private Long totalDoctors;
    private Long totalStaffs;
    private Long totalTests;
    private Long todayRegistrations;
    private Double todayCollection;
    private List<ActivityLog> recentActivities;

    @Data
    public static class ActivityLog {
        private String action;
        private String description;
        private String performedBy;
        private LocalDateTime timestamp;
        private String entityType;
        private Long entityId;
    }
}