package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Comment;
import com.datn.fsocial.model.request.UpdateCommentRequest;
import com.datn.fsocial.model.response.CommentDTO;

public interface CommentService {
     Comment createComment(Comment create);

    Comment updateComment(Long id, String updateCommnet);

    void deleteCommentByPost(Long idPost);

    void deleteComment(Long id);    

    List<CommentDTO> getCommentByPost(Long idPost);

    Comment getCommentByid(Long id);

    Long countCommnet(Long idPost);
}
