package com.datn.fsocial.model.response;

import java.util.Date;
import java.util.List;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Relationship;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class MyProfile {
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

    private Account acount;

    private List<Relationship> relationships;

    private List<Post> posts;
}
