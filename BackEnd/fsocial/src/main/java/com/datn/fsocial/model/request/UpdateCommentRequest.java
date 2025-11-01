package com.datn.fsocial.model.request;

import java.util.Date;



import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateCommentRequest {
    private String content;

    private Date createTime;

    private Long idPost;

    private Long idAccout;
    
}
