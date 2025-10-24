package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Topic;

public interface TopicRepository extends JpaRepository<Topic,Long>{
      boolean existsById(Long id);
    
     @Query("SELECT a FROM Topic a WHERE " +
       "(LOWER(a.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
       "LOWER(a.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
       "AND LOWER(a.name) <> 'cá nhân'")
    List<Topic> searchByKeyword(@Param("keyword") String keyword);
    
    boolean existsByNameIgnoreCase(String name);

    List<Topic> findByNameNotIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    @Query("SELECT t FROM Topic t WHERE LOWER(t.name) <> LOWER(:name)")
    List<Topic> findAllExcludingName(@Param("name") String name);

    Optional<Topic> findByNameIgnoreCase(String name);
}
