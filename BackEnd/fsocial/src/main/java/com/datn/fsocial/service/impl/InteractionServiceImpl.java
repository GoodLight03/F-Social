package com.datn.fsocial.service.impl;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.InteractionRepository;
import com.datn.fsocial.repository.PostRepository;
import com.datn.fsocial.service.InteractionService;

import jakarta.transaction.Transactional;

import com.datn.fsocial.model.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class InteractionServiceImpl implements InteractionService {
    @Autowired
    private InteractionRepository interactionRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private AcountRepository accountRepository;

    @Override
    public Interaction createInteracrtion(Interaction interactions, Long idAcc, Long idPost) {

        Account account = accountRepository.findById(idAcc)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với ID: " + idAcc));

        Post post = postRepository.findById(idPost)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài đăng với ID: " + idPost));

        Optional<Interaction> existing = interactionRepository
                .findByAcountIdAndPostIdAndType(idAcc, idPost, interactions.getType());

        if (existing.isPresent()) {
            interactions = existing.get();
            interactions.setStatus(interactions.getStatus() != null ? interactions.getStatus() : "ACTIVE");
            interactions.setCreateTime(new Date());
        } else {
            String type = interactions.getType();
            Long idNew = interactions.getIdPostNew();
            interactions = new Interaction();
            interactions.setAcount(account);
            interactions.setPost(post);
            interactions.setType(type);
            interactions.setStatus(interactions.getStatus() != null ? interactions.getStatus() : "ACTIVE");
            interactions.setCreateTime(new Date(System.currentTimeMillis()));

            if ("SHARED".equals(interactions.getType())) {
                interactions.setIdPostNew(idNew);
            } else {
                interactions.setIdPostNew(0);
            }
        }

        return interactionRepository.save(interactions);
    }

    @Transactional
    @Override
    public void deleteInteraction(Long idAccout, Long IdPost) {
        Account account = accountRepository.findById(idAccout)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với ID: " + idAccout));

        // Kiem tra xem co bai post duoc tha cam xuc khong
        Post post = postRepository.findById(IdPost)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài đăng với ID: " + IdPost));

        Optional<Interaction> existing = interactionRepository.findByAcountIdAndPostId(account.getId(), post.getId());
        System.out.println(">>> Try delete interaction for account " + idAccout + " and post " + IdPost);
        System.out.println(">>> Result exists? " + existing.isPresent());
        if (existing.isPresent()) {
            interactionRepository.delete(existing.get());

        }
    }

    @Override
    public Long countInteraction(Long idPost) {
        return interactionRepository.countSharedByPostId(idPost);
    }
}