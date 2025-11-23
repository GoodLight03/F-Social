package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;

public interface PostRepository extends JpaRepository<Post, Long> {
  @Query(value = """
      SELECT DATE(p.create_date) AS date, COUNT(*) AS count
      FROM post p
      WHERE p.page_id = :pageId
        AND p.create_date >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
      GROUP BY DATE(p.create_date)
      ORDER BY DATE(p.create_date)
      """, nativeQuery = true)
  List<Object[]> countPostsByDate(@Param("pageId") Long pageId, @Param("days") int days);

  List<Post> findByStatus(String status);

  boolean existsById(Long id);

  @Query("SELECT p FROM Post p WHERE " +
      "LOWER(p.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
      "LOWER(p.content) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
      "LOWER(p.type) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
      "LOWER(p.status) LIKE LOWER(CONCAT('%', :keyword, '%'))")
  List<Post> searchPosts(@Param("keyword") String keyword);

  // Cập nhật trạng thái bài đăng
  @Modifying
  @Query("UPDATE Post p SET p.status = :status WHERE p.id = :id")
  int updatePostStatus(@Param("id") Long id, @Param("status") String status);

  // Tất cả bài đăng của trang
  @Query("SELECT p FROM Post p WHERE p.page.id = :pageId ORDER BY p.createTime DESC")
  List<Post> findAllByPage(@Param("pageId") Long pageId);

  // Chỉ bài đăng chế độ PUBLIC
  @Query("SELECT p FROM Post p WHERE p.page.id = :pageId AND p.regime = 'PUBLIC' ORDER BY p.createTime DESC")
  List<Post> findPublicPosts(@Param("pageId") Long pageId);

  // Bài đăng chế độ PUBLIC hoặc FRIEND
  @Query("SELECT p FROM Post p WHERE p.page.id = :pageId AND (p.regime = 'PUBLIC' OR p.regime = 'FRIEND') ORDER BY p.createTime DESC")
  List<Post> findPublicAndFriendPosts(@Param("pageId") Long pageId);

  // Bài đăng PUBLIC + trạng thái DUYET
  @Query("SELECT p FROM Post p WHERE p.page.id = :pageId AND p.regime = 'PUBLIC' AND p.status = 'DUYET' ORDER BY p.createTime DESC")
  List<Post> findApprovedPublicPosts(@Param("pageId") Long pageId);

  // Hàm gọi để lấy danh sách hiển thị trên feed (chỉ truyền id tài khoản) tự set
  // up các đặc quyền hiển thị
  @Query("SELECT p FROM Post p " +
      "WHERE p.status = 'DUYET' " +
      "AND p.regime IN :regimes " +
      "AND p.page.id IN :pageIds " +
      "ORDER BY p.createTime DESC")
  List<Post> findFeedPosts(@Param("pageIds") List<Long> pageIds,
      @Param("regimes") List<String> regimes);

  List<Post> findByStatusAndPageType(String status, String pageType);

  List<Post> findByStatusAndPageOrderByCreateTimeDesc(String status, Page page);

  List<Post> findByPageIdIn(List<Long> pageIds);

  // Lấy tất cả bài public của các page không nằm trong danh sách pageId
  @Query("""
          SELECT p FROM Post p
          WHERE UPPER(p.regime) = 'PUBLIC'
            AND (:excludePageIds IS NULL OR p.page.id NOT IN :excludePageIds)
          ORDER BY p.createTime DESC
      """)
  List<Post> findPublicPostsExcludingPages(@Param("excludePageIds") List<Long> excludePageIds);

  @Query(value = """
          SELECT p
          FROM Post p
          WHERE p.status = :status
            AND p.page.type = :pageType
          ORDER BY p.createTime DESC
      """)
  List<Post> findPendingPostsByPage_NameAndStatus(
      @Param("status") String status,
      @Param("pageType") String pageType);

  @Query("""
          SELECT p
          FROM Post p
          WHERE p.status = :status
            AND p.page.type = :pageType
            AND (
                 LOWER(p.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(p.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(p.type) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(p.status) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
          ORDER BY p.createTime DESC
      """)
  List<Post> searchPendingForumPosts(
      @Param("status") String status,
      @Param("pageType") String pageType,
      @Param("keyword") String keyword);

  // hàm lấy tất cả các bài đăng đã yêu thích
  @Query("""
          SELECT i.post
          FROM Interaction i
          WHERE i.acount.id = :accountId
            AND i.type = 'SAVED'
            AND i.status = 'ACTIVE'
      """)
  List<Post> findSavedPostsByAccountId(@Param("accountId") Long accountId);

  // Hàm tìm kiếm bài đăng theo yêu thích
  @Query("""
          SELECT i.post
          FROM Interaction i
          WHERE i.acount.id = :accountId
            AND i.type = 'SAVED'
            AND i.status = 'ACTIVE'
            AND (
                  LOWER(i.post.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(i.post.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
      """)
  List<Post> searchSavedPostsByAccountId(
      @Param("accountId") Long accountId,
      @Param("keyword") String keyword);

       @Query("""
    SELECT i.post
    FROM Interaction i
    WHERE i.idPostNew = :idPost
      AND i.type = 'SHARED'
  """)
  Optional<Post> findSharedOriginalPost(@Param("idPost") Long idPost);

    @Query("SELECT COUNT(p) FROM Post p WHERE p.page.id = :pageId")
  long countPostByPageId(@Param("pageId") Long pageId);
}
