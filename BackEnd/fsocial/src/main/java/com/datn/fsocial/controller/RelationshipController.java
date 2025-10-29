package com.datn.fsocial.controller;

import org.springframework.beans.factory.annotation.Autowired;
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

import com.datn.fsocial.entity.Relationship;
import com.datn.fsocial.service.RelationshipService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/relationship")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class RelationshipController {

    @Autowired
    private RelationshipService relationshipService;

    @PostMapping("/create")
    public ResponseEntity<Relationship> createRelation(
            @RequestParam Long idAc,
            @RequestParam Long idPag,
            @RequestParam String status) {

        Relationship relation = relationshipService.createrelation(idAc, idPag, status);
        return ResponseEntity.ok(relation);
    }


    @PutMapping("/update")
    public ResponseEntity<Relationship> updateRelation(
            @RequestParam Long idAc,
            @RequestParam Long idPag,
            @RequestParam String status) {

        Relationship relation = relationshipService.updaterelation(idAc, idPag, status);
        return ResponseEntity.ok(relation);
    }


    @DeleteMapping("/delete/{idAc}/{idPag}")
    public ResponseEntity<Relationship> deleteRelation(
            @PathVariable Long idAc,
            @PathVariable Long idPag) {

        Relationship relation = relationshipService.deleterelation(idAc, idPag);
        return ResponseEntity.ok(relation);
    }

    @PostMapping("/createv")
    public ResponseEntity<Relationship> createRelationv(
            @RequestParam Long idAc,
            @RequestParam Long idPag,
            @RequestParam String status) {

        Relationship relation = relationshipService.createrelationV(idAc, idPag, status);
        return ResponseEntity.ok(relation);
    }


    @PutMapping("/updatev")
    public ResponseEntity<Relationship> updateRelationv(
            @RequestParam Long id,
            @RequestParam String status) {

        Relationship relation = relationshipService.updaterelationV(id, status);
        return ResponseEntity.ok(relation);
    }


    @DeleteMapping("/deletev/{id}")
    public ResponseEntity<?> deleteRelationv(
            @PathVariable Long id) {

        relationshipService.deleterelationV(id);
        return ResponseEntity.ok().build();
    }

     @GetMapping("/get/{idAc}/{idPag}")
    public ResponseEntity<Relationship> getRelation(
            @PathVariable Long idAc,
            @PathVariable Long idPag) {

        Relationship relation = relationshipService.getrelation(idAc, idPag);
        return ResponseEntity.ok(relation);
    }

     @GetMapping("/getv/{idAc}/{idPag}")
    public ResponseEntity<Relationship> getRelationv(
            @PathVariable Long idAc,
            @PathVariable Long idPag) {

        Relationship relation = relationshipService.getrelationV(idAc, idPag);
        return ResponseEntity.ok(relation);
    }

     @PostMapping("/follow/{idAc}/{idPag}/{idRe}/{follow}")
    public ResponseEntity<Relationship> getRelation(
            @PathVariable Long idAc,
            @PathVariable Long idPag,
            @PathVariable Long idRe,
            @PathVariable Boolean follow) {

        Relationship relation = relationshipService.follow(idRe,idAc, idPag,follow);
        return ResponseEntity.ok(relation);
    }

    @GetMapping("/members/{pageId}/{days}")
    public ResponseEntity<?> getMemberStats(@PathVariable Long pageId, @PathVariable int days) {
        return ResponseEntity.ok(relationshipService.getMemberStats(pageId, days));
    }
}
