package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Post;
import com.datn.fsocial.model.request.UpdatePostRequest;
import com.datn.fsocial.model.response.PostDTO;

import org.springframework.data.domain.Page;


public interface PostService {
    Post createPost(Post postC, Long id);

    Post updatePost(Long id, UpdatePostRequest postU);

    Page<Post> getAll(int page,int size);

    List<PostDTO> searchPost(String key);

    void deletePost(Long id);

     List<PostDTO> getPendingPost();

    List<PostDTO> getPostsByPageAndAccount(Long pageId, Long acountId);

    List<PostDTO> getPostsToFeed(Long acountId);

    PostDTO getPostById(Long id,Long acountId);

    List<PostDTO> getPendingPostsForum();

    List<PostDTO> getPendingPostsGroup(Long pageId);

    List<PostDTO> getApprovedPostsByPage(Long pageId);

    Post approvePost(Long id);

    List<PostDTO> getPostInteracSaved(Long idAC);

    List<PostDTO> searchPostInteracSaved(Long accountI, String keyword);

    List<PostDTO> searchPostForForum(String keyword);
}
