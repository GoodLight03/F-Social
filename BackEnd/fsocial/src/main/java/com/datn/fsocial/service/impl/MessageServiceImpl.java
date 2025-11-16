package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Member;
import com.datn.fsocial.entity.Message;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.response.ContactDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.ConversationRepository;
import com.datn.fsocial.repository.MessageRepository;
import com.datn.fsocial.repository.PageRepository;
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

    @Autowired
    private PageRepository pageRepository;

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

            if ("GROUP".equals(conversation.getType())) {

                // boolean isMemberActive = conversation.getMembers().stream()
                //         .anyMatch(m -> m.getAcount().getId() == idAc && "CREATE".equals(m.getStatus()));

                // if (!isMemberActive)
                //     continue;

                String name = conversation.getName();
                String id="";
                String namev="";
                if (name != null && name.contains("_")) {
                    namev = name.split("_", 2)[1]; // Lấy phần sau dấu "_"
                    id = name.split("_", 2)[0];
                }

                Optional<Member> selfMemberOpt = conversation.getMembers().stream()
                        .filter(m -> m.getAcount().getId() == idAc && "CREATE".equals(m.getStatus()))
                        .findFirst();

                if (selfMemberOpt.isEmpty()) {
                    continue; // bỏ qua nhóm này vì người dùng không còn là thành viên active
                }

                Member selfMember = selfMemberOpt.get();

                ContactDTO groupDTO = ContactDTO.builder()
                        .id(selfMember.getId())
                        .name(namev)
                        .photo(pageRepository.findById(Long.valueOf(id)).get().getAvatar())
                        .idCon(conversation.getId())
                        .idPg(Long.valueOf(id))
                        .idCus(null)
                        .type("GROUP") // thêm field type để phân biệt
                        .build();
                contactDTOList.add(groupDTO);
                // continue; // skip sang conversation kế
            } else {
                for (Member member : conversation.getMembers()) {

                    if (member.getAcount().getId() != idAc && member.getStatus().equals("CREATE")) {
                        String name = null;
                        String photo = null;
                        Long idPg = null;

                        List<Page> pages = member.getAcount().getPages().stream()
                                .filter(p -> "PROFILE".equals(p.getType()))
                                .collect(Collectors.toList());

                        if (!pages.isEmpty()) {
                            Page page = pages.get(0);
                            name = page.getName();
                            photo = page.getAvatar();
                            idPg = page.getId();
                        } else {
                            name = member.getAcount().getUsername();
                        }
                        ContactDTO contactDTO = ContactDTO.builder()
                                .id(member.getId())
                                .name(name)
                                .photo(photo)
                                .idCon(conversation.getId())
                                .idPg(idPg)
                                .idCus(member.getAcount().getId())
                                .type("PRIVATE")
                                .time(member.getAcount().getJoindate())
                                .build();

                        contactDTOList.add(contactDTO);
                    }
                }
            }

        }

        return contactDTOList;
    }

    @Override
    public ContactDTO anonymousContact(Long idCover, Long idAc) {
        HashSet<Conversation> conversations = conversationRepository.getConversationsByUserPraivate(idAc);
        if (conversations.isEmpty()) {
            return null;
        }
        log.info("Conversations: {}", conversations);
        ContactDTO contactDTO = new ContactDTO();
        for (Conversation conversation : conversations) {
            if (conversation.getType().equals("PRIVATE")) {
                log.info("Con:"+conversation.toString());
                for (Member member : conversation.getMembers()) {
                    if (member.getAcount().getId() != idAc && member.getStatus().equals("CREATE")) {
                        log.info("Mem:" + member.toString());
                        contactDTO = ContactDTO.builder()
                                .id(member.getId())
                                .name(member.getAcount().getPages().get(0).getName())
                                .photo(member.getAcount().getPages().get(0).getAvatar())
                                .idCon(conversation.getId())
                                .idPg(member.getAcount().getPages().get(0).getId())
                                .idCus(member.getAcount().getId())
                                .type("PRIVATE")
                                .time(member.getAcount().getJoindate())
                                .build();

                    }
                    // else{
                    // throw new IllegalArgumentException("Bị chặn không thể nhắn");
                    // }
                }
            }
        }

        return contactDTO;
    }

    @Override
    public List<ContactDTO> findUserContactsV(Long idAc) {

        HashSet<Conversation> conversations = conversationRepository.getConversationsByUser(idAc);
        if (conversations.isEmpty()) {
            return null;
        }

        List<ContactDTO> contactDTOList = new ArrayList<>();
        for (Conversation conversation : conversations) {
            for (Member member : conversation.getMembers()) {
                if (member.getAcount().getId() != idAc && member.getStatus().equals("CREATE")) {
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
    public ContactDTO anonymousContactV(Long idCover, Long idAc) {
        HashSet<Conversation> conversations = conversationRepository.getConversationsByUser(idAc);
        if (conversations.isEmpty()) {
            return null;
        }
        ContactDTO contactDTO = new ContactDTO();
        for (Conversation conversation : conversations) {
            if (conversation.getType().equals("PRIVATE")) {

                for (Member member : conversation.getMembers()) {
                    if (member.getAcount().getId() != idAc && member.getStatus().equals("CREATE")) {
                        contactDTO = ContactDTO.builder()
                                .id(member.getId())
                                .name(member.getAcount().getPages().get(0).getName())
                                .photo(member.getAcount().getPages().get(0).getAvatar())
                                .idCon(conversation.getId())
                                .idPg(member.getAcount().getPages().get(0).getId())
                                .idCus(member.getAcount().getId())
                                .time(member.getAcount().getJoindate())
                                .build();

                    }
                    // else{
                    // throw new IllegalArgumentException("Bị chặn không thể nhắn");
                    // }
                }

            }
        }
        return contactDTO;
    }

}
