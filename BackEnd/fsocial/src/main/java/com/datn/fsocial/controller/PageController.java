package com.datn.fsocial.controller;

import java.io.IOException;
import java.util.Base64;
import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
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
import org.springframework.web.multipart.MultipartFile;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.UpdatePageRequest;
import com.datn.fsocial.model.response.MessageResponse;
import com.datn.fsocial.model.response.MyProfile;
import com.datn.fsocial.model.response.PageDTO;
import com.datn.fsocial.model.response.PageTypeDTO;
import com.datn.fsocial.service.PageService;

import io.swagger.v3.oas.annotations.parameters.RequestBody;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/page")
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class PageController {
    @Autowired
    private PageService pageService;

    @PostMapping(value = "/create/{idac}")
    public ResponseEntity<?> create(
            @PathVariable Long idac,
            @RequestParam("name") String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "avatar", required = false) MultipartFile avatar,
            @RequestParam(value = "coverPhoto", required = false) MultipartFile coverPhoto,
            @RequestParam(value = "type", required = false) String type,
            @RequestParam(value = "regime", required = false) String regime,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam(value = "website", required = false) String website,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") Date startDate,
            @RequestParam(value = "startTime", required = false) @DateTimeFormat(pattern = "HH:mm:ss") Date startTime,
            @RequestParam(value = "endTime", required = false) @DateTimeFormat(pattern = "HH:mm:ss") Date endTime){
        log.info("Namemmm:" + startDate+startTime+endTime);

        Page page = new Page();
        page.setName(name);
        page.setDescription(description);
        
        try {
            
        if (avatar != null && !avatar.isEmpty()) {
            page.setAvatar(Base64.getEncoder().encodeToString(avatar.getBytes()));
        }

        if (coverPhoto != null && !coverPhoto.isEmpty()) {
            page.setCoverPhoto(Base64.getEncoder().encodeToString(coverPhoto.getBytes()));
        }
        } catch (IOException e) {
            throw new RuntimeException("Error reading file or image", e);
        }
        
        page.setType(type);
        page.setRegime(regime);
        page.setStatus(status);
        page.setPhone(phone);
        page.setWebsite(website);
        page.setEmail(email);
        page.setAddress(address);
        page.setStartDate(startDate);
        page.setStartTime(startTime);
        page.setEndTime(endTime);
        page.setCreateDate(new Date());

        pageService.createPage(idac, page);
        return ResponseEntity.ok(new MessageResponse("Page registered successfully!"));

    }

    @PutMapping("/update")
    public ResponseEntity<?> update( @RequestBody UpdatePageRequest page) {
        log.info("ACBBBB:"+page.getRegime());
        pageService.updatePage( page);
        return ResponseEntity.ok(new MessageResponse("Page update successfully!"));
    }

    @GetMapping("/getbyType/{id}/{type}")
    public ResponseEntity<?> getbyType(@PathVariable Long id, @PathVariable String type) {

        // return ResponseEntity.ok(pageService.getbyType(id, type));
        return ResponseEntity.ok(pageService.getbyTypeDto(id, type));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable("id") Long id) {
        log.info("Hello" + id);
        pageService.delete(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/all/{type}")
    public ResponseEntity<List<Page>> getAll(@PathVariable String type) {
        List<Page> all = pageService.getAll();
        return ResponseEntity.ok(all);
    }

    @GetMapping("/suggestG/{id}")
    public ResponseEntity<List<Page>> suggest(@PathVariable Long id) {
        List<Page> all = pageService.findPersonalPagesOrdered(id);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/suggest/{id}")
    public ResponseEntity<List<PageDTO>> suggestV(@PathVariable Long id) {
        List<PageDTO> all = pageService.findPersonalPagesOrderedV(id);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<?> getById(@PathVariable("id") Long id) {
        // Page Page = pageService.getPage(id);
        MyProfile Page = pageService.getPageDto(id);
        return ResponseEntity.ok(Page);
    }

    @GetMapping("/search/{id}/{key}")
    public ResponseEntity<List<Page>> search(@PathVariable("id") Long id, @PathVariable("key") String key) {
        List<Page> all = pageService.findFriendsOrRelatedProfiles(id, key);
        return ResponseEntity.ok(all);
    }

    @GetMapping("/pagesv")
    public ResponseEntity<List<Page>> getPagesByAccountAndType(
            @RequestParam Long idAc,
            @RequestParam String type) {

        List<Page> pages = pageService.getPagesByAccountAndTypeVerPeople(idAc, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/pages")
    public ResponseEntity<List<PageDTO>> getPagesByAccountAndTypeV(
            @RequestParam Long idAc,
            @RequestParam String type) {

        List<PageDTO> pages = pageService.getPagesByAccountAndTypeVerPeopleV(idAc, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/requestv")
    public ResponseEntity<List<Page>> getPagesByAccountAndTypeRequest(
            @RequestParam Long idAc,
            @RequestParam String type) {

        List<Page> pages = pageService.getPagesByAccountAndType(idAc, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/request")
    public ResponseEntity<List<PageDTO>> getPagesByAccountAndTypeRequestV(
            @RequestParam Long idAc,
            @RequestParam String type) {

        List<PageDTO> pages = pageService.getPagesByAccountAndTypeV(idAc, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/block")
    public ResponseEntity<List<Page>> getPagesByAccountAndTypeuntAndTypeBlock(
            @RequestParam Long idAc,
            @RequestParam String type) {

        log.info("type+" + idAc + type);

        List<Page> pages = pageService.getPagesByAccountAndTypeAndRelationBlock(idAc, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/alltype/{idAc}/{type}")
    public ResponseEntity<List<Page>> getPagesAccountAndType(
            @PathVariable Long idAc,
            @PathVariable String type) {

        log.info("type+" + idAc + type);

        List<Page> pages = pageService.findByAccountIdAndType(idAc, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/lock/{idAc}/{status}")
    public ResponseEntity<?> lock(
            @PathVariable Long idAc,
            @PathVariable String status) {

        log.info("type+" + idAc + status);

        pageService.lock(idAc, status);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/allforme/{idAc}/{type}")
    public ResponseEntity<List<PageTypeDTO>> getPagesAccountAndTypeForMe(
            @PathVariable Long idAc,
            @PathVariable String type) {

        log.info("type+" + idAc + type);

        List<PageTypeDTO> pages = pageService.findPublicActivePagesByTypeAndNotAccountV(idAc, type);
        return ResponseEntity.ok(pages);
    }

     @GetMapping("/searchallforme/{idAc}/{type}/{key}")
    public ResponseEntity<List<PageTypeDTO>> searchPagesAccountAndTypeForMe(
            @PathVariable Long idAc,
            @PathVariable String type,
            @PathVariable String key
            ) {

        log.info("type+" + idAc + type);

        List<PageTypeDTO> pages = pageService.searchV(idAc, type,key);
        return ResponseEntity.ok(pages);
    }

     @GetMapping("/member/{idP}/{type}")
    public ResponseEntity<List<PageTypeDTO>> findProfilePagesByPageIdAndType(
            @PathVariable Long idP,
            @PathVariable String type) {

        log.info("type+" + idP + type);

        List<PageTypeDTO> pages = pageService.findProfilePagesByPageIdAndType(idP, type);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/searchmember/{idAc}/{type}/{key}")
    public ResponseEntity<List<PageTypeDTO>> searchsearchMember(
            @PathVariable Long idAc,
            @PathVariable String type,
            @PathVariable String key
            ) {

        log.info("type+" + idAc + type);

        List<PageTypeDTO> pages = pageService.findProfilePagesByPageIdAndTypeAndName(idAc, type,key);
        return ResponseEntity.ok(pages);
    }

    @GetMapping("/profile/{idAc}")
    public ResponseEntity<Page> profile(
            @PathVariable Long idAc
            ) {

                log.info("IDAC:"+idAc);
        Page pages = pageService.findMyProfile(idAc);
        return ResponseEntity.ok(pages);
    }

}
