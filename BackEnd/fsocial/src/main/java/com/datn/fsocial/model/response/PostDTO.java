package com.datn.fsocial.model.response;
import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.datn.fsocial.entity.Topic;
import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.entity.Reaction;
import com.datn.fsocial.entity.Comment;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
@Setter
@Getter
public class PostDTO {
	private long id;
    private String title;
    private String content;
	private Date createTime;
    private String regime;
    private String img;
	private String type;
    private String status;
    private Account account;
    private Topic Topic;
	private Page Page;
    private Page Pagein;
    private Page PageShared;
    private Post postShared;
    private List<Interaction> interactions;
    private List<CommentDTO> comments;
    private Reaction reaction;

    private Long love;
    private Long comment;
    private Long shared;
}