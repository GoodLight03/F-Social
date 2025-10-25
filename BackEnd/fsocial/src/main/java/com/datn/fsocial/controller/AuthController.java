package com.datn.fsocial.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.model.exception.BadRequestException;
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

        @PostMapping("/check/{us}/{pw}")
        public ResponseEntity<?> checkLogin(@PathVariable String us, @PathVariable String pw) {
                LoginRequest loginRequest = new LoginRequest(us, pw);  

                userService.checkLogin(loginRequest);
                return ResponseEntity.ok().build();

        }

}
