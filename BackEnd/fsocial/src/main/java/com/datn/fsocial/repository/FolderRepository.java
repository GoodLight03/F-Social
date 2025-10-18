package com.datn.fsocial.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Folder;

public interface FolderRepository extends JpaRepository<Folder, Long> {
        boolean existsByNameAndAcount_Id(String name, Long acountId);

        @Query("""
                            SELECT f
                            FROM Folder f
                            WHERE f.acount.id = :acountId
                        """)
        List<Folder> findByAcountId(@Param("acountId") Long acountId);

        @Query("""
                            SELECT f
                            FROM Folder f
                            WHERE f.acount.id = :accountId
                              AND f.name NOT IN ('Main', 'Transaction')
                        """)
        List<Folder> findAllByAccountIdExcludeMainAndTransiton(@Param("accountId") Long accountId);

        @Query("""
                        SELECT f
                        FROM Folder f
                        WHERE f.acount.id = :accountId
                          AND f.name NOT IN ('Main', 'Transaction')
                          AND f.id <> :excludeId
                        """)
        List<Folder> findAllByAccountIdExcludeMainAndTransactionAndId(
                        @Param("accountId") Long accountId,
                        @Param("excludeId") Long excludeId);

        @Query("""
                            SELECT f
                            FROM Folder f
                            WHERE f.acount.id = :acountId
                            AND f.name='Transaction'
                        """)
        Folder findByAcountIdTransaction(@Param("acountId") Long acountId);
}
