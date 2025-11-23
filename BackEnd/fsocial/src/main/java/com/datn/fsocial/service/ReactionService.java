package com.datn.fsocial.service;

import com.datn.fsocial.entity.Reaction;

public interface ReactionService {
    Reaction createReaction(Long idAcc, Long idPost);

    void deleteReaction(Long id);

    Reaction getReaction(Long idAcc, Long idPost);

    void deleteReactionByPost(Long idPost);

    Long countRection(Long idPost);
}
