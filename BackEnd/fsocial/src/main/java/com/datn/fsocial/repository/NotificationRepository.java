package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.entity.Page;

import jakarta.transaction.Transactional;

public interface NotificationRepository extends JpaRepository<Notification,Long>{
    @Query("SELECT p FROM Notification p WHERE p.acount.id = :acountId")
    List<Notification> getNotificationByAccount(@Param("acountId") Long acountId);

    @Query("SELECT l FROM Notification l WHERE l.acount.id = :acountId AND" +
           "(LOWER(l.content) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(l.status) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Notification> searchByKeyword(@Param("keyword") String keyword,@Param("acountId") Long acountId);

     @Query("SELECT p FROM Notification p WHERE p.acount.id = :acountId AND p.status='UNVIEWED'")
    List<Notification> getNotificationByAccountUnSeen(@Param("acountId") Long acountId);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.status = :status WHERE n.id IN :ids")
    int updateStatusByIds(@Param("ids") List<Long> ids, @Param("status") String status);
}
