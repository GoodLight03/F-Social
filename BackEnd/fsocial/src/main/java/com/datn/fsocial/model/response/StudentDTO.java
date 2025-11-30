package com.datn.fsocial.model.response;

import java.util.Date;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Classroom;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class StudentDTO {
    private String id;

    private String name;

    private Date birth;

    private String email;

    private String phoneNumber;

    private Account acount;

    private Classroom classroom;
}
