package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Faculty;

public interface FacultyRepository extends JpaRepository<Faculty,Long>{
     @Query("SELECT f FROM Faculty f WHERE " +
           "LOWER(f.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Faculty> searchByKeyword(@Param("keyword") String keyword);


    @Query("SELECT f FROM Faculty f WHERE f.name= :name")
    Optional<Faculty> findbyName(@Param("name") String name);

    
}
