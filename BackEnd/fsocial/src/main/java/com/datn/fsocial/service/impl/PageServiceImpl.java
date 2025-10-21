package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.UpdatePageRequest;
import com.datn.fsocial.model.response.MyProfile;
import com.datn.fsocial.model.response.PageDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.service.PageService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class PageServiceImpl implements PageService {

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private PageRepository pageRepository;

    @Override
    public Page createPage(Long idac, Page createPageRequest) {
        Account account = acountRepository.getById(idac);
        createPageRequest.setAcount(account);
        createPageRequest.setStatus("ACTIVE");
        
        return pageRepository.save(createPageRequest);
    }

    @Override
    public Page updatePage(Long id, UpdatePageRequest createPageRequest) {

        throw new UnsupportedOperationException("Unimplemented method 'updatePage'");
    }

    @Override
    public List<Page> getAll() {

        throw new UnsupportedOperationException("Unimplemented method 'getAll'");
    }

    @Override
    public List<Page> search(String key) {

        throw new UnsupportedOperationException("Unimplemented method 'search'");
    }

    @Override
    public void delete(Long id) {

        throw new UnsupportedOperationException("Unimplemented method 'delete'");
    }

    @Override
    public Page getPage(Long id) {
        return pageRepository.getById(id);
    }

    @Override
    public List<Page> getbyType(Long id, String status) {

        return pageRepository.getPagesByAccountAndType(id, status);
    }

    @Override
    public List<Page> findPersonalPagesOrdered(Long id) {
        return pageRepository.findPersonalPagesOrdered(id);
    }

    @Override
    public List<Page> findFriendsOrRelatedProfiles(Long id, String key) {
        return pageRepository.findFriendsOrRelatedProfiles(id, key);
    }

    @Override
    public List<Page> getPagesByAccountAndType(Long idAc, String type) {
        return pageRepository.findPagesSentFriendRequestToMe(idAc, type);
    }

    public MyProfile mapPageToMyProfile(Page page) {
        if (page == null)
            return null;

        MyProfile profile = new MyProfile();

        profile.setId(page.getId());
        profile.setName(page.getName());
        profile.setDescription(page.getDescription());
        profile.setAvatar(page.getAvatar());
        profile.setCoverPhoto(page.getCoverPhoto());
        profile.setCreateDate(page.getCreateDate());
        profile.setType(page.getType());
        profile.setRegime(page.getRegime());
        profile.setStatus(page.getStatus());
        profile.setPhone(page.getPhone());
        profile.setWebsite(page.getWebsite());
        profile.setEmail(page.getEmail());
        profile.setAddress(page.getAddress());
        profile.setStartDate(page.getStartDate());
        profile.setStartTime(page.getStartTime());
        profile.setEndTime(page.getEndTime());

        Optional<Account> account = acountRepository
                .findById(pageRepository.findByIdAcount(page.getId(), page.getType()));
        // Mapping account
        profile.setAcount(account.get());

        // Mapping relationships và posts
        profile.setRelationships(page.getRelationships());
        profile.setPosts(page.getPosts());

        return profile;
    }

    @Override
    public List<MyProfile> getbyTypeDto(Long id, String status) {
        List<MyProfile> myProfiles = new ArrayList<>();
        List<Page> pages = pageRepository.getPagesByAccountAndType(id, status);
        for (Page page : pages) {
            myProfiles.add(mapPageToMyProfile(page));
        }
        return myProfiles;
    }

    @Override
    public MyProfile getPageDto(Long id) {
        return mapPageToMyProfile(pageRepository.getById(id));
    }

    @Override
    public List<Page> getPagesByAccountAndTypeVerPeople(Long idAc, String type) {
        return pageRepository.getPagesByAccountAndTypeVerPeople(idAc, type);
    }

    @Override
    public List<Page> getPagesByAccountAndTypeAndRelationBlock(Long acountId, String type) {
        return pageRepository.getPagesByAccountAndTypeAndRelation(acountId, type);
    }

    @Override
    public List<PageDTO> findPersonalPagesOrderedV(Long id) {
        List<Page> pages = pageRepository.findPersonalPagesOrdered(id);
        return pages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private PageDTO convertToDTO(Page page) {
        PageDTO dto = new PageDTO();
        dto.setId(page.getId());
        dto.setName(page.getName());
        dto.setDescription(page.getDescription());
        dto.setAvatar(page.getAvatar());
        dto.setCoverPhoto(page.getCoverPhoto());
        dto.setCreateDate(page.getCreateDate());
        dto.setType(page.getType());
        dto.setRegime(page.getRegime());
        dto.setStatus(page.getStatus());
        dto.setPhone(page.getPhone());
        dto.setWebsite(page.getWebsite());
        dto.setEmail(page.getEmail());
        dto.setAddress(page.getAddress());
        dto.setStartDate(page.getStartDate());
        dto.setStartTime(page.getStartTime());
        dto.setEndTime(page.getEndTime());

        if (page.getAcount() != null) {
            dto.setIdacount(page.getAcount().getId());
        }

        return dto;
    }

    @Override
    public List<Page> findByAccountIdAndType(Long accountId, String type) {
       return pageRepository.findByAccountIdAndType(accountId,type);
    }

    @Override
    public List<Page> findPublicActivePagesByTypeAndNotAccount(Long accountId, String type) {
       return pageRepository.findPublicActivePagesByTypeAndNotAccount(accountId,type);
    }
}
