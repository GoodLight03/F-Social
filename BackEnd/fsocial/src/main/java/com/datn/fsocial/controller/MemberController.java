package com.datn.fsocial.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.MemberService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/member")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class MemberController {
    @Autowired
    private MemberService memberService;

    @PostMapping(value = "/add")
    public ResponseEntity<?> createAccount(@RequestParam("u1") Long u1,
            @RequestParam("u2") Long u2) {
        memberService.addmember(u1,u2);
        return ResponseEntity.ok(new MessageResponse("Chat registered successfully!"));
    }

    @PostMapping(value = "/addg")
    public ResponseEntity<?> createAccountg(@RequestParam("gr") Long gr,
            @RequestParam("ac") Long ac) {
        memberService.addMemberToGroup(gr,ac);
        return ResponseEntity.ok(new MessageResponse("Chat registered successfully!"));
    }

    @GetMapping(value = "/getmychat/{u1}")
    public ResponseEntity<?> getMyChat(@PathVariable("u1") Long u1) {
        //memberService.getMembersWithShareConversations(u1);
        return ResponseEntity.ok(memberService.getMembersWithShareConversations(u1));
    }

    @GetMapping(value = "/search/{u1}/{name}")
    public ResponseEntity<?> getMyChat(@PathVariable("u1") Long u1,@PathVariable("name") String name) {
        //memberService.getMembersWithShareConversations(u1);
        return ResponseEntity.ok(memberService.search(u1,name));
    }

    @PutMapping(value = "/removechat/{u1}")
    public ResponseEntity<?> removechat(@PathVariable("u1") Long u1) {

        return ResponseEntity.ok(memberService.removechat(u1));
    }
}
