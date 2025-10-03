package com.datn.fsocial.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "faculty")
public class Faculty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "faculty_id")
    private long id;

    @Column(name = "name", unique = true)
    private String name;

    private String description;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "acount_id", referencedColumnName = "acount_id",nullable = true)
    private Account acount;

    //@JsonBackReference
    @JsonManagedReference
    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Lecturer> lecturers;

    //@JsonBackReference
    @JsonManagedReference
    @OneToMany(mappedBy = "faculty", cascade = CascadeType.ALL)
    private List<Classroom> classrooms;
}
