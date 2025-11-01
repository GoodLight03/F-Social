package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Reply;
import com.datn.fsocial.model.request.UpdateReplyRequest;
import com.datn.fsocial.model.response.ReplyDTO;

public interface ReplyService {
     Reply createReply(Reply create);
    
    Reply updateReply(Long id, UpdateReplyRequest update);

    void deleteReply(Long id);
    
    void deleteReplyByComment(Long idComment);
    
    Reply getReplyByid(Long id);

    List<ReplyDTO> getListReplyAndPostWithComment(Long idComment);
}
