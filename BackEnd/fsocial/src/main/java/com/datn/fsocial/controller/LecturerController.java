package com.datn.fsocial.controller;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Lecturer;
import com.datn.fsocial.model.request.UpdateLecturerRequest;
import com.datn.fsocial.model.response.LecturerDTO;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.LecturerService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/lecturer")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class LecturerController {
    @Autowired
    private LecturerService lecturerService;

    @PostMapping(value = "/create")
    public ResponseEntity<?> create(@RequestParam("idfac") Long idfac,
            @RequestParam("name") String name,
            @RequestParam("birth") @DateTimeFormat(pattern = "yyyy-MM-dd") Date birth,
            @RequestParam("position") String position,
            @RequestParam("degree") String degree,
            @RequestParam("email") String email,
            @RequestParam("phoneNumber") String phoneNumber) {
        Lecturer lecturer = new Lecturer();
        lecturer.setName(name);
        lecturer.setBirth(birth);
        lecturer.setPosition(position);
        lecturer.setDegree(degree);
        lecturer.setEmail(email);
        lecturer.setPhoneNumber(phoneNumber);

        //lecturerService.createLecturer(idfac, lecturer);
        try {
            lecturerService.createLecturer(idfac, lecturer);
            return ResponseEntity.ok(new MessageResponse("Lecturer registered successfully!"));

        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new MessageResponse("Lecturer registered successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Đăng ký giảng viên thất bại: " + e.getMessage()));
        }
        // return ResponseEntity.ok(new MessageResponse("Lecturer registered
        // successfully!"));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @ModelAttribute UpdateLecturerRequest lecturer) {
        log.info("Thongtin:" + id + lecturer.toString());
        lecturerService.updateLecturer(id, lecturer);
        return ResponseEntity.ok(new MessageResponse("Lecturer update successfully!"));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable("id") Long id) {
        log.info("Hello" + id);
        lecturerService.delete(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/allv")
    public ResponseEntity<List<Lecturer>> getAll() {
        List<Lecturer> all = lecturerService.getAll();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/all")
    public ResponseEntity<List<LecturerDTO>> getAllv() {
        List<LecturerDTO> all = lecturerService.getAllV();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/allbyFac/{id}")
    public ResponseEntity<List<Lecturer>> getAllByFac(@PathVariable("id") Long id) {
        List<Lecturer> all = lecturerService.getAllByFac(id);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Lecturer> getById(@PathVariable("id") Long id) {
        Lecturer Lecturer = lecturerService.getLecturer(id);
        return ResponseEntity.ok(Lecturer);
    }

    @GetMapping("/search/{key}")
    public ResponseEntity<List<Lecturer>> search(@PathVariable("key") String key) {
        log.info("key:" + key);
        List<Lecturer> all = lecturerService.search(key);
        return ResponseEntity.ok(all);
    }
}
