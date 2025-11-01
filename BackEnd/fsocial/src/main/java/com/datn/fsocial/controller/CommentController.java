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
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.model.request.UpdateCommentRequest;
import com.datn.fsocial.model.response.CommentDTO;
import com.datn.fsocial.service.CommentService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/comment")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class CommentController {
     @Autowired
    private CommentService commentService;
    
    @PostMapping(value = "/create")
    public ResponseEntity<?> createTopic(@RequestParam("content") String content,
            @RequestParam("IdAccout") Long IdAccout,
            @RequestParam("IdPost") Long IdPost) {
        Comment newComment = new Comment();
        Account account = new Account();
        Post post = new Post();
        account.setId(IdAccout);
        post.setId(IdPost);
        newComment.setAcount(account);
        newComment.setPost(post);
        newComment.setContent(content);
        return ResponseEntity.ok(commentService.createComment(newComment));
    }
    @PutMapping("/update/{id}/{content}")
    public ResponseEntity<?> updateComment(
        @PathVariable Long id,
        @PathVariable String content) {
    Comment updated = commentService.updateComment(id, content);
    return ResponseEntity.ok(updated);
    }
    @GetMapping("/getCommentId/{id}")
    public ResponseEntity<?> getComment(@PathVariable Long id) {
        Comment comment = commentService.getCommentByid(id);
        return ResponseEntity.ok(comment);
    }
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteComment(
            @PathVariable Long id) {
        commentService.deleteComment(id);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/post/{idPost}")
    public ResponseEntity<?> getCommentsByPost(@PathVariable Long idPost) {
        List<CommentDTO> comments = commentService.getCommentByPost(idPost);
        return ResponseEntity.ok(comments);
    }
}
