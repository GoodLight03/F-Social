package com.datn.fsocial.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Reaction;

public interface ReactionRepository extends JpaRepository<Reaction,Long>{
    // Tìm reaction theo accountId và postId
    @Query("SELECT r FROM Reaction r WHERE r.acount.id = :accountId AND r.post.id = :postId")
    Optional<Reaction> findByAcountIdAndPostId(@Param("accountId") Long accountId,
                                               @Param("postId") Long postId);

                                               // xóa danh sách reaction theo bài đăng
     @Query("DELETE FROM Reaction c WHERE c.post.id = :postId")
     void deleteByPostIdReaction(@Param("postId") Long postId);
}
