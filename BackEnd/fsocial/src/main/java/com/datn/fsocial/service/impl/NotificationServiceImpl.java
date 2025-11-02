package com.datn.fsocial.service.impl;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.datn.fsocial.controller.SseEmitterManager;
import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.MessageRepository;
import com.datn.fsocial.repository.NotificationRepository;
import com.datn.fsocial.service.NotificationService;
import com.itextpdf.text.pdf.PdfStructTreeController.returnType;

import lombok.extern.slf4j.Slf4j;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AcountRepository acountRepository;

    @Override
    public Notification addNotification(Long idAc, Notification notification) {
        if (idAc == -1) {
            Account account = acountRepository.findByUsername("Admin").get();
            notification.setStatus("UNVIEWED");
            notification.setAcount(account);
            SseEmitterManager.sendSseEventToClients(String.valueOf(account.getId()),"hi");
            return notificationRepository.save(notification);
        }
        Account account = acountRepository.findById(idAc).get();
        notification.setStatus("UNVIEWED");
        notification.setAcount(account);

        Notification saved = notificationRepository.save(notification);
        SseEmitterManager.sendSseEventToClients(String.valueOf(account.getId()),"hi");
        return saved;
    }

    @Override
    @Async
    public void tellingFuture(String subscriberId, String name) {
        Random random = new Random();
        // try {
        //     log.info("Processing future for " + name);
        //     Thread.sleep(random.nextInt(5_000));
        // } catch (InterruptedException e) {
        //     e.printStackTrace();
        // }
        log.info("Finished processing future for " + name);
        String processedData =String.format("For %s percent certainty, %s will have a %s future!", random.nextInt(100), name, random.nextBoolean() ? "bright" : "dark");
        SseEmitterManager.sendSseEventToClients(subscriberId, processedData);
    }

    @Override
    public List<Notification> findNotificationbyId(Long idAc) {
        return notificationRepository.getNotificationByAccount(idAc);
    }

    @Override
    public Notification update(Long idNo) {
        Notification notification = notificationRepository.getById(idNo);
        notification.setStatus("VIEWED");
        return notificationRepository.save(notification);
    }

    @Override
    public void delete(Long idNo) {
        Notification notification = notificationRepository.getById(idNo);
        notificationRepository.delete(notification);
    }

    @Override
    public List<Notification> getNotificationByAccountUnSeen(Long acountId) {
        return notificationRepository.getNotificationByAccountUnSeen(acountId);
    }

    @Override
    public void deleteAllById(List<Long> ids) {
        notificationRepository.deleteAllById(ids);
    }

    @Override
    public Integer UpdateAllById(List<Long> ids, String status) {
        return notificationRepository.updateStatusByIds(ids, status);
    }

    @Override
    public List<Notification> searchByKeyword(String keyword, Long id) {
        return notificationRepository.searchByKeyword(keyword, id);
    }


}
