package com.datn.fsocial.service.impl;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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

@Service
@Slf4j
public class NotificationServiceImpl implements NotificationService{

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AcountRepository acountRepository;

    private final Map<String, Sinks.Many<Notification>> userSinks = new ConcurrentHashMap<>();

    // Client subscribe SSE
    @Override
    public Flux<Notification> subscribeToNotifications(Long userId) {
        // Lấy sink của user, nếu chưa có thì tạo
        Sinks.Many<Notification> sink = userSinks.computeIfAbsent(userId.toString(), k ->
            Sinks.many().multicast().onBackpressureBuffer()
        );
        return sink.asFlux();
    }
    

    @Override
    public Notification addNotification(Long idAc, Notification notification) {
        if(idAc==-1){
        Account account =acountRepository.findByUsername("Admin").get();
        notification.setStatus("UNVIEWED");
        notification.setAcount(account);
        return notificationRepository.save(notification);
        }
        Account account =acountRepository.findById(idAc).get();
        notification.setStatus("UNVIEWED");
        notification.setAcount(account);

        Notification saved = notificationRepository.save(notification);

        //Long userId = account.getId();
        Sinks.Many<Notification> sink = userSinks.get(idAc.toString());
        if (sink != null) {
            sink.tryEmitNext(saved);
        }

        return saved;
    }

    @Override
    public List<Notification> findNotificationbyId(Long idAc) {
       return notificationRepository.getNotificationByAccount(idAc);
    }

    @Override
    public Notification update(Long idNo) {
       Notification notification=notificationRepository.getById(idNo);
       notification.setStatus("VIEWED");
       return notificationRepository.save(notification);
    }

    @Override
    public void delete(Long idNo) {
        Notification notification=notificationRepository.getById(idNo);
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
    public List<Notification> searchByKeyword(String keyword,Long id) {
       return notificationRepository.searchByKeyword(keyword,id);
    }
    
}
