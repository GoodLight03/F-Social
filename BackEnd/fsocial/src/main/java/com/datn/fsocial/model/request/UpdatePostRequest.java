package com.datn.fsocial.model.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class UpdatePostRequest {
    private String title;
    private String content;
    private String img;
    private String type;
    private String regime;
    private Long pageId;
    private Long acountId;
    private Long topicId;
}