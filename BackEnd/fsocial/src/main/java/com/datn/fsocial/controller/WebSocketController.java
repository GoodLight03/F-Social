package com.datn.fsocial.controller;

import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.TimeZone;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.model.request.ChatMessage;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.request.UserStatusDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.ConversationRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.MessageService;
import com.datn.fsocial.service.NotificationService;
import com.datn.fsocial.service.PageService;

import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

@Controller
@Slf4j
public class WebSocketController {
    @Autowired
    private MessageService messageService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private PageService pageService;

    @Autowired
    private AcountRepository accountRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Transactional
    @MessageMapping("/chat/{roomId}")
    public ChatMessage chat(@DestinationVariable String roomId, ChatMessage message) {
        log.info("Nhận tin nhắn: roomId={}, message={}", roomId, message);

        // Load conversation + members
        Conversation conversation = conversationRepository.findByIdFetchMembers(message.getIdConver())
                .orElse(null);

        if (conversation == null) {
            log.warn("Không tìm thấy conversation id={}", message.getIdConver());
            return null;
        }

        // Làm sạch nội dung
        String rawMsg = message.getMessage();
        String finalMsg = rawMsg.contains("_") ? rawMsg.substring(rawMsg.indexOf("_") + 1) : rawMsg;

        // Lưu tin nhắn duy nhất
        try {
            CreateMessageRequest req = new CreateMessageRequest();
            req.setIdacount(message.getIduser());
            req.setIdchat(message.getIdConver());
            req.setReplymessage(finalMsg);
            messageService.addMessage(req);
        } catch (Exception e) {
            log.warn("⚠️ Tin nhắn có thể đã được lưu hoặc lỗi khi lưu: {}", e.getMessage());
        }

        // Format thời gian
        SimpleDateFormat outputFormat = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
        outputFormat.setTimeZone(TimeZone.getTimeZone("UTC"));
        String outputTime = outputFormat.format(new Date());

        ChatMessage response = new ChatMessage(
                0L,
                outputTime,
                finalMsg,
                message.getIduser(),
                message.getIdConver(),
                message.getUser(),
                accountRepository.findById(message.getIduser()).get().getPages().get(0).getAvatar());

        // ============================================================
        // Xử lý GROUP
        // ============================================================
        if ("GROUP".equalsIgnoreCase(conversation.getType())) {
            conversation.getMembers().stream()
                    .filter(m -> "CREATE".equalsIgnoreCase(m.getStatus()))
                    .filter(m -> !(m.getAcount().getId()==message.getIduser()))
                    .forEach(m -> {
                        Long receiverId = m.getAcount().getId();
                        messagingTemplate.convertAndSend("/topic/" + receiverId, response);
                        log.info("📤 Gửi tin nhóm {} -> memberId={}", roomId, receiverId);
                    });

            //  Gửi về topic chung để người gửi hiển thị ngay
            messagingTemplate.convertAndSend("/topic/" + roomId, response);
            return response;
        }

        // ============================================================
        // Xử lý PRIVATE
        // ============================================================
        if ("PRIVATE".equalsIgnoreCase(conversation.getType())) {
            conversation.getMembers().stream()
                    .filter(m -> !(m.getAcount().getId()==message.getIduser()))
                    .forEach(m -> {
                        Long receiverId = m.getAcount().getId();
                        messagingTemplate.convertAndSend("/topic/" + receiverId, response);
                        log.info("Gửi tin cá nhân {} -> {}", roomId, receiverId);
                    });

            // KHÔNG @SendTo ở private, chỉ return cho người gửi
            return response;
        }

        return response;
    }

    // @MessageMapping("/chat/{roomId}")
    // @SendTo("/topic/{roomId}")
    // public ChatMessage chat(@DestinationVariable String roomId, ChatMessage message) {
    //     System.out.println(message);
    //     log.info(message.getIduser() + "SAU");

    //     CreateMessageRequest message2 = new CreateMessageRequest();
    //     // message2.set(message.getMessage());
    //     message2.setIdacount(message.getIduser());
    //     message2.setIdchat(message.getIdConver());
    //     message2.setReplymessage(message.getMessage());
    //     log.info(message2.toString());
    //     messageService.addMessage(message2);

    //     SimpleDateFormat outputFormat = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
    //     outputFormat.setTimeZone(TimeZone.getTimeZone("UTC"));
    //     String outputTime = outputFormat.format(new Date(System.currentTimeMillis()));

    //     return new ChatMessage(0L, outputTime, message.getMessage(), message.getIduser(), message.getIdConver(),
    //             message.getIduser().toString());
    //     // pageService.getPagesByAccountAndType(message.getIduser(),"PROFILE").get(0).getName());

    // }
}
