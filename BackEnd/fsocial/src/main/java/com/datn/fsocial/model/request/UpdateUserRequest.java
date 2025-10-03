package com.datn.fsocial.model.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class UpdateUserRequest {

    private String password;

    private String passwordnew;

    private String passwordrepeat;

    private boolean enabled;

    private String role;

    private String bankNumber;

    private String bankName;

    private String address;
}
