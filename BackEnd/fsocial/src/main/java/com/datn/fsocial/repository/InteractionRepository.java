package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Interaction;

public interface InteractionRepository extends JpaRepository<Interaction,Long>{
    
}
