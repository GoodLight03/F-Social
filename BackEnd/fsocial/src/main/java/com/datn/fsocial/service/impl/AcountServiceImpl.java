package com.datn.fsocial.service.impl;

import java.sql.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Acount;
import com.datn.fsocial.model.request.ChangePasswordRequest;
import com.datn.fsocial.model.request.CreateUserRequest;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.utils.ImageUpload;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class AcountServiceImpl implements AcountService {

    @Autowired
    private AcountRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private ImageUpload imageUpload;

    @Override
    public Optional<Acount> getUserByUsername(String username) {
        // TODO Auto-generated method stub
        Optional<Acount> user = userRepository.findByUsername(username);
        return user;
    }

    @Override
    public void changePassword(ChangePasswordRequest request) {

    }

    @Override
    public List<Acount> getAll() {
        return userRepository.findAll();
    }

    @Override
    public Acount getUsserId(Long id) {
        return userRepository.findById(id).get();
    }

    @Override
    public void createuser(Acount user) {
        user.setJoindate(new java.util.Date());
        user.setEnabled(true);
        user.setPassword(encoder.encode("123456"));
       userRepository.save(user);
    }
    
}
