package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Reply;

public interface ReplyRepository extends JpaRepository<Reply,Long>{
     @Query("DELETE FROM Reply c WHERE c.comment.id = :commentId")
    void deleteByPostIdReply(@Param("postId") Long commentId);

    @Query("SELECT r FROM Reply r WHERE r.comment.id = :idComment ORDER BY r.createTime DESC")
    List<Reply> findReplyByCommentIdAndPostIds(@Param("idComment") Long idComment);
}
