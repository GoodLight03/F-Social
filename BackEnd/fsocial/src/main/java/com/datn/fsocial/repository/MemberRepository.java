package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Member;

import jakarta.transaction.Transactional;

public interface MemberRepository extends JpaRepository<Member, Long> {
  @Query("SELECT m FROM Member m " +
      "WHERE m.conversation.id IN (" +
      "SELECT DISTINCT m2.conversation.id FROM Member m2 WHERE m2.acount.id = :accountId) " +
      "AND m.status = 'CREATE' " +
      "AND m.acount.id <> :accountId")
  List<Member> findMembersInSameConversations(@Param("accountId") Long accountId);

  @Modifying
  @Transactional
  @Query("""
          UPDATE Member m
          SET m.status = :status
          WHERE m.conversation.id = :conversationId
            AND m.acount.id IN (:acc1, :acc2)
      """)
  void removeBothMembers(@Param("conversationId") Long conversationId,
      @Param("acc1") Long acc1,
      @Param("acc2") Long acc2,
      @Param("status") String status);

  @Query("""
          SELECT DISTINCT m1.conversation.id
          FROM Member m1
          JOIN Member m2
            ON m1.conversation.id = m2.conversation.id
          WHERE m1.acount.id = :acc1
            AND m2.acount.id = :acc2
      """)
  List<Long> findConversationIdsByAccounts(@Param("acc1") Long acc1, @Param("acc2") Long acc2);
}
