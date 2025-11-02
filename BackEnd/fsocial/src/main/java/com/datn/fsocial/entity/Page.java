package com.datn.fsocial.entity;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "page")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Page {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "page_id")
    private long id;

    private String name;

    private String description;

    @Lob
    @Column(columnDefinition = "MEDIUMBLOB")
    private String avatar;

    @Lob
    @Column(columnDefinition = "MEDIUMBLOB")
    private String coverPhoto;

    private Date createDate =new Date(System.currentTimeMillis());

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

    @JsonBackReference
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "acount_id", referencedColumnName = "acount_id")
    private Account acount;

    // @JsonBackReference
    @JsonManagedReference
    @OneToMany(mappedBy = "page", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Relationship> relationships;

    // @JsonBackReference
    @JsonManagedReference
    @OneToMany(mappedBy = "page", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Post> posts;
}
