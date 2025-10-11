package com.datn.fsocial.controller;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.model.response.ContactDTO;
import com.datn.fsocial.service.NotificationService;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.time.Duration;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/notification")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamNotifications() {
        SseEmitter emitter = new SseEmitter(0L); // 0L = không timeout
        emitters.add(emitter);

        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError(e -> emitters.remove(emitter));

        return emitter;
    }

    @PostMapping(path = "/create/{id}")
    public ResponseEntity<?> create(@PathVariable Long id, @RequestParam("content") String content,
            @RequestParam("targetId") Long targetId,
            @RequestParam("type") String type) {
        Notification notification = new Notification();
        notification.setContent(content);
        notification.setTargetId(targetId);
        notification.setType(type);

        log.info("Notification:", notification);
        notificationService.addNotification(id, notification);

         for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                        .name("notification")
                        .data(id));
            } catch (IOException e) {
                emitters.remove(emitter);
            }
        }

        return ResponseEntity.ok().build();
    }

    @GetMapping(path = "/allnotification/{id}")
    public ResponseEntity<List<Notification>> list(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.findNotificationbyId(id));
    }

    @GetMapping(path = "/allunseen/{id}")
    public ResponseEntity<List<Notification>> listUnread(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.getNotificationByAccountUnSeen(id));
    }

    @GetMapping(path = "/search/{key}/{id}")
    public ResponseEntity<List<Notification>> listlistbyKeyd(@PathVariable String key,@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.searchByKeyword(key,id));
    }

    @DeleteMapping(path = "/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        notificationService.delete(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/delete-multi")
    public ResponseEntity<?> deleteMultiple(@RequestBody List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Danh sách ID rỗng"));
        }

        notificationService.deleteAllById(ids);
        return ResponseEntity.ok(Map.of(
                "message", "Đã xóa " + ids.size() + " thông báo",
                "deletedCount", ids.size()));
    }

    @PostMapping("/update-status-multi/{status}")
    public ResponseEntity<?> updateStatusMultiple(@RequestBody List<Long> ids, @PathVariable String status) {
        try {

            int updatedCount = notificationService.UpdateAllById(ids, status);
            return ResponseEntity.ok(Map.of(
                    "message", "Đã cập nhật " + updatedCount + " thông báo thành công",
                    "status", status));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", "Lỗi cập nhật trạng thái",
                    "details", e.getMessage()));
        }
    }
}
