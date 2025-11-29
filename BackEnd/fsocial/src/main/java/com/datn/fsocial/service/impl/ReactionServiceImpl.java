package com.datn.fsocial.service.impl;

import java.util.Date;
import java.util.HashMap;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Reaction;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.PostRepository;
import com.datn.fsocial.repository.ReactionRepository;
import com.datn.fsocial.service.ReactionService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ReactionServiceImpl implements ReactionService {

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private ReactionRepository reactionRepository;

    @Override
    public Reaction createReaction(Long idAcc, Long idPost) {
        // Kiểm tra xem có tài khoản đó không;
        Account account = acountRepository.findById(idAcc)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với ID: " + idAcc));

        // Kiem tra xem co bai post duoc tha cam xuc khong
        Post post = postRepository.findById(idPost)
                .orElseThrow(() -> new BadRequestException("Bài viết không còn khả dụng!"));

        // Lấy reaction đã có với bài đăng và account
        Optional<Reaction> existingReaction = reactionRepository.findByAcountIdAndPostId(idAcc, idPost);

        Reaction reaction = new Reaction();
        if (existingReaction.isPresent()) {
            reaction = existingReaction.get();
            return reaction;
        }
        reaction.setAcount(account);
        reaction.setPost(post);
        reaction.setStatus("ACTIVE");
        reaction.setCreateTime(new Date(System.currentTimeMillis()));

        return reactionRepository.save(reaction);

    }

    // Xóa cảm xúc của đúng bài viết của người dùng thả
    @Override
    public Reaction getReaction(Long idAcc, Long idPost) {
        // Kiểm tra xem có tài khoản đó không;
        System.out.println(">>> CHECK reaction for acc " + idAcc + " and post " + idPost + ": ");
        Account account = acountRepository.findById(idAcc)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với ID: " + idAcc));

        // Kiem tra xem co bai post duoc tha cam xuc khong
        Post post = postRepository.findById(idPost)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài đăng với ID: " + idPost));

        // Lấy reaction đã có với bài đăng và account
        Optional<Reaction> existingReaction = reactionRepository.findByAcountIdAndPostId(account.getId(), post.getId());
        return existingReaction.orElse(null);

    }

    @Override
    public void deleteReaction(Long id) {
        reactionRepository.deleteById(id);
    }

     @Override
    public void deleteReactionByPost(Long idPost) {
       boolean postExists = postRepository.existsById(idPost);

        if (!postExists) {
            reactionRepository.deleteByPostIdReaction(idPost);
        }
    }

    @Override
     public Long countRection(Long idPost) {
        
         long totalLikes = reactionRepository.countByPostId(idPost);
         
         return totalLikes;
     }

}