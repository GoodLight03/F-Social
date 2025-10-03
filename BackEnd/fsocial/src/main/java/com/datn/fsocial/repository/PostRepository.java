package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Post;

public interface PostRepository extends JpaRepository<Post,Long>{
    
}
