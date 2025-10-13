package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Files;

public interface FilesRepository extends JpaRepository<Files, Long> {
    @Query("""
            SELECT f FROM Files f
            WHERE (LOWER(f.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.type) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.note) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR STR(f.price) LIKE CONCAT('%', :keyword, '%')
              OR STR(f.quantity) LIKE CONCAT('%', :keyword, '%')
            )
            """)
    List<Files> searchFiles(@Param("keyword") String keyword);

    @Query("""
            SELECT f FROM Files f
            WHERE f.acount.id = :id AND (
                 LOWER(f.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.type) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.note) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR STR(f.price) LIKE CONCAT('%', :keyword, '%')
              OR STR(f.quantity) LIKE CONCAT('%', :keyword, '%')
            )
            """)
    List<Files> searchMyFiles(@Param("keyword") String keyword, @Param("id") Long id);

    @Query("""
            SELECT f FROM Files f
            WHERE f.status = :status AND (
                 LOWER(f.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.type) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(f.note) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR STR(f.price) LIKE CONCAT('%', :keyword, '%')
              OR STR(f.quantity) LIKE CONCAT('%', :keyword, '%')
            )
            """)
    List<Files> searchAllStatus(@Param("keyword") String keyword, @Param("status") String status);

    @Query("""
            SELECT f FROM Files f
            WHERE f.acount.id = :id """)
    List<Files> findbyIdAC(@Param("id") Long id);

    @Query("""
            SELECT f FROM Files f
            WHERE f.status = :status """)
    List<Files> findbyStatus(@Param("status") String status);
}
