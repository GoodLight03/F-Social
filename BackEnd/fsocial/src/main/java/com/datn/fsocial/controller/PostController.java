package com.datn.fsocial.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/post")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class PostController {
    

    //  @GetMapping("/posts/{pageId}")
    // public ResponseEntity<?> getPostStats(@PathVariable Long pageId, @RequestParam int days) {
    //     return ResponseEntity.ok(pageStatisticService.getPostStats(pageId, days));
    // }
}
