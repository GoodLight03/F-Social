package com.datn.fsocial.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Acount;

public interface AcountRepository extends JpaRepository<Acount,Long> {
    
    Optional<Acount> findByUsername(String username);

    Boolean existsByUsername(String username);
    
}
