package com.datn.fsocial.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Collection;

public interface CollectionRepository extends JpaRepository<Collection, Long> {
        @Query(value = """
                            SELECT c
                            FROM Collection c
                            JOIN folder f ON c.folder.id = f.id
                            WHERE c.folder.id = :folderId
                              AND c.file.id = :fileId
                              AND f.acount.id = :accountId
                        """)
        Optional<Collection> findByFolderAndFileAndAccount(
                        @Param("folderId") Long folderId,
                        @Param("fileId") Long fileId,
                        @Param("accountId") Long accountId);

        @Query("""
                            SELECT COUNT(c) > 0
                            FROM Collection c
                            WHERE c.file.id = :fileId
                              AND c.folder.acount.id = :accountId
                        """)
        boolean existsByAccountAndFile(@Param("accountId") Long accountId,
                        @Param("fileId") Long fileId);

        @Query("""
                            SELECT c
                            FROM Collection c
                            WHERE c.folder.id = :folderId
                        """)
        List<Collection> findAllByFolderId(@Param("folderId") Long folderId);

        @Query("""
                            SELECT c
                            FROM Collection c
                            WHERE c.folder.acount.id = :accountId
                            AND c.folder.name='Transaction'
                        """)
        List<Collection> findAllByFolderTransaction(@Param("accountId") Long accountId);

        @Query("""
                            SELECT c
                            FROM Collection c
                            WHERE c.file.id = :idF
                            AND c.folder.name='Transaction'
                        """)
        List<Collection> findAllByFolderTransactionByOrder(@Param("idF") Long idF);
}
