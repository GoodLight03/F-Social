package com.datn.fsocial.service.impl;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Comment;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateCommentRequest;
import com.datn.fsocial.model.response.CommentDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.CommentRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.PostRepository;
import com.datn.fsocial.repository.ReplyRepository;
import com.datn.fsocial.service.CommentService;
import com.datn.fsocial.service.ReplyService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class CommentServiceImpl  implements CommentService {
    
    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private PostRepository postRepository;
    
    @Autowired
    private PageRepository pageRepository;

    @Autowired
    private ReplyService replyService;

    @Autowired
    private ReplyRepository replyRepository;
    
    @Override
    public Comment createComment(Comment create) {
        Account acc = acountRepository.findById(create.getAcount().getId())
               .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản."));
        Post post = postRepository.findById(create.getPost().getId())
                .orElseThrow(() -> new BadRequestException("Bài viết không còn khả dụng!"));
            
        if (create.getContent().trim() == null || create.getContent().trim().isEmpty()) {
            throw new BadRequestException("Nội dung bình luận không được để trống............");
        }
        return commentRepository.save(create);
    }

    @Override
    public Comment updateComment(Long id, String updateCommnet) {
        Comment existingComment = commentRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy bình luận.... "));
       
        if (updateCommnet != null && !updateCommnet.trim().isEmpty()) {
            existingComment.setContent(updateCommnet);
        }
        existingComment.setCreateTime(new Date(System.currentTimeMillis()));
        return commentRepository.save(existingComment);
    }
    // xóa bài đăng tự động xóa bình luận.
    @Override
    public void deleteCommentByPost(Long idPost) {
        boolean postExists = postRepository.existsById(idPost);

         if (!postExists) {
        throw new RuntimeException("Không tìm thấy bài đăng với ID: " + idPost);
            }

    List<Comment> comments = commentRepository.findByPostIdCm(idPost);

    for (Comment cmt : comments) {
        replyService.deleteReplyByComment(cmt.getId());
    }
    commentRepository.deleteByPostId(idPost);
    }

    @Override
    public List<CommentDTO> getCommentByPost(Long idPost) {
        List<Comment> comments = commentRepository.findByPostId(idPost);

    return comments.stream().map(comment -> {
        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setCreateTime(comment.getCreateTime());

        Post post = comment.getPost();
        if (post != null) {
            dto.setIdPost(post.getId());
            if (post.getPage() != null) {
                dto.setIdPage(post.getPage().getId());
            }
        }
        Account account = comment.getAcount();
        if (account != null) {
            dto.setIdAccount(account.getId());

            Page personalPage = pageRepository.findMyProfile(account.getId());

            if (personalPage != null) {
                dto.setAccountName(personalPage.getName());
                dto.setAccountImage(personalPage.getAvatar());
            }
        }

        return dto;
        }).collect(Collectors.toList());
    }

    @Override
    public Comment getCommentByid(Long id) {
        return commentRepository.findById(id)
            .orElseThrow(() -> new BadRequestException("Không tìm thấy bình luận......"));
    }

    @Override
    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id)) {
            throw new BadRequestException("Comment không tồn tại");
        }
       commentRepository.deleteById(id);
    }

    @Override
    public Long countCommnet(Long idPost) {
        long totalComments = commentRepository.countCommentByPostId(idPost);
        List<Long> commentIds = commentRepository.findCommentIdsByPostId(idPost);
        long totalReply = 0;
        if (!commentIds.isEmpty()) {
            totalReply = replyRepository.countReplyByCommentIds(commentIds);
        }

        return totalComments + totalReply;
    }
    
}
