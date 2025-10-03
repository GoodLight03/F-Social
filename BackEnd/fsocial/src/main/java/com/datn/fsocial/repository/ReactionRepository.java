package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Reaction;

public interface ReactionRepository extends JpaRepository<Reaction,Long>{
    
}
