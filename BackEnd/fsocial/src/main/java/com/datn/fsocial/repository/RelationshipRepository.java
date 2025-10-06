package com.datn.fsocial.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Relationship;

public interface RelationshipRepository extends JpaRepository<Relationship, Long> {
    Optional<Relationship> findByAcount_IdAndPage_Id(Long accountId, Long pageId);

    @Query("""
                SELECT r
                FROM Relationship r
                WHERE
                    (r.acount.id = :ac1 AND r.page.id = :pg2)
                    OR (r.acount.id = :ac2 AND r.page.id = :pg1)
            """)
    Optional<Relationship> findRelationBetween(
            @Param("ac1") Long ac1,
            @Param("pg1") Long pg1,
            @Param("ac2") Long ac2,
            @Param("pg2") Long pg2);

    //@Query("SELECT r FROM Relationship r WHERE (r.acount.id = :idAc AND r.page.id= :idPg) OR (r.page.acount.id = :idAc AND r.acount.pages.id =:idPg AND r.acount.pages.type = 'PROFILE')")
    // @Query("SELECT r.page FROM Relationship r "
    //  + "WHERE (r.acount.id = :idAc AND r.page.id = :idPg) "
    //  + "   OR (r.page.acount.id = :idAc AND r.acount.id = :idPg AND r.page.type = 'PROFILE')")
    // Optional<Relationship> findByAcount_Id(@Param("idAc") Long idAc, @Param("idPg") Long idPg);
}
