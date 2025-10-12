package com.datn.fsocial.model.response;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScanResponse {
    private boolean success;
    private String message;
    private String extractedText;
    private String fileType;
    private int pageCount;
     private List<String> violations;
}
