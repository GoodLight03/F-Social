package com.datn.fsocial.controller;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Message;
import com.datn.fsocial.model.request.ChatMessage;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.response.ContactDTO;
import com.datn.fsocial.service.ConversationService;
import com.datn.fsocial.service.MessageService;

import io.swagger.v3.oas.annotations.Operation;
import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/chats")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class MessageController {
    @Autowired
    private ConversationService conversationService;

     @Autowired
    private MessageService messageService;

    // public ResponseEntity<List<Conversation>> getAllChats() {
    //     try {
    //         return new ResponseEntity<List<Chat>>(conversationService.findallchats(), HttpStatus.OK);
    //     } catch (NoChatExistsInTheRepository e) {
    //        return new ResponseEntity("List not found", HttpStatus.CONFLICT);
    //     }
    // }

    // public ResponseEntity<Conversation> getChatById(@PathVariable Long id) {
    //     try {
    //         return new ResponseEntity<Chat>(conversationService.getById(id), HttpStatus.OK);
    //     } catch (ChatNotFoundException e) {
    //        return new ResponseEntity("Chat Not Found", HttpStatus.NOT_FOUND);
    //     }
    // }

    @PutMapping("/message/{chatId}")
    @Operation(summary = "Create Mesage")
    public ResponseEntity<Conversation> addMessage(@RequestParam("message") String message ,@RequestParam("acount") Long idacount, @PathVariable Long chatId) {
        log.info("Hello"+chatId.toString());
        CreateMessageRequest message2=new CreateMessageRequest();
        message2.setIdacount(idacount);
        message2.setIdchat(chatId);
        message2.setReplymessage(message);
        log.info("Add Mess"+message2.toString());
        return new ResponseEntity<Conversation>(messageService.addMessage(message2), org.springframework.http.HttpStatus.OK);
    }

    @GetMapping(path = "/loadcontact/{id}")
    public ResponseEntity<List<ContactDTO>> list(@PathVariable Long id){
        return ResponseEntity.ok(messageService.findUserContacts(id));
    }

    @GetMapping(path = "/anonymous/{idCover}/{id}")
    public ResponseEntity <ContactDTO> getAnonymousContact(@PathVariable Long idCover,@PathVariable Long id){
        return ResponseEntity.ok(messageService.anonymousContact(idCover,id));
    }

    @GetMapping("/getChatMessage/{id}")
    public List<ChatMessage> Getchat(@PathVariable Long id) {
            log.info(id.toString());
            Conversation chat=conversationService.getById(id);
            List<ChatMessage> lst=new ArrayList<>();
            for (Message message3 : chat.getMessages()) {
                ChatMessage chatMessage=ChatMessage.builder()
                .message(message3.getContent())
                .user(message3.getAcount().getPages().get(0).getName())
                .time(message3.getTimeChat().toString())
                .idConver(message3.getConversation().getId())
                .iduser(message3.getAcount().getId())
                .build();

                lst.add(chatMessage);
            }
            log.info(lst.toString());
    
            return lst;

    }
}
