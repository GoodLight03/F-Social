package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.datn.fsocial.entity.Classroom;

public interface ClassroomRepository extends JpaRepository<Classroom,Long>{
    @Query("SELECT c FROM Classroom c WHERE " +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.major) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.course) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Classroom> searchByKeyword(@Param("keyword") String keyword);

    @Modifying
    @Transactional
    @Query(value = "DELETE FROM classroom WHERE classroom_id = :id", nativeQuery = true)
    void deleteClassByIdNative(@Param("id") Long id);

    boolean existsByName(String name);
}
