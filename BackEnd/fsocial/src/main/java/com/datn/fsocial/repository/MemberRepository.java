package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Member;

public interface MemberRepository extends JpaRepository<Member, Long> {
     @Query("SELECT m FROM Member m " +
       "WHERE m.conversation.id IN (" +
       "SELECT DISTINCT m2.conversation.id FROM Member m2 WHERE m2.acount.id = :accountId) " +
       "AND m.status = 'CREATE' " +
       "AND m.acount.id <> :accountId")
    List<Member> findMembersInSameConversations(@Param("accountId") Long accountId);

}
