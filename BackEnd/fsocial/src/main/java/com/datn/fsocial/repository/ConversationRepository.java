package com.datn.fsocial.repository;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
  // @Query("""
  //       SELECT c
  //       FROM Conversation c
  //       JOIN c.members mA
  //       JOIN c.members mB
  //       WHERE (mA.acount.id = :memberAId
  //         AND mB.acount.id = :memberBId)
  //         OR
  //         (mA.acount.id = :memberBId
  //         AND mB.acount.id = :memberAId)
  //         AND SIZE(c.members) = 2
  //     """)
  @Query("""
      SELECT c FROM Conversation c
      JOIN c.members m
      WHERE c.type = 'PRIVATE'
        AND SIZE(c.members) = 2
        AND m.acount.id IN (:memberAId, :memberBId)
      GROUP BY c
      HAVING COUNT(DISTINCT m.acount.id) = 2
      """)
  Optional<Conversation> findConversationBetweenTwoIds(
      @Param("memberAId") Long memberAId,
      @Param("memberBId") Long memberBId);

  @Query("SELECT c FROM Conversation c JOIN c.members m WHERE m.acount.id = :accountId")
  HashSet<Conversation> getConversationsByUser(@Param("accountId") Long accountId);

   @Query("SELECT c FROM Conversation c JOIN c.members m WHERE m.acount.id = :accountId AND c.type = 'PRIVATE'")
  HashSet<Conversation> getConversationsByUserPraivate(@Param("accountId") Long accountId);
  

  @Query("SELECT c FROM Conversation c WHERE c.name LIKE CONCAT(:prefix, '%')")
  Optional<Conversation> findByNameStartingWith(@Param("prefix") String prefix);

  @Query("SELECT c FROM Conversation c LEFT JOIN FETCH c.members WHERE c.id = :id")
  Optional<Conversation> findByIdFetchMembers(@Param("id") Long id);
}
