package com.datn.fsocial.model.request;

import java.io.Serializable;
import java.util.Date;

import lombok.Data;

@Data
public class CreateMessageRequest implements Serializable{

    private String senderEmail;

    private Date time = new Date(System.currentTimeMillis());

    private String replymessage;

    private Long idchat;

    private Long idacount;
}
