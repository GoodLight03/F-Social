package com.datn.fsocial.service.impl;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Notification;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Relationship;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.RelationshipRepository;
import com.datn.fsocial.service.MemberService;
import com.datn.fsocial.service.NotificationService;
import com.datn.fsocial.service.RelationshipService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class RelationshipServiceImpl implements RelationshipService {

    @Autowired
    private RelationshipRepository relationshipRepository;

    @Autowired
    private AcountRepository accountRepository;

    @Autowired
    private PageRepository pageRepository;

    @Autowired
    private MemberService memberService;

    @Autowired
    private NotificationService notificationService;

    @Override
    public Relationship createrelation(Long idAc, Long idPag, String status) {
        // Lấy page tương ứng với tài khoản gửi
        Optional<Page> pageOfAc = pageRepository.findByAcount_Id(idAc);
        if (!pageOfAc.isPresent()) {
            throw new BadRequestException("Không tìm thấy page của tài khoản này");
        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy page mục tiêu"));

        Long idAcTarget = targetPage.getAcount().getId();

        // Kiểm tra xem mối quan hệ này đã tồn tại hai chiều chưa
        Optional<Relationship> existing = relationshipRepository
                .findRelationBetween(idAc, pageOfAc.get().getId(), idAcTarget, idPag);

        if (existing.isPresent()) {
            if (existing.get().getType().equals("THEO_DOI"))
                existing.get().setType(status);
            if (status.equals("BAN_BE")) {
                existing.get().setFollow(true);
            }
            existing.get().setFollow(true);
            return relationshipRepository.save(existing.get());
        }

        Relationship relation = new Relationship();
        relation.setAcount(accountRepository.findById(idAc).get());
        relation.setPage(targetPage);
        relation.setType(status);
        if (status.equals("THEO_DOI") || status.equals("BAN_BE")) {
            relation.setFollow(true);
        } else {
            relation.setFollow(false);
        }
        relation.setCreateUpdate(new Date());

        return relationshipRepository.save(relation);
    }

    @Override
    public Relationship updaterelation(Long idAc, Long idPag, String status) {
        log.info("Old" + idAc + idPag);
        // Lấy page tương ứng với tài khoản gửi
        Optional<Page> pageOfAc = pageRepository.findByAcount_Id(idAc);
        if (!pageOfAc.isPresent()) {
            throw new BadRequestException("Không tìm thấy page của tài khoản này");
        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy page mục tiêu"));

        Long idAcTarget = targetPage.getAcount().getId();

        log.info("New" + idAcTarget + pageOfAc.get().getId());

        Optional<Relationship> existing = relationshipRepository
                .findRelationBetween(idAc, pageOfAc.get().getId(), idAcTarget, idPag);

        log.info("Status" + existing.get().getType());
        if (!existing.isPresent()) {
            throw new BadRequestException("Quan hệ không tồn tại giữa hai tài khoản này");
        }
        if ("CHAN".equals(status)) {
            if (existing.get().getAcount().getId() != idAc) {
                memberService.removeBothMembers(existing.get().getAcount().getId(), idAc, "REMOVE");

                log.info("Hoán đổi: Người chặn phải là acount, hoán đổi lại...");
                Account tempAcount = existing.get().getAcount();
                Page tempPage = existing.get().getPage();

                // Đảo ngược
                existing.get().setAcount(tempPage.getAcount()); // Người thực hiện chặn
                existing.get().setPage(tempAcount.getPages().get(0)); // Người bị chặn là page của người gửi ban đầu

                log.info("Sau hoán đổi: acountId={}, pageId={}",
                        existing.get().getAcount().getId(), existing.get().getPage().getId());

            } else {
                memberService.removeBothMembers(existing.get().getPage().getAcount().getId(), idAc, "REMOVE");
            }

            existing.get().setFollow(false);
        } else if (status.equals("BAN_BE")) {
            if (existing.get().getAcount().getId() != idAc) {
                memberService.removeBothMembers(existing.get().getAcount().getId(), idAc, "CREATE");

            } else {
                memberService.removeBothMembers(existing.get().getPage().getAcount().getId(), idAc, "CREATE");
            }

            existing.get().setFollow(true);
        } else if (status.equals("THEO_DOI")) {

            existing.get().setFollow(true);
        } else {
            existing.get().setFollow(false);
        }

        existing.get().setType(status);
        existing.get().setCreateUpdate(new Date());

        return relationshipRepository.save(existing.get());
    }

    @Override
    public Relationship deleterelation(Long idAc, Long idPag) {
        Optional<Page> pageOfAc = pageRepository.findByAcount_Id(idAc);
        if (!pageOfAc.isPresent()) {
            throw new BadRequestException("Không tìm thấy page của tài khoản này");

        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy page mục tiêu"));

        Long idAcTarget = targetPage.getAcount().getId();

        log.info("New" + idAcTarget + pageOfAc.get().getId());

        Optional<Relationship> existing = relationshipRepository
                .findRelationBetween(idAc, pageOfAc.get().getId(), idAcTarget, idPag);

        if (!existing.isPresent()) {
            throw new BadRequestException("Quan hệ không tồn tại giữa hai tài khoản này");
        }

        relationshipRepository.delete(existing.get());
        return existing.get();
    }

    @Override
    public Relationship getrelation(Long idAc, Long idPag) {
        log.info("Old" + idAc + idPag);
        // Lấy page tương ứng với tài khoản gửi
        Optional<Page> pageOfAc = pageRepository.findByAcount_Id(idAc);
        if (!pageOfAc.isPresent()) {
            throw new BadRequestException("Không tìm thấy page của tài khoản này");
        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy page mục tiêu"));

        Long idAcTarget = targetPage.getAcount().getId();

        // Kiểm tra xem mối quan hệ này đã tồn tại hai chiều chưa
        Optional<Relationship> existing = relationshipRepository
                .findRelationBetween(idAc, pageOfAc.get().getId(), idAcTarget, idPag);

        if (!existing.isPresent()) {
            return new Relationship();
        }
        return existing.get();
    }

    @Override
    public Relationship follow(Long relation, Long idAc, Long idPag, Boolean follow) {
        Optional<Relationship> relationship = relationshipRepository.findById(relation);
        if (!relationship.isPresent()) {
            if (follow == true) {
                createrelation(idAc, idPag, "THEO_DOI");
            }
        }
        if (relationship.get().getType().equals("THEO_DOI") && follow == false) {
            relationshipRepository.delete(relationship.get());
            return relationship.get();
        }
        relationship.get().setFollow(follow);
        return relationshipRepository.save(relationship.get());
    }

    @Override
    public Relationship createrelationV(Long idAc, Long idPag, String status) {
        Account account = accountRepository.findById(idAc)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản ID: " + idAc));
        Page page = pageRepository.findById(idPag)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy trang ID: " + idPag));

        Relationship relation = new Relationship();
        relation.setAcount(account);
        relation.setPage(page);
        relation.setCreateUpdate(new Date());

        if (!"GROUP".equalsIgnoreCase(page.getType())) {
            relation.setType(status);
            relation.setFollow(true);
        } else {
            if ("PUBLIC".equalsIgnoreCase(page.getRegime())) {

                relation.setType("THANH_VIEN_NHOM");
                relation.setFollow(true);

                memberService.addMemberToGroup(idPag, idAc);

            } else if ("PRIVATE".equalsIgnoreCase(page.getRegime())) {
                // Nhóm riêng tư => cần duyệt
                relation.setType("CHO_DUYET_NHOM");
                relation.setFollow(false);
            } else {
                throw new BadRequestException("Chế độ không hợp lệ cho nhóm ID: " + idPag);
            }
        }

        return relationshipRepository.save(relation);

    }

    @Override
    public Relationship updaterelationV(Long id, String status) {
        Relationship relation = relationshipRepository.getById(id);
        if (status.equals("THANH_VIEN_NHOM")) {
            relation.setFollow(true);

            memberService.addMemberToGroup(relation.getPage().getId(), relation.getAcount().getId());

        }
        relation.setType(status);
        return relationshipRepository.save(relation);
    }

    @Override
    public void deleterelationV(Long id) {
        Relationship relationship=relationshipRepository.getById(id);
        memberService.removeforrelationship(relationship.getPage().getId(),relationship.getAcount().getId());
        relationshipRepository.deleteById(id);
    }

    @Override
    public List<Map<String, Object>> getMemberStats(Long pageId, int days) {
        List<Object[]> data = relationshipRepository.countMembersByDate(pageId, days);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : data) {
            Map<String, Object> map = new HashMap<>();
            map.put("date", row[0].toString());
            map.put("count", ((Number) row[1]).intValue());
            result.add(map);
        }
        log.info("Result:" + result.toString());
        return result;
    }

    @Override
    public Relationship getrelationV(Long idAc, Long idPag) {
        Optional<Relationship> reOptional = relationshipRepository.findByAccountAndPage(idAc, idPag);
        if (reOptional.isPresent()) {
            return reOptional.get();
        }
        return new Relationship();
    }

}
