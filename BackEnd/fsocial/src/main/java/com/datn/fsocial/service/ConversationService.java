package com.datn.fsocial.service;

import java.util.List;
import java.util.Optional;

import com.datn.fsocial.entity.Conversation;

public interface ConversationService {
    Conversation addConver(Conversation conversation);

    Optional<Conversation> getConver(Long idmem1,Long idmem2);

    public Conversation getById(Long id);
}
