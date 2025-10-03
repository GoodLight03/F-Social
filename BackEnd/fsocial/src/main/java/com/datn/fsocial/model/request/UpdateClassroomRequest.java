package com.datn.fsocial.model.request;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class UpdateClassroomRequest {
    private long id;

    private String name;

    private String major;

    private String course;

    private Long idFac;

    private Long idLec;
}
