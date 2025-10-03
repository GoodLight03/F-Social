package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Comment;

public interface CommentRepository extends JpaRepository<Comment,Long>{
    
}
