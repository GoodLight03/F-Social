package com.datn.fsocial.service.impl;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.repository.ConversationRepository;
import com.datn.fsocial.service.ConversationService;
import com.itextpdf.text.pdf.PdfStructTreeController.returnType;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ConversationServiceImpl implements ConversationService {

    @Autowired
    private ConversationRepository conversationRepository;

    @Override
    public Conversation addConver(Conversation conversation) {
        conversation.setCreateTime(new Date());
        return conversationRepository.save(conversation);
    }

    @Override
    public Optional<Conversation> getConver(Long idmem1, Long idmem2) {
        return conversationRepository.findConversationBetweenTwoIds(idmem1, idmem2);
    }

    @Override
    public Conversation getById(Long id) {
        return conversationRepository.getById(id);
    }

}
