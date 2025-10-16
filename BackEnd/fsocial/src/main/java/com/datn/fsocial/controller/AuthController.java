package com.datn.fsocial.controller;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.model.request.LoginRequest;
import com.datn.fsocial.service.AcountService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class AuthController {

        @Autowired
        private AcountService userService;

        @GetMapping("/login")
        public Account getUserDetailsAfterLogin(Authentication authentication) {
                // log.info(authentication.getName());
                Optional<Account> customers = userService.getUserByUsername(authentication.getName());
                if (customers.isPresent()) {
                        return customers.get();
                } else {
                        return null;
                }

        }

        @PostMapping("/reset/{username}")
        public ResponseEntity<Account> ResetPass(@PathVariable String username) {
                Optional<Account> account = userService.resetpass(username);
                return account.map(ResponseEntity::ok)
                                .orElseGet(() -> ResponseEntity.notFound().build());

        }

        // @PostMapping("/check")
        // public ResponseEntity<?> checkLogin(@RequestBody LoginRequest login) {
        // Optional<Account> user =
        // accountRepository.findByUsername(login.getUsername());

        // if (user.isEmpty()) {
        // return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
        // .body(Map.of("valid", false, "error", "Tài khoản không tồn tại!"));
        // }

        // if (!passwordEncoder.matches(login.getPassword(), user.get().getPassword()))
        // {
        // return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
        // .body(Map.of("valid", false, "error", "Sai mật khẩu!"));
        // }

        // if (!user.get().isEnabled()) {
        // return ResponseEntity.status(HttpStatus.FORBIDDEN)
        // .body(Map.of("valid", false, "error", "Tài khoản bị khóa!"));
        // }

        // return ResponseEntity.ok(Map.of("valid", true));
        // }

       

}
