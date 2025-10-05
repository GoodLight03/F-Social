package com.datn.fsocial.repository;

import java.util.List;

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
}
