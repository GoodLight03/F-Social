package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Post;

public interface PostRepository extends JpaRepository<Post,Long>{
    @Query(value = """
        SELECT DATE(p.create_date) AS date, COUNT(*) AS count
        FROM post p
        WHERE p.page_id = :pageId
          AND p.create_date >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
        GROUP BY DATE(p.create_date)
        ORDER BY DATE(p.create_date)
        """, nativeQuery = true)
    List<Object[]> countPostsByDate(@Param("pageId") Long pageId, @Param("days") int days);
}
