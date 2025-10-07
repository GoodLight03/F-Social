package com.datn.fsocial.controller;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.TimeZone;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import com.datn.fsocial.model.request.ChatMessage;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.service.MessageService;
import com.datn.fsocial.service.PageService;

import lombok.extern.slf4j.Slf4j;

@Controller
@Slf4j
public class WebSocketController {
    @Autowired
    private MessageService messageService;

    @Autowired
    private PageService pageService;

    @MessageMapping("/chat/{roomId}")
    @SendTo("/topic/{roomId}")
    public ChatMessage chat(@DestinationVariable String roomId, ChatMessage message) {
        System.out.println(message);

        CreateMessageRequest message2 = new CreateMessageRequest();
        //message2.setSenderEmail(message.getMessage());
        message2.setIdacount(message.getIduser());
        message2.setIdchat(message.getIdConver());
        message2.setReplymessage(message.getMessage());
        log.info(message2.toString());
        messageService.addMessage(message2);


        SimpleDateFormat outputFormat = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
        outputFormat.setTimeZone(TimeZone.getTimeZone("UTC"));
        String outputTime = outputFormat.format(new Date(System.currentTimeMillis()));

        return new ChatMessage(0L, outputTime, message.getMessage(),message.getIduser(),message.getIdConver(),
                "");
                                //pageService.getPagesByAccountAndType(message.getIduser(),"PROFILE").get(0).getName());

    }
}
