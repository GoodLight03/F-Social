package com.datn.fsocial.service;

import java.util.List;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.model.request.UpdatePageRequest;

public interface PageService {
    Page createPage(Long idac,Page createPageRequest);

    Page updatePage(Long id, UpdatePageRequest createPageRequest);

    List<Page> getAll();

    List<Page> search(String key);

    void delete(Long id);

    Page getPage(Long id);

    List<Page> getbyType(Long id, String status);

    List<Page> findPersonalPagesOrdered(Long id);

    List<Page> findFriendsOrRelatedProfiles(Long id,String key);

    public List<Page> getPagesByAccountAndType(Long idAc, String type);
}
