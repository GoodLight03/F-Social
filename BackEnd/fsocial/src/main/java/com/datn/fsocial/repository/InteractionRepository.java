package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.entity.Post;

public interface InteractionRepository extends JpaRepository<Interaction,Long>{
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
}
