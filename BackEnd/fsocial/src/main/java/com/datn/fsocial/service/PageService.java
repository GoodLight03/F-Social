package com.datn.fsocial.service;

import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.UpdatePageRequest;
import com.datn.fsocial.model.response.MyProfile;
import com.datn.fsocial.model.response.PageDTO;
import com.datn.fsocial.model.response.PageTypeDTO;

public interface PageService {
    Page createPage(Long idac, Page createPageRequest);

    Page updatePage(UpdatePageRequest createPageRequest);

    List<Page> getAll();

    List<Page> search(Long idAc, String type,String key);

    public List<PageTypeDTO> searchV(Long accountId, String type, String keyword);

    void delete(Long id);

    void lock(Long id, String status);

    Page getPage(Long id);

    MyProfile getPageDto(Long id);

    List<Page> getbyType(Long id, String status);

    List<MyProfile> getbyTypeDto(Long id, String status);

    List<Page> findPersonalPagesOrdered(Long id);

    List<PageDTO> findPersonalPagesOrderedV(Long id);

    List<Page> findFriendsOrRelatedProfiles(Long id, String key);

    public List<Page> getPagesByAccountAndType(Long idAc, String type);

    public List<Page> getPagesByAccountAndTypeVerPeople(Long idAc, String type);

    List<PageDTO> getPagesByAccountAndTypeVerPeopleV(Long idAc, String type);

    List<Page> getPagesByAccountAndTypeAndRelationBlock(Long acountId,String type);

   
    List<Page> findByAccountIdAndType(Long accountId, String type);

    List<Page> findPublicActivePagesByTypeAndNotAccount(Long accountId,String type);

    public List<PageTypeDTO> findPublicActivePagesByTypeAndNotAccountV(Long accountId, String type);

    List<PageTypeDTO> findProfilePagesByPageIdAndType(Long pageId,String type);

     List<PageTypeDTO> findProfilePagesByPageIdAndTypeAndName(Long pageId,String type,String key);

      Page findMyProfile(Long idAC);

      public List<PageDTO> getPagesByAccountAndTypeV(Long idAc, String type);
}
