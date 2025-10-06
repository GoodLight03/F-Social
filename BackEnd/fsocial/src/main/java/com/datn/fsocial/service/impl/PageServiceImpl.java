package com.datn.fsocial.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.UpdatePageRequest;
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
        return pageRepository.save(createPageRequest);
    }

    @Override
    public Page updatePage(Long id, UpdatePageRequest createPageRequest) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'updatePage'");
    }

    @Override
    public List<Page> getAll() {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'getAll'");
    }

    @Override
    public List<Page> search(String key) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'search'");
    }

    @Override
    public void delete(Long id) {
        // TODO Auto-generated method stub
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

}
