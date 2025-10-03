package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Topic;

public interface TopicRepository extends JpaRepository<Topic,Long>{
    
}
