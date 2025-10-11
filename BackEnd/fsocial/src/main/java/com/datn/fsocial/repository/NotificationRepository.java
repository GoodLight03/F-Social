package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.entity.Page;

public interface NotificationRepository extends JpaRepository<Notification,Long>{
    @Query("SELECT p FROM Notification p WHERE p.acount.id = :acountId")
    List<Notification> getNotificationByAccount(@Param("acountId") Long acountId);
}
