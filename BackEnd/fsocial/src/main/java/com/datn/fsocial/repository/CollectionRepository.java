package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Collection;

public interface CollectionRepository extends JpaRepository<Collection,Long>{
    
}
