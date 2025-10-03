package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification,Long>{
    
}
