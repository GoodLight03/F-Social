package com.datn.fsocial.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.service.InteractionService;

import lombok.extern.slf4j.Slf4j;


@RestController
@RequestMapping("/api/interaction")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class InteractionController {
      @Autowired
        private InteractionService interactionService;
        

        @PostMapping("/create/{idAcc}/{idPost}")
        public ResponseEntity<Interaction> createInteraction(
                @PathVariable Long idAcc,
                @PathVariable Long idPost,
                @RequestParam("status") String status,
                @RequestParam("type") String type,
                @RequestParam(value = "idpostNew",required = false)  Long idPostNew) {

                Interaction interaction = new Interaction();
                interaction.setStatus(status);
                interaction.setType(type);
                interaction.setIdPostNew(idPostNew);
                Interaction result = interactionService.createInteracrtion(interaction, idAcc, idPost);
                return ResponseEntity.ok().build();
        }
   @DeleteMapping("/delete/{idAccout}/{idPost}")
    public ResponseEntity<?> deleteInteraction(@PathVariable Long idAccout, @PathVariable Long idPost) {
            
        interactionService.deleteInteraction(idAccout, idPost);
            return ResponseEntity.ok().build();
    }
}
