package com.datn.fsocial.model.response;

import java.util.List;

import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.entity.Student;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class ClassDTO {

    private long id;

    private String name;

    private String major;

    private String course;

    private Faculty faculty;

    private Lecturer lecturer;

    private List<Student> students;
}
