package com.datn.fsocial.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Topic;
import com.datn.fsocial.model.request.UpdateTopicRequest;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.TopicService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/topic")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class TopicController {
    @Autowired
    private TopicService topic;

    @PostMapping(value = "/create")
    public ResponseEntity<?> createTopic(@RequestParam("name") String name,
            @RequestParam("description") String description) {
        Topic newTopic = new Topic();
        newTopic.setName(name);
        newTopic.setDescription(description);
        Topic savedTopic = topic.createTopic(newTopic);
        return ResponseEntity.ok(savedTopic);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteTopic(@PathVariable("id") Long id) {
        try {
            topic.delete(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateTopic(
        @PathVariable("id") Long id,
        @RequestParam(value = "name", required = false) String name,
        @RequestParam(value = "description", required = false) String description) {

    // Gọi service xử lý
    UpdateTopicRequest request = new UpdateTopicRequest(name, description);
    topic.updateTopics(id, request);

    return ResponseEntity.ok(new MessageResponse("Topic updated successfully!"));
}



    @GetMapping("/all")
    public ResponseEntity<List<Topic>> getAll() {
        List<Topic> topicList = topic.getAll();
        if (topicList.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(topicList);
    }

    @GetMapping("/search/{keyword}")
    public ResponseEntity<List<Topic>> searchTopics(@PathVariable String keyword) {
        List<Topic> result = topic.search(keyword);
        return ResponseEntity.ok(result);
    }
    @GetMapping("/alltopic")
    public ResponseEntity<?> getAllExceptPersonal() {
        List<Topic> topics = topic.getAllExceptPersonal();
        return ResponseEntity.ok(topics);
    }
}
