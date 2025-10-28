package com.datn.fsocial.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Reaction;
import com.datn.fsocial.service.ReactionService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/reaction")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class ReactionController {
    @Autowired
    private ReactionService reactionService;

    @PostMapping("/create/{accountId}/{postId}")
    public ResponseEntity<?> reactToPost(
            @PathVariable Long accountId,
            @PathVariable Long postId) {

        Reaction reaction = reactionService.createReaction(accountId, postId);
        return ResponseEntity.ok(reaction);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteReaction(
            @PathVariable Long id) {

        reactionService.deleteReaction(id);
        return ResponseEntity.ok().build();
    }
}
