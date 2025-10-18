package com.datn.fsocial.model.request;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CollectionDTO {
    private Long id;
    private String status;
    private Integer quantity;
    private Long folderId; 
}
