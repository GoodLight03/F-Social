package com.datn.fsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;


import com.datn.fsocial.entity.Reply;

public interface ReplyRepository extends JpaRepository<Reply,Long>{
    
}
