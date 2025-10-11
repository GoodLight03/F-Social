package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.response.ContactDTO;

public interface NotificationService {
    Notification addNotification(Long idAc, Notification notification);

    List<Notification> findNotificationbyId(Long idAc);

    Notification update(Long idAc);

    void delete(Long idAc);
}
