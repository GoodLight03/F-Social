package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Transaction;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("""
                SELECT c
                FROM Transaction c
                WHERE c.file.id = :fileId
                  AND c.folder.acount.id = :accountId
            """)
    Transaction existsByAccountAndFile(@Param("accountId") Long accountId,
            @Param("fileId") Long fileId);

    @Query("SELECT c FROM Transaction c WHERE " +
            "LOWER(c.file.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.content) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.total) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.type) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.status) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.bankNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.bankName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.type) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Transaction> searchByKeyword(@Param("keyword") String keyword);


     @Query("""
                SELECT c
                FROM Transaction c
                WHERE c.status = :status 
            """)
    List<Transaction> findStatus( String status);
}
