package com.datn.fsocial.service;

import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.UpdatePageRequest;
import com.datn.fsocial.model.response.MyProfile;
import com.datn.fsocial.model.response.PageDTO;

public interface PageService {
    Page createPage(Long idac, Page createPageRequest);

    Page updatePage(Long id, UpdatePageRequest createPageRequest);

    List<Page> getAll();

    List<Page> search(String key);

    void delete(Long id);

    Page getPage(Long id);

    MyProfile getPageDto(Long id);

    List<Page> getbyType(Long id, String status);

    List<MyProfile> getbyTypeDto(Long id, String status);

    List<Page> findPersonalPagesOrdered(Long id);

    List<PageDTO> findPersonalPagesOrderedV(Long id);

    List<Page> findFriendsOrRelatedProfiles(Long id, String key);

    public List<Page> getPagesByAccountAndType(Long idAc, String type);

    public List<Page> getPagesByAccountAndTypeVerPeople(Long idAc, String type);

    List<Page> getPagesByAccountAndTypeAndRelationBlock(Long acountId,String type);

   
    List<Page> findByAccountIdAndType(Long accountId, String type);

    List<Page> findPublicActivePagesByTypeAndNotAccount(Long accountId,String type);
}
