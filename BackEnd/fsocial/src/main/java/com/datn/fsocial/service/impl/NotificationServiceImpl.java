package com.datn.fsocial.service.impl;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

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

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AcountRepository acountRepository;

    // private final Map<String, Sinks.Many<Notification>> userSinks = new
    // ConcurrentHashMap<>();

    private final Map<String, List<Sinks.Many<Notification>>> userSinks = new ConcurrentHashMap<>();

    @Override
    public Notification addNotification(Long idAc, Notification notification) {
        if (idAc == -1) {
            Account account = acountRepository.findByUsername("Admin").get();
            notification.setStatus("UNVIEWED");
            notification.setAcount(account);
            return notificationRepository.save(notification);
        }
        Account account = acountRepository.findById(idAc).get();
        notification.setStatus("UNVIEWED");
        notification.setAcount(account);

        Notification saved = notificationRepository.save(notification);

        List<Sinks.Many<Notification>> receiverSinks = userSinks.get(String.valueOf(idAc));
        if (receiverSinks != null) {
            for (Sinks.Many<Notification> sink : receiverSinks) {
                sink.tryEmitNext(saved);
            }
        }

        return saved;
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

    private void removeSink(String userId, Sinks.Many<Notification> sink) {
        List<Sinks.Many<Notification>> sinks = userSinks.get(userId);
        if (sinks != null) {
            sinks.remove(sink);
            if (sinks.isEmpty()) {
                userSinks.remove(userId);
            }
        }
    }

    @Override
    public Flux<Notification> subscribeToNotifications(String userId) {
        // Sinks.Many<Notification> sink =
        // Sinks.many().multicast().onBackpressureBuffer();

        Sinks.Many<Notification> sink = Sinks.many().replay().limit(1);
        userSinks.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(sink);

        Flux<Notification> heartbeat = Flux.interval(Duration.ofSeconds(15))
                .map(tick -> {
                    Notification ping = new Notification();
                    ping.setId(-1L); // ID = -1 đánh dấu là ping
                    ping.setStatus("PING"); // trạng thái “PING”
                    return ping;
                });

        // --- merge dữ liệu thật + heartbeat ---
        // return Flux.merge(sink.asFlux(), heartbeat)
        //         .doOnCancel(() -> removeSink(userId, sink));

                return Flux.mergeSequential(sink.asFlux(), heartbeat)
           .doOnCancel(() -> removeSink(userId, sink));

        // return sink.asFlux()
        // .doOnCancel(() -> removeSink(userId, sink));
        // .doOnTerminate(() -> removeSink(userId, sink));
    }

}
