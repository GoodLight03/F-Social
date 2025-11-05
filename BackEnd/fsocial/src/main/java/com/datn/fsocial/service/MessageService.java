package com.datn.fsocial.service;

import java.util.HashSet;
import java.util.List;

import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.model.request.CreateMessageRequest;
import com.datn.fsocial.model.response.ContactDTO;

public interface MessageService {

    Conversation addMessage(CreateMessageRequest createMessageRequest);

    List<ContactDTO> findUserContacts(Long idAc);

    ContactDTO anonymousContact(Long idCover,Long idAc);

    List<ContactDTO> findUserContactsV(Long idAc);

    ContactDTO anonymousContactV(Long idCover,Long idAc);


}
