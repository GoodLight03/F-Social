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
}
