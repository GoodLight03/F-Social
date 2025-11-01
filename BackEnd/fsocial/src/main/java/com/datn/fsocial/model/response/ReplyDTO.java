package com.datn.fsocial.model.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Reply;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class ReplyDTO {
        private Long id;
    private String content;
    private Date createTime;
    private Long idPost;
    private Long idPage;
    private Long idComment;
    private Long idAccount;
    private String accountName;
    private String accountImage;
}
