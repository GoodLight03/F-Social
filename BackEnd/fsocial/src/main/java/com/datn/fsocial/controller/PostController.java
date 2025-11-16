package com.datn.fsocial.controller;

import java.io.IOException;
import java.util.Base64;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Topic;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdatePostRequest;
import com.datn.fsocial.model.response.PostDTO;
import com.datn.fsocial.service.PostService;

import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Sort;




@RestController
@RequestMapping("/api/post")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class PostController {
    @Autowired
    private PostService postService;

    @PostMapping("/create")
    public ResponseEntity<?> createPost(
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam("pageId") Long pageId,
            @RequestParam("acountId") Long acountId,
            @RequestParam("topicId") Long topicId,
            @RequestParam(value = "img", required = false) MultipartFile img,
            @RequestParam("type") String type,
            @RequestParam("regime") String regime,
            @RequestParam("postOldId") Long postid) {
        log.info("[CREATE POST REQUEST]" + title + content + pageId + acountId + topicId + type + regime);

        Post post = new Post();
        post.setTitle(title);
        post.setContent(content);

        try {

            if (img != null && !img.isEmpty()) {
                post.setImg(Base64.getEncoder().encodeToString(img.getBytes()));
            }
        } catch (IOException e) {
            throw new RuntimeException("Error reading file or image", e);
        }

        if (type == null || type.isEmpty()) {
            post.setType("POST");
        } else {
            post.setType(type.toUpperCase());
        }

        if (regime != null && !regime.isEmpty()) {
            post.setRegime(regime.toUpperCase());
        }

        Page page = new Page();
        page.setId(pageId);
        post.setPage(page);

        Account account = new Account();
        account.setId(acountId);
        post.setAcount(account);

        Topic topic = new Topic();
        topic.setId(topicId);
        post.setTopic(topic);

        Post createdPost = postService.createPost(post, postid);

        return ResponseEntity.ok(createdPost);

    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updatePost(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam("pageId") Long pageId,
            @RequestParam("acountId") Long acountId,
            @RequestParam("topicId") Long topicId,
            @RequestParam(value = "img", required = false) MultipartFile img,
            @RequestParam("type") String type,
            @RequestParam("regime") String regime) {
        UpdatePostRequest request = new UpdatePostRequest();
        log.info("REUPDATE" + request.toString());
        request.setTitle(title);
        request.setContent(content);
        try {

            if (img != null && !img.isEmpty()) {
                request.setImg(Base64.getEncoder().encodeToString(img.getBytes()));
            }
        } catch (IOException e) {
            throw new RuntimeException("Error reading file or image", e);
        }
        request.setPageId(pageId);
        request.setAcountId(acountId);
        request.setTopicId(topicId);

        // Nếu không truyền type => giữ nguyên ở service
        if (type != null && !type.isEmpty()) {
            request.setType(type.toUpperCase());
        }

        // Nếu không truyền regime => giữ nguyên ở service
        if (regime != null && !regime.isEmpty()) {
            request.setRegime(regime.toUpperCase());
        }

        Post updatedPost = postService.updatePost(id, request);
        return ResponseEntity.ok(updatedPost);

    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deletePost(@PathVariable Long id) {
        postService.deletePost(id);
        return ResponseEntity.ok().build();

    }

    @GetMapping("/search")
    public ResponseEntity<?> searchPosts(@RequestParam("keyword") String keyword) {
        List<PostDTO> results = postService.searchPostForForum(keyword);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingPosts() {
        List<PostDTO> pending = postService.getPendingPost();
        return ResponseEntity.ok(pending);
    }

    @GetMapping("/page/{pageId}/account/{accountId}")
    public ResponseEntity<?> getPostsByPageAndAccount(
            @PathVariable Long pageId,
            @PathVariable Long accountId) {
        try {
            List<PostDTO> posts = postService.getPostsByPageAndAccount(pageId, accountId);
            return ResponseEntity.ok(posts);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Lỗi khi hiển thị bài đăng: " + e.getMessage());
        }
    }

    @GetMapping("/feed/{acountId}")
    public ResponseEntity<?> getFeedPosts(@PathVariable("acountId") Long acountId) {
        List<PostDTO> posts = postService.getPostsToFeed(acountId);

        if (posts.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT)
                    .body("Không có bài đăng nào để hiển thị trên bảng Feed.");
        }

        return ResponseEntity.ok(posts);

    }

    @GetMapping("/get/{id}/{acountId}")
    public ResponseEntity<PostDTO> getPost(@PathVariable Long id, @PathVariable Long acountId) {
        PostDTO post = postService.getPostById(id, acountId);
        return ResponseEntity.ok(post);
    }

    @GetMapping("/pending/forum")
    public ResponseEntity<?> getPendingPostsForum() {
        List<PostDTO> pendingPosts = postService.getPendingPostsForum();
        return ResponseEntity.ok(pendingPosts);

    }

    @GetMapping("/pending/group/{pageId}")
    public ResponseEntity<?> getPendingPostsGroup(@PathVariable Long pageId) {
        List<PostDTO> pendingPosts = postService.getPendingPostsGroup(pageId);
        return ResponseEntity.ok(pendingPosts);

    }

    @GetMapping("/approved/{pageId}")
    public ResponseEntity<?> getApprovedPostsByPage(@PathVariable Long pageId) {

        List<PostDTO> posts = postService.getApprovedPostsByPage(pageId);
        return ResponseEntity.ok(posts);

    }

    @PutMapping("/approvev/{id}")
    public ResponseEntity<?> approvePost(
            @PathVariable Long id) {
        Post post = postService.approvePost(id);
        return ResponseEntity.ok(post);

    }

    @GetMapping("/posts")
    public org.springframework.data.domain.Page<Post> getPosts(@RequestParam int page,
            @RequestParam int size) {
        return postService.getAll(page,size);
    }

    // hàm hiển thị bài đắng đã yêu thích
    @GetMapping("/saved/{accountId}")
    public ResponseEntity<List<PostDTO>> getSavedPosts(@PathVariable Long accountId) {
        List<PostDTO> posts = postService.getPostInteracSaved(accountId);
        return ResponseEntity.ok(posts);
    }

    // hàm tìm kiếm bài đắng đã yêu thích
    @GetMapping("/saved/search/{accountId}/{keyword}")
    public ResponseEntity<List<PostDTO>> searchSavedPosts(
            @PathVariable Long accountId,
            @PathVariable String keyword) {

        List<PostDTO> posts = postService.searchPostInteracSaved(accountId, keyword);
        return ResponseEntity.ok(posts);
    }

}
