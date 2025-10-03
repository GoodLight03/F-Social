package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.datn.fsocial.entity.Lecturer;

public interface LecturerRepository extends JpaRepository<Lecturer,Long>{
    
    @Query("SELECT l FROM Lecturer l WHERE " +
           "LOWER(l.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(l.position) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(l.degree) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(l.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(l.phoneNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Lecturer> searchByKeyword(@Param("keyword") String keyword);
    
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM lecturer WHERE lecturer_id = :id", nativeQuery = true)
    void deleteLecturerByIdNative(@Param("id") Long id);
}
