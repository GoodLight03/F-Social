package com.datn.fsocial.controller;

import java.util.List;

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

import com.datn.fsocial.entity.Collection;
import com.datn.fsocial.service.CollectionService;
import com.datn.fsocial.service.impl.ConversationServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/collection")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class CollectionController {

    private final ConversationServiceImpl conversationServiceImpl;

    @Autowired
    private CollectionService collectionService;

    CollectionController(ConversationServiceImpl conversationServiceImpl) {
        this.conversationServiceImpl = conversationServiceImpl;
    }

    @PostMapping("/create")
    public ResponseEntity<?> create(
            @RequestParam Long idAC,
            @RequestParam Long idFodel,
            @RequestParam Long idF,
            @RequestParam Integer quantity) {
        log.info("Hello Cart: "+idAC + idFodel + "/" + idF);

        Collection collection = collectionService.create(idAC, idFodel, idF,quantity);
        return ResponseEntity.ok(collection);
    }

    @DeleteMapping("/delete/{idF}")
    public ResponseEntity<?> delete(@PathVariable Long idF) {
  
            collectionService.delete(idF);
            return ResponseEntity.ok().build();
    }

    @PutMapping("/update")
    public ResponseEntity<?> update(
            @RequestParam(required = false) Long idColec,
            @RequestParam(required = false) Long idFodel,
            @RequestParam(required = false) Long idF,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer quantity) {
            log.info(idColec+idFodel+idF+status+quantity);
            collectionService.update(idColec, idFodel, idF, status,quantity);
            return ResponseEntity.ok().build();
    }

    @GetMapping("/folder/{folderId}")
    public ResponseEntity<?> getByFolder(@PathVariable Long folderId) {
        try {
            List<Collection> collections = collectionService.findAllByFolderId(folderId);
            return ResponseEntity.ok(collections);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Đã xảy ra lỗi khi lấy danh sách Collection");
        }
    }

     @GetMapping("/transaction/{idAC}")
    public ResponseEntity<?> getByFolderTransaction(@PathVariable Long idAC) {
        
            List<Collection> collections = collectionService.findAllByFolderTransaction(idAC);
            return ResponseEntity.ok(collections);
        
    }

    @GetMapping("/transactionorder/{idF}")
    public ResponseEntity<?> getByFolderTransactionOrder(@PathVariable Long idF) {
        
            List<Collection> collections = collectionService.findAllByFolderTransactionByOrder(idF);
            return ResponseEntity.ok(collections);
        
    }

    @PutMapping("/updatedone")
    public ResponseEntity<?> update(
            @RequestParam(required = false) Long idColec,
            @RequestParam(required = false) String status) {
          
            collectionService.updateDone(idColec, status);
            return ResponseEntity.ok().build();
    }

}
