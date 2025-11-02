package com.datn.fsocial.model.request;

import java.util.Date;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Account;
import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.Column;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdatePageRequest {
    private long id;

    private String name;

    private String description;

    private MultipartFile avatar;

    private MultipartFile coverPhoto;

    private Date createDate =new Date(System.currentTimeMillis());

    private String type;

    private String regime;

    private String status;

    private String phone;

    private String website;

    private String email;

    private String address;

    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private Date startDate;

    @DateTimeFormat(pattern = "HH:mm:ss")
    private Date startTime;

    @DateTimeFormat(pattern = "HH:mm:ss")
    private Date endTime;

    private long idacount;
}
