package com.datn.fsocial.service.impl;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.jaxb.SpringDataJaxb.PageDto;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Member;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Relationship;
import com.datn.fsocial.model.request.UpdatePageRequest;
import com.datn.fsocial.model.response.MyProfile;
import com.datn.fsocial.model.response.PageDTO;
import com.datn.fsocial.model.response.PageTypeDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.MemberRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.RelationshipRepository;
import com.datn.fsocial.service.ConversationService;
import com.datn.fsocial.service.PageService;
import com.microsoft.schemas.office.visio.x2012.main.PageType;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class PageServiceImpl implements PageService {

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private PageRepository pageRepository;

    @Autowired
    private RelationshipRepository relationshipRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private ConversationService conversationService;

    @Override
    public Page createPage(Long idac, Page createPageRequest) {
        Account account = acountRepository.getById(idac);
        createPageRequest.setAcount(account);
        createPageRequest.setStatus("ACTIVE");

        Page pg = pageRepository.save(createPageRequest);
        if (createPageRequest.getType().equals("GROUP")) {
            Conversation conversation = new Conversation();
            conversation.setName(pg.getId() + "_" + createPageRequest.getName());
            conversation.setType("GROUP");
            Conversation conversations = conversationService.addConver(conversation);
            Member mem = new Member();
            mem.setAcount(account);
            mem.setConversation(conversations);
            mem.setStatus("CREATE");
            memberRepository.save(mem);
        }
        return pg;
    }

    @Override
    public Page updatePage(UpdatePageRequest request) {
        // Lấy page từ DB
        Page existingPage = pageRepository.findById(request.getId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Page với id: " + request.getId()));

        // Cập nhật các trường nếu có giá trị
        if (request.getName() != null && !request.getName().isEmpty()) {
            existingPage.setName(request.getName());
        }
        if (request.getDescription() != null && !request.getDescription().isEmpty()) {
            existingPage.setDescription(request.getDescription());
        }
        try {
            if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
                existingPage.setAvatar(Base64.getEncoder().encodeToString(request.getAvatar().getBytes()));
            }
            if (request.getCoverPhoto() != null && !request.getCoverPhoto().isEmpty()) {
                existingPage.setCoverPhoto(Base64.getEncoder().encodeToString(request.getCoverPhoto().getBytes()));
            }
        } catch (IOException e) {
            throw new RuntimeException("Error reading file or image", e);
        }

        if (request.getType() != null && !request.getType().isEmpty()) {
            existingPage.setType(request.getType());
        }
        if (request.getRegime() != null && !request.getRegime().isEmpty()) {
            existingPage.setRegime(request.getRegime());
        }
        if (request.getStatus() != null && !request.getStatus().isEmpty()) {
            existingPage.setStatus(request.getStatus());
        }
        if (request.getPhone() != null && !request.getPhone().isEmpty()) {
            existingPage.setPhone(request.getPhone());
        }
        if (request.getWebsite() != null && !request.getWebsite().isEmpty()) {
            existingPage.setWebsite(request.getWebsite());
        }
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            existingPage.setEmail(request.getEmail());
        }
        if (request.getAddress() != null && !request.getAddress().isEmpty()) {
            existingPage.setAddress(request.getAddress());
        }

        if (request.getStartDate() != null) {
            existingPage.setStartDate(request.getStartDate());
        }
        if (request.getStartTime() != null) {
            existingPage.setStartTime(request.getStartTime());
        }
        if (request.getEndTime() != null) {
            existingPage.setEndTime(request.getEndTime());
        }

        Account account = acountRepository.findById(request.getIdacount())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Account với id: " + request.getIdacount()));
        existingPage.setAcount(account);

        // Lưu lại
        return pageRepository.save(existingPage);
    }

    @Override
    public List<Page> getAll() {

        throw new UnsupportedOperationException("Unimplemented method 'getAll'");
    }

    @Override
    public List<Page> search(Long idAc, String type, String key) {
        return pageRepository.searchpageforme(idAc, type, key);
    }

    @Override
    public List<PageTypeDTO> searchV(Long accountId, String type, String keyword) {
        List<Page> pages = pageRepository.searchpageforme(accountId, type, keyword);

        return pages.stream()
                .map(page -> {
                    PageTypeDTO dto = convertToPageType(page);

                    // Kiểm tra xem account này có relationship với page không
                    Relationship rel = relationshipRepository.findByAccountAndPage(accountId, page.getId())
                            .orElseGet(() -> {
                                Relationship newRel = new Relationship();
                                newRel.setAcount(null); // chỉ cần set id
                                newRel.setPage(null);
                                newRel.setType(""); // hoặc null tùy mục đích
                                newRel.setFollow(false);
                                newRel.setCreateUpdate(new Date());
                                return newRel;
                            });
                    dto.setAcountre(rel.getAcount());
                    dto.setPagere(rel.getPage());
                    dto.setRelationship(rel);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public void delete(Long id) {
        Page page = pageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Page với ID: " + id));

        pageRepository.delete(page);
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

    @Override
    public List<PageDTO> getPagesByAccountAndTypeV(Long idAc, String type) {
        List<Page> pages = pageRepository.findPagesSentFriendRequestToMe(idAc, type);
        // return pages.stream()
        // .map(this::convertToDTO)
        // .collect(Collectors.toList());
        return pages.stream()
                .map(page -> {
                    PageDTO dto = convertToDTO(page);

                    // tính số bạn chung
                    Long otherId = page.getAcount().getId();
                    int mutualCount = countMutualFriends(idAc, otherId, "BAN_BE");
                    log.info("Hai người có " + mutualCount + " bạn chung");
                    dto.setMutualFriends(mutualCount);

                    return dto;
                })
                .collect(Collectors.toList());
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
    public List<PageDTO> getPagesByAccountAndTypeVerPeopleV(Long idAc, String type) {
        List<Page> pages = pageRepository.getPagesByAccountAndTypeVerPeople(idAc, type);
        // return pages.stream()
        // .map(this::convertToDTO)
        // .collect(Collectors.toList());
        return pages.stream()
                .map(page -> {
                    PageDTO dto = convertToDTO(page);

                    // tính số bạn chung
                    Long otherId = page.getAcount().getId();
                    int mutualCount = countMutualFriends(idAc, otherId, "BAN_BE");
                    log.info("Hai người có " + mutualCount + " bạn chung");
                    dto.setMutualFriends(mutualCount);

                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<Page> getPagesByAccountAndTypeAndRelationBlock(Long acountId, String type) {
        return pageRepository.getPagesByAccountAndTypeAndRelation(acountId, type);
    }

    @Override
    public List<PageDTO> findPersonalPagesOrderedV(Long id) {
        List<Page> pages = pageRepository.findPersonalPagesOrdered(id);
        // return pages.stream()
        // .map(this::convertToDTO)
        // .collect(Collectors.toList());
        return pages.stream()
                .map(page -> {
                    PageDTO dto = convertToDTO(page);

                    // tính số bạn chung
                    Long otherId = page.getAcount().getId();
                    int mutualCount = countMutualFriends(id, otherId, "BAN_BE");
                    log.info("Hai người có " + mutualCount + " bạn chung");
                    dto.setMutualFriends(mutualCount);

                    return dto;
                })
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
        dto.setRole(page.getAcount().getRole());
        if (page.getAcount() != null) {
            dto.setIdacount(page.getAcount().getId());
        }

        return dto;
    }

    private PageTypeDTO convertToPageType(Page page) {
        PageTypeDTO dto = new PageTypeDTO();
        dto.setId(page.getId());
        dto.setName(page.getName());
        dto.setDescription(page.getDescription());
        dto.setAvatar(page.getAvatar());
        dto.setCoverPhoto(page.getCoverPhoto());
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
        dto.setAcount(page.getAcount());
        dto.setRole(page.getAcount().getRole());
        return dto;
    }

    @Override
    public List<Page> findByAccountIdAndType(Long accountId, String type) {
        return pageRepository.findByAccountIdAndType(accountId, type);
    }

    @Override
    public List<Page> findPublicActivePagesByTypeAndNotAccount(Long accountId, String type) {
        return pageRepository.findPublicActivePagesByTypeAndNotAccount(accountId, type);
    }

    @Override
    public List<PageTypeDTO> findPublicActivePagesByTypeAndNotAccountV(Long accountId, String type) {
        List<Page> pages = pageRepository.findPublicActivePagesByTypeAndNotAccount(accountId, type);

        return pages.stream()
                .map(page -> {
                    PageTypeDTO dto = convertToPageType(page);

                    // Kiểm tra xem account này có relationship với page không
                    Relationship rel = relationshipRepository.findByAccountAndPage(accountId, page.getId())
                            .orElseGet(() -> {
                                Relationship newRel = new Relationship();
                                newRel.setAcount(new Account()); // chỉ cần set id
                                newRel.setPage(page);
                                newRel.setType(""); // hoặc null tùy mục đích
                                newRel.setFollow(false);
                                newRel.setCreateUpdate(new Date());
                                return newRel;
                            });

                    dto.setAcountre(rel.getAcount());
                    dto.setPagere(rel.getPage());
                    dto.setRelationship(rel);

                    String rela = "";
                    if (page.getType().equals("GROUP")) {
                        rela = "THANH_VIEN_NHOM";
                    } else if (page.getType().equals("PAGE")) {
                        rela = "THEO_DOI_PAGE";
                    } else {
                        rela = "THAM_GIA_EVENT";
                    }

                    dto.setMember(findProfilePagesByPageIdAndType(page.getId(), rela).size());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public void lock(Long id, String status) {
        Page page = pageRepository.findById(id).get();
        page.setStatus(status);
        pageRepository.save(page);
    }

    @Override
    public List<PageTypeDTO> findProfilePagesByPageIdAndType(Long pageId, String type) {
        List<Page> pages = pageRepository.findProfilePagesByPageIdAndType(pageId, type);

        return pages.stream()
                .map(page -> {
                    PageTypeDTO dto = convertToPageType(page);

                    // Kiểm tra xem account này có relationship với page không
                    Relationship rel = relationshipRepository.findByAccountAndPage(page.getAcount().getId(), pageId)
                            .orElseGet(() -> {
                                Relationship newRel = new Relationship();
                                newRel.setAcount(null); // chỉ cần set id
                                newRel.setPage(null);
                                newRel.setType(""); // hoặc null tùy mục đích
                                newRel.setFollow(false);
                                newRel.setCreateUpdate(new Date());
                                return newRel;
                            });
                    dto.setAcountre(rel.getAcount());
                    dto.setPagere(rel.getPage());
                    dto.setRelationship(rel);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PageTypeDTO> findProfilePagesByPageIdAndTypeAndName(Long pageId, String type, String key) {
        List<Page> pages = pageRepository.findProfilePagesByPageIdAndTypeAndName(pageId, type, key);

        return pages.stream()
                .map(page -> {
                    PageTypeDTO dto = convertToPageType(page);

                    // Kiểm tra xem account này có relationship với page không
                    Relationship rel = relationshipRepository.findByAccountAndPage(page.getAcount().getId(), pageId)
                            .orElseGet(() -> {
                                Relationship newRel = new Relationship();
                                newRel.setAcount(null); // chỉ cần set id
                                newRel.setPage(null);
                                newRel.setType(""); // hoặc null tùy mục đích
                                newRel.setFollow(false);
                                newRel.setCreateUpdate(new Date());
                                return newRel;
                            });
                    dto.setAcountre(rel.getAcount());
                    dto.setPagere(rel.getPage());
                    dto.setRelationship(rel);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public Page findMyProfile(Long idAC) {
        return pageRepository.findMyProfile(idAC);
    }

    public int countMutualFriends(Long id1, Long id2, String type) {
        // Lấy danh sách bạn bè của mỗi người
        List<Page> friends1 = pageRepository.getPagesByAccountAndTypeVerPeople(id1, type);
        List<Page> friends2 = pageRepository.getPagesByAccountAndTypeVerPeople(id2, type);

        // Nếu 1 trong 2 người chưa có bạn bè
        if (friends1.isEmpty() || friends2.isEmpty()) {
            return 0;
        }

        // Tạo set chứa id bạn bè của người thứ nhất
        Set<Long> friendIds1 = friends1.stream()
                .map(Page::getId)
                .collect(Collectors.toSet());

        // Đếm số bạn chung
        int mutualCount = (int) friends2.stream()
                .filter(p -> friendIds1.contains(p.getId()))
                .count();

        return mutualCount;
    }
}
