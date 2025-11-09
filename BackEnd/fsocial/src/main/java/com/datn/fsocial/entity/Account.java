package com.datn.fsocial.entity;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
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
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@Entity
@Table(name = "acount")
public class Account {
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

    private String bankNumber;

    private String bankName;

    private String address;

    @JsonBackReference("faculty-acount")
    @OneToOne(mappedBy = "acount", cascade = CascadeType.ALL)
    private Faculty faculty;

    @JsonBackReference("lecturer-acount")
    @OneToOne(mappedBy = "acount", cascade = CascadeType.ALL)
    private Lecturer lecturer;

    @ToString.Exclude
    @JsonBackReference("student-acount")
    @OneToOne(mappedBy = "acount", cascade = CascadeType.ALL)
    private Student student;

    @ToString.Exclude
    @JsonBackReference("relationship-acount")
    //@JsonManagedReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Relationship> relationships;

    @ToString.Exclude
    //@JsonBackReference("page-acount")
    @JsonManagedReference
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Page> pages;

    @ToString.Exclude
    @JsonBackReference("notification-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Notification> notifications;

    @ToString.Exclude
    @JsonBackReference("post-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Post> posts;

    @ToString.Exclude
    @JsonBackReference("interaction-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Interaction> interactions;

    @ToString.Exclude
    @JsonBackReference("reaction-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Reaction> reactions;

    @ToString.Exclude
    @JsonBackReference("comment-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Comment> comments;

    @ToString.Exclude
    @JsonBackReference("reply-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Reply> replies;

    @ToString.Exclude
    @JsonBackReference("member-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Member> members;

    @ToString.Exclude
    @JsonBackReference("message-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Message> messages;

    @ToString.Exclude
    @JsonBackReference("folder-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Folder> folders;

    @ToString.Exclude
    @JsonBackReference("files-acount")
    @OneToMany(mappedBy = "acount", cascade = CascadeType.ALL)
    private List<Files> files;

}
