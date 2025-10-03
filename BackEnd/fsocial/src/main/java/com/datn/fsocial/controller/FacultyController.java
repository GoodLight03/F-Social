package com.datn.fsocial.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Faculty;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.FacultyService;

import io.swagger.v3.oas.annotations.parameters.RequestBody;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;


@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class FacultyController {

    @Autowired
    private FacultyService facultyService;

    @PostMapping(value="/create")  
    public ResponseEntity<?> create(@RequestParam("name") String name,
            @RequestParam("description") String description) {
            log.info("Namemmm:"+name);
        Faculty factory=new Faculty();
        factory.setName(name);
        factory.setDescription(description);
        //facultyService.createFaculty(factory);
        try {
            facultyService.createFaculty(factory);
            return ResponseEntity.ok(new MessageResponse("Faculty registered successfully!"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Đăng ký Khoa thất bại: " + e.getMessage()));
        }
        //return ResponseEntity.ok(new MessageResponse("Faculty registered successfully!"));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Faculty factory) {
        facultyService.updateFaculty(id, factory);
        return ResponseEntity.ok(new MessageResponse("Faculty update successfully!"));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable("id") Long id) {
        log.info("Hello"+id);
        facultyService.delete(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/all")
    public ResponseEntity<List<Faculty>> getAll() {
        List<Faculty> all = facultyService.getAll();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Faculty> getById(@PathVariable("id") Long id) {
        Faculty faculty = facultyService.getFaculty(id);
        return ResponseEntity.ok(faculty);
    }

    @GetMapping("/search/{key}")
    public ResponseEntity<List<Faculty>> search(@PathVariable("key") String key) {
        List<Faculty> all = facultyService.search(key);
        return ResponseEntity.ok(all);
    }
}
