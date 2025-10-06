package com.datn.fsocial.service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Relationship;

public interface RelationshipService {
    Relationship createrelation(Long idAc,Long idPag, String status);
    
    Relationship updaterelation(Long idAc,Long idPag, String status);
    
    Relationship deleterelation(Long idAc,Long idPag);

}
