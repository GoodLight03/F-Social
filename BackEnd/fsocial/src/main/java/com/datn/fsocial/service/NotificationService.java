package com.datn.fsocial.service;

import java.util.List;

import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.response.ContactDTO;

import reactor.core.publisher.Flux;

public interface NotificationService {
    public Flux<Notification> subscribeToNotifications(String userId);

    Notification addNotification(Long idAc, Notification notification);

    List<Notification> findNotificationbyId(Long idAc);

    Notification update(Long idAc);

    void delete(Long idAc);

    List<Notification> getNotificationByAccountUnSeen(Long acountId);

    void deleteAllById(List<Long>ids);

    Integer UpdateAllById(List<Long>ids,String status);

    List<Notification> searchByKeyword( String keyword,Long id);
}
