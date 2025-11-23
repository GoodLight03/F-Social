package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Interaction;

public interface InteractionService {
     Interaction createInteracrtion(Interaction interactions, Long idAccout, Long idPost);

    void deleteInteraction(Long idAccout , Long idPost);

    Long countInteraction(Long idPost);
}
