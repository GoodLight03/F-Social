package com.datn.fsocial.model.response;

import java.util.Date;
import java.util.List;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Classroom;
import com.datn.fsocial.entity.Faculty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data

public class LecturerDTO {
    private long id;

    private String name;

    private Date birth;

    private String position;

    private String degree;

    private String email;

    private String phoneNumber;

    private Account acount;

    private Faculty faculty;

    private List<Classroom> classrooms;
}
