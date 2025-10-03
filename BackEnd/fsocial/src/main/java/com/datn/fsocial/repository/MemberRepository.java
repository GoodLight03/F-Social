package com.datn.fsocial.repository;


import org.springframework.data.jpa.repository.JpaRepository;

import com.datn.fsocial.entity.Member;

public interface MemberRepository extends JpaRepository<Member,Long>{
    
}
