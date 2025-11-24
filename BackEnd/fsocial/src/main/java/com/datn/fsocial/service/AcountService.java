package com.datn.fsocial.service;

import java.util.List;
import java.util.Optional;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.model.request.LoginRequest;
import com.datn.fsocial.model.request.UpdateUserRequest;


public interface AcountService {

    Optional<Account> getUserByUsername(String username);

    Optional<Account> updateAccount(Long id, UpdateUserRequest updatedAccount);

    List<Account> getAll();

    Account getUsserId(Long id);

    Account createuser(Account user);

    Account createuserV(Account user);

    List<Account> searchByKeyword(String key);

    Optional<Account> resetpass(String username);
    
    String generateFacultyCode(String facultyName);

    void updatejoin(String username, Boolean log);

    void checkLogin(LoginRequest loginRequest);
}
