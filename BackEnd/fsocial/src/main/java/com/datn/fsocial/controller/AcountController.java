package com.datn.fsocial.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.model.request.UpdateUserRequest;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.AcountService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/acount")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class AcountController {

    @Autowired
    private AcountService acountService;

    @PostMapping(value = "/add")
    public ResponseEntity<?> createAccount(@RequestParam("username") String username,
            @RequestParam("address") String address, @RequestParam("role") String role) {
        Account account = new Account();
        account.setUsername(username);
        account.setAddress(address);
        account.setRole(role);
        acountService.createuserV(account);

        return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
    }

    @GetMapping("/{key}")
    public ResponseEntity<List<Account>> getAccountByKey(@PathVariable String key) {
        List<Account> accounts = acountService.searchByKeyword(key);
        if (accounts.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(accounts);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<Account> updateAccount(@PathVariable Long id,
        @RequestBody UpdateUserRequest updatedAccount) {
                log.info("Hello"+updatedAccount.toString());
        Optional<Account> account = acountService.updateAccount(id, updatedAccount);
        return account.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }


    @GetMapping("/all")
    public ResponseEntity<List<Account>> getAll() {
        List<Account> accounts = acountService.getAll();
        if (accounts.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(accounts);
    }

    @GetMapping("/lock/{id}/{enabled}")
    public ResponseEntity<Account> lock(@PathVariable Long id, @PathVariable Boolean enabled) {
        UpdateUserRequest updateUserRequest = new UpdateUserRequest();
        updateUserRequest.setEnabled(enabled);
        Optional<Account> account = acountService.updateAccount(id, updateUserRequest);
        return account.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/username")
    public ResponseEntity<Account> getuser(@RequestParam("username") String username) {
        Account user = acountService.getUserByUsername(username).get();
        return ResponseEntity.ok(user);
    }

    @PostMapping("/updatejoin/{username}/{logg}")
    public ResponseEntity<?> join(@PathVariable String username,@PathVariable Boolean logg) {
        log.info("Hello"+username);
        acountService.updatejoin(username,logg);
        return ResponseEntity.ok().build();
    }
}
