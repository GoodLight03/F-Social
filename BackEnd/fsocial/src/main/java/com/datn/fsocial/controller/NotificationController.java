package com.datn.fsocial.controller;

import java.util.List;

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

import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.model.response.ContactDTO;
import com.datn.fsocial.service.NotificationService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/notification")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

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

    @DeleteMapping(path = "/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        notificationService.delete(id);
        return ResponseEntity.ok().build();
    }
}
