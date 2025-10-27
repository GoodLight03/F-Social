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
import com.datn.fsocial.model.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class InteractionServiceImpl implements InteractionService {
    @Autowired
    private InteractionRepository interactionRepository;

    @Autowired
    private  AcountRepository accountRepository;

    @Autowired
    private PostRepository postRepository;
    
     @Override
     public Interaction savePostFavor(Long idAc, Long idPost) {
        try{
            // Lấy account và post
            
            Account account = accountRepository.findById(idAc)
                    .orElseThrow(() -> new BadRequestException("Account not found"));
            Post post = postRepository.findById(idPost)
                    .orElseThrow(() -> new BadRequestException("Post not found"));

            Optional<Interaction> existing = interactionRepository.findByAcountAndPostAndType(account, post, "FAVOR");
            if (existing.isPresent()) {
                log.info("Người dùng {} đã lưu bài viết {} trước đó", idAc, idPost);
                return existing.get();
            }

            Interaction interaction = new Interaction();
            interaction.setAcount(account);
            interaction.setPost(post);
            interaction.setType("FAVOR");
            interaction.setStatus("ACTIVE");
            interaction.setCreateTime(new Date(System.currentTimeMillis()));

            return interactionRepository.save(interaction);
    }catch(Exception e){
        log.error("Lỗi khi thêm bài viết yêu thích: {}", e.getMessage());
         throw new  BadRequestException("Không thể xóa tương tác");
    }
}

     //Xóa bài viết khỏi danh sách Interaction
     // dùng chung xóa bài viết yêu thích và bài viết đã shared
    @Override
    public void deletePostInteraction(Long id) {
        try {
            Interaction interaction = interactionRepository.findById(id)
                    .orElseThrow(() -> new BadRequestException("Interaction not found"));
            interactionRepository.delete(interaction);
            log.info("Đã xóa interaction id {}", id);
        } catch (Exception e) {
            log.error("Lỗi khi xóa interaction: {}", e.getMessage());
            throw new BadRequestException("Không thể xóa tương tác");
        }
    }
    //tìm kiếm bài viết yêu thích
    @Override
    public List<Interaction> search(String key, Long acountId) {
        if (key.trim() == null) {
            return getAllByid(acountId);
        }
        return interactionRepository.searchFavoritePostsByKeyword(key, acountId);

    }

    // lấy tất cả bài viết yêu thích
    @Override
    public List<Interaction> getAllByid(Long acountId) {
            return interactionRepository.findFavoritePostsByAccountId(acountId);
    }

    @Override
    public Interaction sharePost(Long idPost, Long idAc) {
        // 1. Lấy account
        Account account = accountRepository.findById(idAc)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // 2. Lấy post gốc
        Post originalPost = postRepository.findById(idPost)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        // 3. Tạo post mới dựa trên post gốc
        Post newPost = new Post();
        newPost.setTitle(originalPost.getTitle());
        newPost.setContent(originalPost.getContent());
        newPost.setImg(originalPost.getImg());
        newPost.setType(originalPost.getType());
        newPost.setStatus("DUYET");  // trạng thái bài viết mới
        newPost.setAcount(account);   // gán cho người share

        postRepository.save(newPost);

        // 4. Tạo interaction mới với type "shared"
        Interaction interaction = new Interaction();
        interaction.setAcount(account);
        interaction.setPost(originalPost); // post gốc
        interaction.setType("shared");
        interaction.setStatus("active");
        interaction.setIdPostNew(newPost.getId()); // lưu id của post mới

        interactionRepository.save(interaction);
        return interaction;
    }
    // lấy danh sách bái đăng đã chia sẻ
    @Override
    public List<Interaction> getAllByShare(Long accountId) {
        return interactionRepository.findAllSharedByAccountAndPost(accountId);
    }
    @Override
    public List<Interaction> searchShare(String keyword, Long acID) {
       if (keyword.trim() == null) {
            return getAllByShare(acID);
        }
        return interactionRepository.searchSharedPostsByKeyword(keyword, acID);
    }
}