package com.datn.fsocial.model.response;

import java.util.Date;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Relationship;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PageTypeDTO {
    private long id;
    private String name;
    private String description;
    private String avatar;
    private String coverPhoto;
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
    private Relationship relationship;
    private Account acount;
    private Account acountre;
    private Page pagere;
    private String role;
    private Integer member;
}
