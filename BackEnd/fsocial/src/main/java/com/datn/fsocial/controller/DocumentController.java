package com.datn.fsocial.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.model.response.ScanResponse;
import com.datn.fsocial.utils.DocumentProcessorService;

@RestController
@RequestMapping("/api/document")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class DocumentController {
    
    @Autowired
    private DocumentProcessorService documentProcessorService;
    
    @PostMapping("/scan")
    public ResponseEntity<ScanResponse> scanDocument(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new ScanResponse(false, "Please select a file to upload", null, null, 0,null));
        }
        
        ScanResponse response = documentProcessorService.processFile(file);
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Document Scanner API is running");
    }
}
