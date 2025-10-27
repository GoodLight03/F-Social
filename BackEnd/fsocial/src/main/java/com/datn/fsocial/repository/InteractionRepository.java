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
    Optional<Interaction> findByAcountAndPostAndType(Account acount, Post post, String type);

    // tìm kiếm theo loại yêu thích
    @Query("""
    SELECT i
    FROM Interaction i
    WHERE i.acount.id = :acountId
      AND i.type = 'FAVOR'
      AND (
          LOWER(i.post.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
          OR LOWER(i.post.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
      )
    ORDER BY i.createTime DESC
""")
List<Interaction> searchFavoritePostsByKeyword(
    @Param("keyword") String keyword,
    @Param("acountId") Long acountId
);


    @Query("""
        SELECT i.post
        FROM Interaction i
        WHERE i.acount.id = :acountId
        ORDER BY i.createTime DESC
    """)
    List<Interaction> findAllPostsByAcountId(@Param("acountId") Long acountId);

    // lấy hết bài đăng yêu thích
     @Query("SELECT i.post FROM Interaction i " +
           "WHERE i.acount.id = :accountId AND i.type = 'FAVOR'")
     List<Interaction> findFavoritePostsByAccountId(@Param("accountId") Long accountId);

    // lấy hết bài đang đã được chia sẻ
     @Query("SELECT i FROM Interaction i " +
           "WHERE i.acount.id = :accountId AND i.type = 'SHARED' ")
    List<Interaction> findAllSharedByAccountAndPost(@Param("accountId") Long accountId
    );
                                                    
    // tìm kiếm theo loại bài đăng đã shared
    @Query("""
    SELECT i
    FROM Interaction i
    WHERE i.acount.id = :acountId
      AND i.type = 'SHARED'
      AND (
          LOWER(i.post.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
          OR LOWER(i.post.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
      )ORDER BY i.createTime DESC""")
    List<Interaction> searchSharedPostsByKeyword(
                                                  @Param("keyword") String keyword,
                                                  @Param("acountId") Long acountId
    );
}
