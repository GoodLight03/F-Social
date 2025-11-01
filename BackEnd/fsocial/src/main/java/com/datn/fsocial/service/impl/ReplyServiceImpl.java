package com.datn.fsocial.service.impl;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Comment;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Reply;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateReplyRequest;
import com.datn.fsocial.model.response.ReplyDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.CommentRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.ReplyRepository;
import com.datn.fsocial.service.ReplyService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ReplyServiceImpl implements ReplyService {

    @Autowired
    private ReplyRepository replyRepository;

    @Autowired
    private AcountRepository accountRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PageRepository pageRepository;

    @Override
    public Reply createReply(Reply create) {
        Account account = accountRepository.findById(create.getAcount().getId())
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản "));

        Comment comment = commentRepository.findById(create.getComment().getId())
                .orElseThrow(() -> new BadRequestException("Không tìm thấy bình luận "));
        if (create.getContent().trim() == null || create.getContent().trim().isEmpty()) {
            throw new BadRequestException("Nội dung trả lời bình luận không được để trống............");
        }

        return replyRepository.save(create);

    }

    @Override
    public Reply updateReply(Long id, UpdateReplyRequest update) {
        Reply existingReyly = replyRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy trả lời bình luận.... "));
        Account account = accountRepository.findById(update.getIdAccout())
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản"));
        Comment comment = commentRepository.findById(update.getIdComment())
                .orElseThrow(() -> new BadRequestException("Không tìm thấy bình luận!!!!!"));
        if (update.getContent() != null && !update.getContent().trim().isEmpty()) {
            existingReyly.setContent(update.getContent());
        }
        existingReyly.setCreateTime(new Date(System.currentTimeMillis()));
        existingReyly.setAcount(account);
        existingReyly.setComment(comment);
        return replyRepository.save(existingReyly);
    }


    @Override
    public void deleteReply(Long id) {
        if (!replyRepository.existsById(id)) {
            throw new BadRequestException("trả lời bình luận không tồn tại");
        }
        replyRepository.deleteById(id);
    }

    @Override
    public void deleteReplyByComment(Long idComment) {
        boolean replycommentExists = commentRepository.existsById(idComment);
        if (replycommentExists) {
            replyRepository.deleteByPostIdReply(idComment);
        }
    }

    @Override
    public Reply getReplyByid(Long id) {
        return replyRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy trả lời  bình luận......"));
    }

    @Override
    public List<ReplyDTO> getListReplyAndPostWithComment(Long idComment) {
        List<Reply> replies = replyRepository.findReplyByCommentIdAndPostIds(idComment);
        
        
        return replies.stream().map(reply -> {
        ReplyDTO dto = new ReplyDTO();
        dto.setId(reply.getId());
        dto.setContent(reply.getContent());
        dto.setCreateTime(reply.getCreateTime());

        Comment comment = reply.getComment();
        if (comment != null) {
            dto.setIdComment(comment.getId());
            if (comment.getPost() != null) {
                dto.setIdPost(comment.getPost().getId());
                if (comment.getPost().getPage() != null) {
                    dto.setIdPage(comment.getPost().getPage().getId());
                }
            }
        }

        Account account = reply.getAcount();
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
    
}
