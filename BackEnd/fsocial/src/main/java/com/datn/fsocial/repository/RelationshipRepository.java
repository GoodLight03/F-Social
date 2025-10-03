package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;


import com.datn.fsocial.entity.Relationship;

public interface RelationshipRepository extends JpaRepository<Relationship,Long>{
    
}
