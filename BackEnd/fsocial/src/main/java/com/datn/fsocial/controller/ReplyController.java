package com.datn.fsocial.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Comment;
import com.datn.fsocial.entity.Reply;
import com.datn.fsocial.model.request.UpdateReplyRequest;
import com.datn.fsocial.model.response.ReplyDTO;
import com.datn.fsocial.service.ReplyService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/reply")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class ReplyController {
     @Autowired
    private ReplyService replyService;

    @PostMapping("/create")
    public ResponseEntity<?> createReply(
            @RequestParam("content") String content,
            @RequestParam("idAccout") Long idAccout,
            @RequestParam("idComment") Long idComment) {

        Reply reply = new Reply();
        reply.setContent(content);

        Account acc = new Account();
        acc.setId(idAccout);
        reply.setAcount(acc);

        Comment cmt = new Comment();
        cmt.setId(idComment);
        reply.setComment(cmt);

        Reply newReply = replyService.createReply(reply);
        return ResponseEntity.ok(newReply);
    }
    @GetMapping("/getID/{id}")
    public ResponseEntity<?> getReplyById(@PathVariable Long id) {
        Reply rep = replyService.getReplyByid(id);
        return ResponseEntity.ok(rep);
    }
    
      @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteComment(
            @PathVariable Long id) {
        replyService.deleteReply(id);
        return ResponseEntity.ok("Xóa trả bình luận thành công!");
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateReply(
        @PathVariable Long id,
        @RequestBody UpdateReplyRequest request) {
    Reply updated = replyService.updateReply(id, request);
    return ResponseEntity.ok(updated);
    }

    @GetMapping("/getreply/{idComment}")
    public ResponseEntity<?> getReplyByCommentAndPost(  
        @PathVariable Long idComment) {

    List<ReplyDTO> replies = replyService.getListReplyAndPostWithComment(idComment);
    return ResponseEntity.ok(replies);
}
}
