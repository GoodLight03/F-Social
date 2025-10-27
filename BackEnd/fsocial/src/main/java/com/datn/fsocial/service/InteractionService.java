package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Interaction;

public interface InteractionService {
    Interaction savePostFavor(Long idAc, Long IdPost);

    void deletePostInteraction(Long id);

    List<Interaction> search(String key, Long acountId);
     
    List<Interaction> getAllByid(Long acountId);

    Interaction sharePost(Long idPost, Long idAc);

    List<Interaction> getAllByShare(Long acid);

    List<Interaction> searchShare(String keyword, Long acID);
}
