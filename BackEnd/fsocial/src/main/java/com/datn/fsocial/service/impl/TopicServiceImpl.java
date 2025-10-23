package com.datn.fsocial.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Topic;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdateTopicRequest;
import com.datn.fsocial.repository.TopicRepository;
import com.datn.fsocial.service.TopicService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class TopicServiceImpl implements TopicService {
    
    @Autowired
    private TopicRepository topicRepo;

    @Override
    public Topic createTopic(Topic createTopicReq) {
        
        if (createTopicReq.getName().trim() == null || createTopicReq.getDescription().trim().isEmpty()) {
            throw new BadRequestException("Tên chủ đề không được để trống");
        }
        if (!createTopicReq.getDescription().matches("^[a-zA-Z0-9\\p{L}\\s.,!?]+$") 
                || !createTopicReq.getName().matches("^[a-zA-Z0-9\\p{L}\\s.,!?]+$")) {
            throw new BadRequestException("Chứa ký tự không hợp lệ!");
        }
        boolean exiest = topicRepo.existsByNameIgnoreCase(createTopicReq.getName().trim());
        if(exiest){
            throw new BadRequestException("Chủ đề đã tồn tại");
        }
        log.info(createTopicReq.toString() + "Ok");
        return topicRepo.save(createTopicReq);
    }

    @Override
    public Topic updateTopics(Long id, UpdateTopicRequest createTopic) {
        Topic existingTopic = topicRepo.findById(id)
            .orElseThrow(() -> new BadRequestException("Không tìm thấy chủ đề với id: " + id));
        if (createTopic.getName() != null) {
            existingTopic.setName(createTopic.getName());
        }
        if (createTopic.getDescription() != null) {
            existingTopic.setDescription(createTopic.getDescription());
        }

        return topicRepo.save(existingTopic);
    }

    @Override
    public List<Topic> getAll() {
        return topicRepo.findAll();
    }

    @Override
    public List<Topic> search(String key) {
          if (key == null || key.trim().isEmpty()) {
            return topicRepo.findAll();
        }
        return topicRepo.searchByKeyword(key.trim());
    }

    @Override
    public void delete(Long id) {
        if (!topicRepo.existsById(id)) {
            throw new BadRequestException("Chủ đề có ID = " + id + " không tồn tại!");
        }
        topicRepo.deleteById(id);
    }

    @Override
    public List<Topic> getAllExceptPersonal() {
        return topicRepo.findByNameNotIgnoreCase("cá nhân");
    }

}