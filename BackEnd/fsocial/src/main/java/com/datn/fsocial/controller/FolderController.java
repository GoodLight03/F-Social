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

import com.datn.fsocial.entity.Folder;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.service.FolderService;

import io.swagger.v3.oas.annotations.parameters.RequestBody;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/folder")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class FolderController {
    @Autowired
    private FolderService folderService;

    @PostMapping(value = "/create/{idac}")
    public ResponseEntity<?> create(@RequestParam("name") String name,
            @RequestParam("description") String description,
            @PathVariable Long idac) {
        log.info("Namemmm:" + name);
        Folder folder = new Folder();
        folder.setName(name);
        folder.setDescription(description);

        folderService.createFolder(idac, folder);
        return ResponseEntity.ok(new MessageResponse("Folder registered successfully!"));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Folder folderRequest) {
        folderService.updateFolder(id, folderRequest);
        return ResponseEntity.ok(new MessageResponse("Faculty update successfully!"));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable("id") Long id) {
        log.info("Hello" + id);
        folderService.delete(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/all/{idac}")
    public ResponseEntity<List<Folder>> getAll(@PathVariable("idac") Long idac) {
        List<Folder> all = folderService.getAll(idac);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Folder> getById(@PathVariable("id") Long id) {
        Folder folder = folderService.getFolder(id);
        return ResponseEntity.ok(folder);
    }

    @GetMapping("/search/{key}/{id}")
    public ResponseEntity<List<Folder>> search(@PathVariable("key") String key, @PathVariable("id") Long id) {
        List<Folder> all = folderService.search(key, id);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/foldersnot/{accountId}")
    public ResponseEntity<List<Folder>> getAllFoldersNot(@PathVariable Long accountId) {
        List<Folder> folders = folderService.findAllByAccountIdExcludeMainAndTransiton(accountId);
        return ResponseEntity.ok(folders);
    }

    @GetMapping("/foldersnotid/{accountId}/{idFodel}")
    public ResponseEntity<List<Folder>> getAllFoldersNotId(@PathVariable Long accountId,@PathVariable Long idFodel) {
        List<Folder> folders = folderService.findAllByAccountIdExcludeMainAndTransactionAndId(accountId,idFodel);
        return ResponseEntity.ok(folders);
    }
}
