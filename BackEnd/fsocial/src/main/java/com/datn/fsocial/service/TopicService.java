package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Topic;
import com.datn.fsocial.model.request.UpdateTopicRequest;

public interface TopicService {
     Topic createTopic(Topic createTopicReq);

    Topic updateTopics(Long id, UpdateTopicRequest createTopic);

    List<Topic> search(String key);

    void delete(Long id);

    public List<Topic> getAllExceptPersonal();

    Topic getTopicById(Long id);
    
    Topic getTopicByName(String name);
}
