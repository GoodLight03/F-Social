package com.datn.fsocial.repository;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Page;

public interface PageRepository extends JpaRepository<Page, Long> {
    @Query("SELECT p FROM Page p WHERE p.acount.id = :acountId AND p.type = :type")
    List<Page> getPagesByAccountAndType(@Param("acountId") Long acountId,
            @Param("type") String type);

    @Query("""
            SELECT p
            FROM Page p
            JOIN p.acount a
            LEFT JOIN Student s ON s.acount = a
            LEFT JOIN Lecturer l ON l.acount = a
            LEFT JOIN Classroom c ON c = s.classroom
            LEFT JOIN Faculty f ON f = c.faculty OR f = l.faculty
            WHERE p.type = 'PROFILE'
              AND (a.role = 'ROLE_STUDENT' OR a.role = 'ROLE_LECTURER')
              AND a.id <> :currentAccountId
                AND (
                  NOT EXISTS (
                      SELECT 1
                      FROM Relationship r
                      WHERE
                          (
                              (r.acount.id = :currentAccountId AND r.page.id = p.id)
                              OR
                              (
                              r.acount.id = a.id
                              AND r.page.id = (
                              SELECT p2.id
                              FROM Page p2
                              WHERE p2.acount.id = :currentAccountId
                              AND p2.type = 'PROFILE'
                                  )
                              )
                          )
                      )
              OR EXISTS (
                      SELECT 1
                      FROM Relationship r2
                      WHERE (
                          (r2.acount.id = :currentAccountId AND r2.page.id = p.id)
                      OR (
                          r2.acount.id = a.id
                          AND r2.page.id = (
                          SELECT p3.id
                          FROM Page p3
                          WHERE p3.acount.id = :currentAccountId
                          AND p3.type = 'PROFILE'
                              )
                          )
                      )
                      AND r2.type = 'THEO_DOI'
                  )
              )
            ORDER BY
                CASE
                    WHEN a.role = 'ROLE_STUDENT' AND s.classroom.id = (
                        SELECT s2.classroom.id FROM Student s2 WHERE s2.acount.id = :currentAccountId
                    ) THEN 1
                    WHEN a.role = 'ROLE_STUDENT' AND f.id = (
                        SELECT f2.id FROM Faculty f2
                        JOIN Student s3 ON s3.classroom.faculty = f2
                        WHERE s3.acount.id = :currentAccountId
                    ) THEN 2
                    WHEN a.role = 'ROLE_LECTURER' AND f.id = (
                        SELECT f3.id FROM Faculty f3
                        JOIN Student s4 ON s4.classroom.faculty = f3
                        WHERE s4.acount.id = :currentAccountId
                    ) THEN 3
                    ELSE 4
                END,
                s.classroom.name ASC,
                a.username ASC
            """)
    List<Page> findPersonalPagesOrdered(@Param("currentAccountId") Long currentAccountId);

    @Query("""
                SELECT p
                FROM Page p
                JOIN p.acount a
                LEFT JOIN Student s ON s.acount = a
                LEFT JOIN Lecturer l ON l.acount = a
                LEFT JOIN Classroom c ON c = s.classroom
                LEFT JOIN Faculty f ON f = c.faculty OR f = l.faculty
                WHERE p.type = 'PROFILE'
                  AND (a.role = 'ROLE_STUDENT' OR a.role = 'ROLE_LECTURER')
                  AND a.id <> :currentAccountId
                 AND NOT EXISTS (
                SELECT 1
                FROM Relationship r
                WHERE
                    (
                        (r.acount.id = :currentAccountId AND r.page.id = p.id)
                        OR
                        (
                            r.acount.id = a.id
                            AND r.page.id = (
                                SELECT p2.id
                                FROM Page p2
                                WHERE p2.acount.id = :currentAccountId
                                AND p2.type = 'PROFILE'
                            )
                        )
                    )
            )
                  AND (
                        :keyword IS NULL
            OR LOWER(a.username) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(p.phone) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(p.website) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(p.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(p.address) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(f.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(COALESCE(s.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(COALESCE(l.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    )
                ORDER BY
                    CASE
                        WHEN a.role = 'ROLE_STUDENT' AND s.classroom.id = (
                            SELECT s2.classroom.id FROM Student s2 WHERE s2.acount.id = :currentAccountId
                        ) THEN 1
                        WHEN a.role = 'ROLE_STUDENT' AND f.id = (
                            SELECT f2.id FROM Faculty f2
                            JOIN Student s3 ON s3.classroom.faculty = f2
                            WHERE s3.acount.id = :currentAccountId
                        ) THEN 2
                        WHEN a.role = 'ROLE_LECTURER' AND f.id = (
                            SELECT f3.id FROM Faculty f3
                            JOIN Student s4 ON s4.classroom.faculty = f3
                            WHERE s4.acount.id = :currentAccountId
                        ) THEN 3
                        ELSE 4
                    END,
                    CASE WHEN a.role = 'ROLE_STUDENT' THEN 0 ELSE 1 END,
                    COALESCE(s.classroom.name, '') ASC,
                    a.username ASC
                """)
    List<Page> findFriendsOrRelatedProfiles(
            @Param("currentAccountId") Long currentAccountId,
            @Param("keyword") String keyword);

    @Query("SELECT r.page FROM Relationship r WHERE r.acount.id = :idAc AND r.type = :type")
    List<Page> findPagesByAccountAndType(@Param("idAc") Long idAc, @Param("type") String type);

