package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Message;

public interface MessageRepository extends JpaRepository<Message,Long>{
    
}
