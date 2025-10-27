package com.datn.fsocial.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.service.InteractionService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/interaction")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class InteractionController {
     @Autowired
        private InteractionService interactionService;

        @PostMapping("/favor/{accountId}/{postId}")
        public ResponseEntity<?> savePostFavor(
                        @PathVariable Long accountId,
                        @PathVariable Long postId) {
                Interaction result = interactionService.savePostFavor(accountId, postId);
                return ResponseEntity.ok(result);
        }

        @DeleteMapping("/delete/{id}")
        public ResponseEntity<?> deletePostFavorInteraction(@PathVariable Long id) {
                interactionService.deletePostInteraction(id);
                return ResponseEntity.ok("Xóa thành công bài viết khỏi danh sách yêu thích");
        }

        @GetMapping("/searchFavor/{keyword}")
        public ResponseEntity<?> searchPostFavor(
                        @RequestParam("keyword") String keyword,
                        @PathVariable Long accountId) {
                List<Interaction> results = interactionService.search(keyword, accountId);
                return ResponseEntity.ok(results);
        }

        @GetMapping("/favor/{accountId}")
        public ResponseEntity<?> getAllFavorPosts(@PathVariable("accountId") Long accountId) {
                List<Interaction> results = interactionService.getAllByid(accountId);
                return ResponseEntity.ok(results);
        }

        @PostMapping("/share")
        public ResponseEntity<Interaction> sharePost(
                        @PathVariable Long postId,
                        @PathVariable Long accountId) {

                Interaction interaction = interactionService.sharePost(postId, accountId);
                return ResponseEntity.ok(interaction);
        }

        @GetMapping("/share/search/{keyword}")
        public ResponseEntity<List<Interaction>> searchShare(
                        @PathVariable("keyword") String keyword,
                        @PathVariable Long accountId) {

                List<Interaction> result = interactionService.searchShare(keyword, accountId);
                return ResponseEntity.ok(result);
        }
        @GetMapping("/share/all/{accountId}")
        public ResponseEntity<List<Interaction>> getAllShared(@PathVariable Long accountId) {
                List<Interaction> result = interactionService.getAllByShare(accountId);
        return ResponseEntity.ok(result);
    }
}
