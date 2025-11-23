package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.entity.Post;

public interface InteractionRepository extends JpaRepository<Interaction, Long> {
  @Query("""
          SELECT i
          FROM Interaction i
          WHERE i.acount.id = :accountId
            AND i.post.id = :postId
            AND i.type = :type
      """)
  Optional<Interaction> findByAcountIdAndPostIdAndType(
      @Param("accountId") Long accountId,
      @Param("postId") Long postId,
      @Param("type") String type);

  @Query("SELECT r FROM Interaction r WHERE r.acount.id = :accountId AND r.post.id = :postId")
  Optional<Interaction> findByAcountIdAndPostId(@Param("accountId") Long accountId,
      @Param("postId") Long postId);

      @Query("SELECT COUNT(i) FROM Interaction i WHERE i.post.id = :postId AND i.type = 'SHARED'")
  long countSharedByPostId(@Param("postId") Long postId);
}
