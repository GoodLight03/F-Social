package com.datn.fsocial.entity;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;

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
@Table(name = "file")
public class Files {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "file_id")
    private long id;

    private String name;

    private String description;

    private Date createTime =new Date(System.currentTimeMillis());

    @Lob
    @Column(columnDefinition = "MEDIUMBLOB")
    private String file;

    @Lob
    @Column(columnDefinition = "MEDIUMBLOB")
    private String img;

    private String type;

    private Float price;

    private String note;

    private Integer quantity;

    private String status;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "acount_id", referencedColumnName = "acount_id")
    private Account acount;

    @JsonBackReference
    @OneToMany(mappedBy = "file", cascade = CascadeType.ALL)
    private List<Collection> collections;

    @JsonBackReference
    @OneToMany(mappedBy = "file", cascade = CascadeType.ALL)
    private List<Transaction> transactions;
}
