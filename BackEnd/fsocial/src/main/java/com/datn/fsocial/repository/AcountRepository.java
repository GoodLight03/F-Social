package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Account;

public interface AcountRepository extends JpaRepository<Account,Long> {
    
    Optional<Account> findByUsername(String username);

    Boolean existsByUsername(String username);

     @Query("SELECT a FROM Account a WHERE " +
           "LOWER(a.username) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.role) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.address) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.bankNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(a.bankName) LIKE LOWER(CONCAT('%', :keyword, '%')) ")
    List<Account> searchByKeyword(@Param("keyword") String keyword);
    
    
}
