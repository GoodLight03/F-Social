package com.datn.fsocial.service;

import java.util.List;

import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Collection;

public interface CollectionService {
    Collection create(Long idAC, Long idFodel,Long idF,Integer quantity) ;

    void delete(Long idF);

    void update(Long idColec, Long idFodel, Long idF, String status,Integer quantity) ;

    void updateDone(Long idColec, String status) ;

    List<Collection> findAllByFolderId(Long folderId);

    void updateAfterPayment(Long idAC, String arrColect);

    List<Collection> findAllByFolderTransaction(Long accountId);

    List<Collection> findAllByFolderTransactionByOrder( Long idF);

    public boolean checkQuantity(String idColecStr);
}
