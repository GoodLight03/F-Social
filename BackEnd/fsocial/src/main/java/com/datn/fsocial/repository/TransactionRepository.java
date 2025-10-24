package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Transaction;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
        @Query("""
                            SELECT c
                            FROM Transaction c
                            WHERE c.file.id = :fileId
                              AND c.acount.id = :accountId
                        """)
        Transaction existsByAccountAndFile(@Param("accountId") Long accountId,
                        @Param("fileId") Long fileId);

        @Query("SELECT c FROM Transaction c WHERE " +
                        "LOWER(c.file.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(c.content) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        // "LOWER(t.total ) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(c.type) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(c.status) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(c.acount.bankNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(c.acount.bankName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(c.type) LIKE LOWER(CONCAT('%', :keyword, '%'))")
        List<Transaction> searchByKeyword(@Param("keyword") String keyword);

        @Query("""
                            SELECT c
                            FROM Transaction c
                            WHERE c.status IN ('HOÀN', 'NHẬN')
                              AND c.type = 'Chưa thống kê'
                        """)
        List<Transaction> findByStatusAndType();

        @Query("SELECT MONTH(t.timeCreate) AS month, YEAR(t.timeCreate) AS year, SUM(t.total) AS total " +
                        "FROM Transaction t " +
                        "WHERE t.content NOT LIKE '%[NHẬN THANH TOÁN TÀI LIỆU]%' " +
                        "GROUP BY YEAR(t.timeCreate), MONTH(t.timeCreate) " +
                        "ORDER BY YEAR(t.timeCreate), MONTH(t.timeCreate)")
        List<Object[]> getTotalByMonthAndYear();
}
