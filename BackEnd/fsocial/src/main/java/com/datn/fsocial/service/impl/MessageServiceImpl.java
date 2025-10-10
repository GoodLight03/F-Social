package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Member;
import com.datn.fsocial.entity.Message;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.response.ContactDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.ConversationRepository;
import com.datn.fsocial.repository.MessageRepository;
import com.datn.fsocial.service.MessageService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class MessageServiceImpl implements MessageService {

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private AcountRepository acountRepository;

    @Override
    public Conversation addMessage(CreateMessageRequest createMessageRequest) {
        Conversation conversation = conversationRepository.findById(createMessageRequest.getIdchat()).get();
        Account account = acountRepository.findById(createMessageRequest.getIdacount()).get();

        Message message = new Message();
        message.setContent(createMessageRequest.getReplymessage());
        message.setAcount(account);
        message.setConversation(conversation);

        if (conversation.getMessages() == null) {
            List<Message> list = new ArrayList<>();
            list.add(message);
            conversation.setMessages(list);
            return conversationRepository.save(conversation);
        } else {
            List<Message> listt = new ArrayList<>();
            listt.add(message);
            conversation.setMessages(listt);
            return conversationRepository.save(conversation);
        }

    }

    @Override
    public List<ContactDTO> findUserContacts(Long idAc) {

        HashSet<Conversation> conversations = conversationRepository.getConversationsByUser(idAc);
        if (conversations.isEmpty()) {
            return null;
        }

        List<ContactDTO> contactDTOList = new ArrayList<>();
        for (Conversation conversation : conversations) {
            for (Member member : conversation.getMembers()) {
                if(member.getAcount().getId() !=idAc && member.getStatus().equals("CREATE")){
                    ContactDTO contactDTO = ContactDTO.builder()
                            .id(member.getId())
                            .name(member.getAcount().getPages().get(0).getName())
                            .photo(member.getAcount().getPages().get(0).getAvatar())
                            .idCon(conversation.getId())
                            .idPg(member.getAcount().getPages().get(0).getId())
                            .idCus(member.getAcount().getId())
                            .build();

                    contactDTOList.add(contactDTO);
                }
            }
        }

        return contactDTOList;
    }

    @Override
    public ContactDTO anonymousContact(Long idCover,Long idAc) {
        HashSet<Conversation> conversations = conversationRepository.getConversationsByUser(idAc);
        if (conversations.isEmpty()) {
            return null;
        }
        ContactDTO contactDTO=new ContactDTO();
        for (Conversation conversation : conversations) {
            for (Member member : conversation.getMembers()) {
                if(member.getAcount().getId() !=idAc && member.getStatus().equals("CREATE")){
                    contactDTO = ContactDTO.builder()
                            .id(member.getId())
                            .name(member.getAcount().getPages().get(0).getName())
                            .photo(member.getAcount().getPages().get(0).getAvatar())
                            .idCon(conversation.getId())
                            .idPg(member.getAcount().getPages().get(0).getId())
                            .idCus(member.getAcount().getId())
                            .build();

                }
                // else{
                //     throw new IllegalArgumentException("Bị chặn không thể nhắn");
                // }
            }
        }
        return contactDTO;
    }

}
