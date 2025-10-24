package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;

import com.datn.fsocial.repository.PostRepository;

public class PostServiceImpl {

    @Autowired
    public PostRepository postRepository;

    public List<Map<String, Object>> getPostStats(Long pageId, int days) {
        List<Object[]> data = postRepository.countPostsByDate(pageId, days);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : data) {
            Map<String, Object> map = new HashMap<>();
            map.put("date", row[0].toString());
            map.put("count", ((Number) row[1]).intValue());
            result.add(map);
        }
        return result;
    }
}
