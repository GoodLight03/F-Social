package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation,Long>{
    
}
