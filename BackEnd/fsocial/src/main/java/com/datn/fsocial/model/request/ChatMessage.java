package com.datn.fsocial.model.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@AllArgsConstructor
@Builder
public class ChatMessage {
    Long id;
    String time;
    String message;
    Long iduser;
    Long idConver;
    String user;
    String photo;
}
