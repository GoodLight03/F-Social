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

import jakarta.annotation.security.PermitAll;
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

    @GetMapping("/future/{name}/{subscriberId}")
    @PermitAll
    //@GetMapping(value = "/subscribe/{name}/{subscriberId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SimpleResponse tellFuture(@PathVariable String name, @PathVariable String subscriberId) {
        log.info(subscriberId+name+"HALLO");
        notificationService.tellingFuture(subscriberId, name);
        return new SimpleResponse("Your future is being told!");
    }

    @GetMapping("/subscribe/{subscriberId}")
    public SseEmitter streamSse(@PathVariable String subscriberId) {
        SseEmitter emitter = new SseEmitter(3_600_000L); // 1 hour
        log.info("Emitter created with timeout {} for subscriberId {}", emitter.getTimeout(), subscriberId);
        SseEmitterManager.addEmitter(subscriberId, emitter);

        // Set a timeout for the SSE connection (optional)
        emitter.onTimeout(() -> {
            log.info("Emitter timed out");
            emitter.complete();
            SseEmitterManager.removeEmitter(subscriberId);
        });

        // Set a handler for client disconnect (optional)
        emitter.onCompletion(() -> {
            log.info("Emitter completed");
            SseEmitterManager.removeEmitter(subscriberId);
        });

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
    public ResponseEntity<List<Notification>> listlistbyKeyd(@PathVariable String key, @PathVariable Long id) {
        return ResponseEntity.ok(notificationService.searchByKeyword(key, id));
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

record SimpleResponse(String content) {
}