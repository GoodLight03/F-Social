package com.datn.fsocial.service;

import java.util.List;
import java.util.Optional;

import com.datn.fsocial.entity.Acount;
import com.datn.fsocial.model.request.ChangePasswordRequest;
import com.datn.fsocial.model.request.CreateUserRequest;



public interface AcountService {

    Optional<Acount> getUserByUsername(String username);

    void changePassword(ChangePasswordRequest request);

    List<Acount> getAll();

    Acount getUsserId(Long id);

    void createuser(Acount user);
    
}
