package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Comment;

public interface CommentRepository extends JpaRepository<Comment,Long>{
        @Query("DELETE FROM Comment c WHERE c.post.id = :postId")
    void deleteByPostId(@Param("postId") Long postId);

    @Query("SELECT c FROM Comment c WHERE c.acount.id = :acountId AND c.post.id = :postId")
    Optional<Comment> findByAcountIdAndPostId(@Param("acountId") Long acountId, @Param("postId") Long postId);

    @Query("SELECT c FROM Comment c " +
           "JOIN FETCH c.post p " +
           "JOIN FETCH c.acount a " +
           "LEFT JOIN FETCH p.page pg " +
           "WHERE p.id = :idPost " +
           "ORDER BY c.createTime DESC")
    List<Comment> findByPostId(@Param("idPost") Long idPost);

    @Query("SELECT c FROM Comment c WHERE c.post.id = :postId")
    List<Comment> findByPostIdCm(@Param("postId") Long postId);
}
