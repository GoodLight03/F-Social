package com.datn.fsocial.model.request;

import java.util.Date;

import org.springframework.web.multipart.MultipartFile;

import jakarta.persistence.Column;
import jakarta.persistence.Lob;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateFileRequest {
    private long id;

    private String name;

    private String description;

    private Date createTime;

    private MultipartFile file;

    private MultipartFile img;

    private String type;

    private Float price;

    private String note;

    private Integer quantity;

    private String status;

    private long idAc;
}
