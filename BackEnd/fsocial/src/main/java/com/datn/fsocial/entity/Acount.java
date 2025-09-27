package com.datn.fsocial.entity;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
@Table(name = "acount")
public class Acount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "acount_id")
    private long id;

    @Column(name = "username", unique = true)
    private String username;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    private boolean enabled;

    private Date joindate;

    private String role;

    @JsonBackReference
    @OneToOne(mappedBy = "acount", cascade = CascadeType.ALL)
    private Faculty faculty;

    @JsonBackReference
    @OneToOne(mappedBy = "acount", cascade = CascadeType.ALL)
    private Lecturer lecturer;

    @JsonBackReference
    @OneToOne(mappedBy = "acount", cascade = CascadeType.ALL)
    private Student student;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Relationship> relationships;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Page> pages;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Notification> notifications;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Post> posts;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Interaction> interactions;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Reaction> reactions;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Comment> comments;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Reply> replies;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Member> members;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Message> messages;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Folder> folders;

    @JsonBackReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Files> files;


}
