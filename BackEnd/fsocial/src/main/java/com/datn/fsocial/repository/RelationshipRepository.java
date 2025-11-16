package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Relationship;

public interface RelationshipRepository extends JpaRepository<Relationship, Long> {
    Optional<Relationship> findByAcount_IdAndPage_Id(Long accountId, Long pageId);

    @Query("""
                SELECT r
                FROM Relationship r
                WHERE
                    (r.acount.id = :ac1 AND r.page.id = :pg2)
                    OR (r.acount.id = :ac2 AND r.page.id = :pg1)
            """)
    Optional<Relationship> findRelationBetween(
            @Param("ac1") Long ac1,
            @Param("pg1") Long pg1,
            @Param("ac2") Long ac2,
            @Param("pg2") Long pg2);

    @Query("SELECT r FROM Relationship r WHERE r.acount.id = :accountId AND r.page.id = :pageId")
    Optional<Relationship> findByAccountAndPage(@Param("accountId") Long accountId,
            @Param("pageId") Long pageId);

    // @Query(value = """
    // WITH RECURSIVE seq AS (
    // SELECT CURDATE() AS dt
    // UNION ALL
    // SELECT DATE_SUB(dt, INTERVAL 1 DAY)
    // FROM seq
    // WHERE DATE_SUB(dt, INTERVAL 1 DAY) >= DATE_SUB(CURDATE(), INTERVAL :days - 1
    // DAY)
    // )
    // SELECT
    // DATE_FORMAT(s.dt, '%Y-%m-%d') AS date,
    // COALESCE(t.cnt, 0) AS count
    // FROM seq s
    // LEFT JOIN (
    // SELECT DATE(create_update) AS d, COUNT(*) AS cnt
    // FROM relationship
    // WHERE page_id = :pageId
    // AND type = 'THAM_GIA_EVENT'
    // AND DATE(create_update) >= DATE_SUB(CURDATE(), INTERVAL :days - 1 DAY)
    // GROUP BY DATE(create_update)
    // ) t ON DATE(s.dt) = DATE(t.d)
    // ORDER BY s.dt;
    // """, nativeQuery = true)
    @Query(value = """
                WITH RECURSIVE seq AS (
                    SELECT DATE_SUB(CURDATE(), INTERVAL (:days - 1) DAY) AS dt
                    UNION ALL
                    SELECT DATE_ADD(dt, INTERVAL 1 DAY)
                    FROM seq
                    WHERE DATE_ADD(dt, INTERVAL 1 DAY) <= CURDATE()
                )
                SELECT
                    DATE_FORMAT(s.dt, '%Y-%m-%d') AS date,
                    IFNULL(t.cnt, 0) AS count
                FROM seq s
                LEFT JOIN (
                    SELECT DATE(r.create_update) AS d, COUNT(*) AS cnt
                    FROM relationship r
                    WHERE r.page_id = :pageId
                      AND LOWER(r.type) = 'tham_gia_event'
                    GROUP BY DATE(r.create_update)
                ) t ON t.d = s.dt
                ORDER BY s.dt ASC
            """, nativeQuery = true)
    List<Object[]> countMembersByDate(@Param("pageId") Long pageId, @Param("days") int days);

    @Query("SELECT r FROM Relationship r " +
            "WHERE r.page.id = :pageId " +
            "AND r.type = :type")
    List<Relationship> findByPageIdAndType(@Param("pageId") Long pageId, @Param("type") String type);

    //dev2
    @Query("SELECT r.page.id FROM Relationship r WHERE r.acount.id = :acountId " +
           "AND (r.type IN ('BAN_BE', 'THEO_DOI', 'THEO_DOI_PAGE', 'THANH_VIEN_GROUP', 'THAM_GIA_EVENT')) " +
           "AND (r.type <> 'BAN_BE' OR r.follow = true)")
    List<Long> findRelatedPageIds(@Param("acountId") Long acountId);

     @Query("SELECT r.type FROM Relationship r " +
           "WHERE r.acount.id = :acountId AND r.page.id = :pageId")
    Optional<String> findRelationType(
        @Param("acountId") Long acountId,
        @Param("pageId") Long pageId
    );

    //  @Query("SELECT DISTINCT r.page.id " +
    //        "FROM Relationship r " +
    //        "WHERE r.acount.id = :accountId " +
    //        "OR r.page.acount.id = :accountId")
    // List<Long> findMutualFriendPageIds(@Param("accountId") Long accountId);

   @Query("""
        SELECT r1
        FROM Relationship r1
        JOIN Relationship r2
            ON r1.acount.id = r2.page.acount.id
           AND r1.page.acount.id = r2.acount.id
        WHERE r1.acount.id = :accountId
          AND r1.type = 'BAN_BE'
          AND r2.type = 'BAN_BE'
    """)
    List<Relationship> findMutualFriends(@Param("accountId") Long accountId);

     @Query("SELECT DISTINCT r.page.id " +
           "FROM Relationship r " +
           "WHERE r.acount.id = :accountId " +
           "AND r.type IN ('THAM_GIA_EVENT', 'THEO_DOI_PAGE', 'THANH_VIEN_NHOM')")
    List<Long> findMutualFriendPageIdsV(@Param("accountId") Long accountId);
}
