package com.datn.fsocial.model.request;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class UpdateStudentRequest {
    private String id;

    private String name;

    private String birth;

    private String email;

    private String phoneNumber;

    private Long idcl;
}