    @Query("""
            SELECT DISTINCT p
            FROM Relationship r
            JOIN r.acount a
            JOIN Page p ON p.acount.id = a.id
            WHERE r.type = :type
              AND p.type = 'PROFILE'
              AND r.page.id = (
                  SELECT pg.id FROM Page pg
                  WHERE pg.acount.id = :myAccountId
                  AND pg.type = 'PROFILE'
              )
              AND NOT EXISTS (
                  SELECT 1 FROM Relationship r2
                  WHERE (
                      (r2.acount.id = r.page.acount.id AND r2.page.id = p.id)
                      OR
                      (r2.acount.id = a.id AND r2.page.id IN (
                          SELECT p2.id FROM Page p2
                          WHERE p2.acount.id = :myAccountId
                          AND p2.type = 'PROFILE'
                      ))
                  )
                  AND r2.id <> r.id
              )
            """)
    List<Page> findPagesSentFriendRequestToMe(
            @Param("myAccountId") Long myAccountId,
            @Param("type") String type);

    @Query("SELECT r FROM Page r WHERE r.acount.id = :idAc AND r.type='PROFILE'")
    Optional<Page> findByAcount_Id(@Param("idAc") Long idAc);

    @Query("SELECT r.acount.id FROM Page r WHERE r.id = :idPg AND r.type= :type")
    Long findByIdAcount(@Param("idPg") Long idPg, @Param("type") String type);

    @Query("""
            SELECT DISTINCT p
            FROM Page p
            WHERE p.type = 'PROFILE'
              AND EXISTS (
                  SELECT 1
                  FROM Relationship r
                  WHERE r.type = :type
                    AND (
                        (r.acount.id = :idAc AND r.page.id = p.id)
                        OR
                        (r.page.acount.id = :idAc AND r.acount.id = p.acount.id)
                    )
              )
            """)
    List<Page> getPagesByAccountAndTypeVerPeople(@Param("idAc") Long idAc, @Param("type") String type);

    @Query("""
                SELECT DISTINCT p
                FROM Relationship r
                JOIN r.page p
                WHERE r.acount.id = :acountId
                  AND r.type = :type
            """)
    List<Page> getPagesByAccountAndTypeAndRelation(
            @Param("acountId") Long acountId,
            @Param("type") String type);

    @Query("SELECT p FROM Page p WHERE p.acount.id = :accountId AND p.type = :type ORDER BY p.createDate DESC")
    List<Page> findByAccountIdAndType(@Param("accountId") Long accountId,
            @Param("type") String type);

    @Query("SELECT p FROM Page p " +
            "WHERE p.acount.id <> :accountId " +
            "AND p.status = 'ACTIVE' " +
            "AND ( " +
            "     (p.regime = 'PUBLIC' AND p.type = :type) " +
            "  OR (:type = 'GROUP' AND p.regime = 'PRIVATE' AND p.type = 'GROUP')" +
            "   ) ORDER BY p.createDate DESC")
    List<Page> findPublicActivePagesByTypeAndNotAccount(@Param("accountId") Long accountId,
            @Param("type") String type);

    @Query("SELECT p FROM Page p " +
            "WHERE p.acount.id <> :accountId " +
            "AND p.status = 'ACTIVE' " +
            "AND ( " +
            "     (p.regime = 'PUBLIC' AND p.type = :type) " +
            "  OR (:type = 'GROUP' AND p.regime = 'PRIVATE' AND p.type = 'GROUP')" +
            "    ) " +
            "AND ( " +
            "     LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "  OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "  OR LOWER(p.phone) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "  OR LOWER(p.website) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "  OR LOWER(p.email) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "  OR LOWER(p.address) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "    )")
    List<Page> searchpageforme(@Param("accountId") Long accountId,
            @Param("type") String type, @Param("keyword") String keyword);

    @Query("SELECT p FROM Page p WHERE p.type = 'PROFILE' AND p.acount.id IN (" +
            "SELECT r.acount.id FROM Relationship r WHERE r.page.id = :pageId AND r.type = :type)")
    List<Page> findProfilePagesByPageIdAndType(@Param("pageId") Long pageId, @Param("type") String type);

    @Query("SELECT p FROM Page p " +
            "WHERE p.type = 'PROFILE' " +
            "AND p.acount.id IN (" +
            "   SELECT r.acount.id FROM Relationship r WHERE r.page.id = :pageId AND r.type = :type" +
            ") " +
            "AND (:keyword IS NULL OR :keyword = '' OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Page> findProfilePagesByPageIdAndTypeAndName(
            @Param("pageId") Long pageId,
            @Param("type") String type,
            @Param("keyword") String keyword);

    @Query("SELECT p FROM Page p " +
            "WHERE p.type = 'PROFILE' " +
            "AND p.acount.id = :idAC")
    Page findMyProfile(
            @Param("idAC") Long idAC);

    @Query("SELECT p FROM Page p WHERE p.type = 'EVENT' AND p.startTime BETWEEN :start AND :end")
    List<Page> findUpcomingEvents(@Param("start") Date start, @Param("end") Date end);

    @Query("SELECT p FROM Page p WHERE p.type = 'EVENT' AND p.startDate = CURRENT_DATE")
    List<Page> findTodayEvents();

    @Query("""
            SELECT COUNT(DISTINCT p.id)
            FROM Page p
            WHERE p.type = 'PROFILE'
              AND p.id IN (
                  SELECT r1.page.id
                  FROM Relationship r1
                  WHERE r1.type = :type
                    AND (r1.acount.id = :id1 OR r1.page.acount.id = :id1)
              )
              AND p.id IN (
                  SELECT r2.page.id
                  FROM Relationship r2
                  WHERE r2.type = :type
                    AND (r2.acount.id = :id2 OR r2.page.acount.id = :id2)
              )
            """)
    int countMutualFriends(@Param("id1") Long id1,
            @Param("id2") Long id2,
            @Param("type") String type);
}
