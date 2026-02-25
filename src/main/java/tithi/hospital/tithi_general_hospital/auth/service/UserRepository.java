package tithi.hospital.tithi_general_hospital.auth.service;


import tithi.hospital.tithi_general_hospital.auth.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import tithi.hospital.tithi_general_hospital.common.enums.Role;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    long countByRole(Role role);
}

