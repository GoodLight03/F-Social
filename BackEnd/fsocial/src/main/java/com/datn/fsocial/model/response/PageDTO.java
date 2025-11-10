package com.datn.fsocial.model.response;

import java.util.Date;

import com.datn.fsocial.entity.Account;
import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.Column;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class PageDTO {
    private long id;

    private String name;

    private String description;

    private String avatar;

    private String coverPhoto;

    private Date createDate;

    private String type;

    private String regime;

    private String status;

    private String phone;

    private String website;

    private String email;

    private String address;

    private Date startDate;

    private Date startTime;

    private Date endTime;

    private long idacount;

    private String role;

    private int mutualFriends;
}
