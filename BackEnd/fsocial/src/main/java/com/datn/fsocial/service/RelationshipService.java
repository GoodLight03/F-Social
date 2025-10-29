package com.datn.fsocial.service;

import java.util.List;
import java.util.Map;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Relationship;

public interface RelationshipService {
    Relationship createrelation(Long idAc,Long idPag, String status);
    
    Relationship updaterelation(Long idAc,Long idPag, String status);
    
    Relationship deleterelation(Long idAc,Long idPag);

    Relationship createrelationV(Long idAc,Long idPag, String status);
    
    Relationship updaterelationV(Long id, String status);
    
    void deleterelationV(Long id);

    Relationship getrelation(Long idAc,Long idPag);

    Relationship getrelationV(Long idAc,Long idPag);

    Relationship follow(Long relation, Long idAc, Long idPag, Boolean follow);

    List<Map<String, Object>> getMemberStats(Long pageId, int days);
}
