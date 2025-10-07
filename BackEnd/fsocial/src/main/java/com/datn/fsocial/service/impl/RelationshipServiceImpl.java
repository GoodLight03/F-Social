package com.datn.fsocial.service.impl;

import java.util.Date;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Relationship;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.RelationshipRepository;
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

    @Override
    public Relationship createrelation(Long idAc, Long idPag, String status) {
        // Lấy page tương ứng với tài khoản gửi
        Optional<Page> pageOfAc = pageRepository.findByAcount_Id(idAc);
        if (!pageOfAc.isPresent()) {
            throw new RuntimeException("Không tìm thấy page của tài khoản này");
        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy page mục tiêu"));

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
            throw new RuntimeException("Không tìm thấy page của tài khoản này");
        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy page mục tiêu"));

        Long idAcTarget = targetPage.getAcount().getId();

        log.info("New" + idAcTarget + pageOfAc.get().getId());

        Optional<Relationship> existing = relationshipRepository
                .findRelationBetween(idAc, pageOfAc.get().getId(), idAcTarget, idPag);

        if (!existing.isPresent()) {
            throw new RuntimeException("Quan hệ không tồn tại giữa hai tài khoản này");
        }
        existing.get().setType(status);
        if (status.equals("THEO_DOI") || status.equals("BAN_BE")) {
            existing.get().setFollow(true);
        } else {
            existing.get().setFollow(false);
        }
        existing.get().setCreateUpdate(new Date());

        return relationshipRepository.save(existing.get());
    }

    @Override
    public Relationship deleterelation(Long idAc, Long idPag) {
        Optional<Page> pageOfAc = pageRepository.findByAcount_Id(idAc);
        if (!pageOfAc.isPresent()) {
            throw new RuntimeException("Không tìm thấy page của tài khoản này");

        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy page mục tiêu"));

        Long idAcTarget = targetPage.getAcount().getId();

        log.info("New" + idAcTarget + pageOfAc.get().getId());

        Optional<Relationship> existing = relationshipRepository
                .findRelationBetween(idAc, pageOfAc.get().getId(), idAcTarget, idPag);

        if (!existing.isPresent()) {
            throw new RuntimeException("Quan hệ không tồn tại giữa hai tài khoản này");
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
            throw new RuntimeException("Không tìm thấy page của tài khoản này");
        }

        Page targetPage = pageRepository.findById(idPag)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy page mục tiêu"));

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
        if(relationship.get().getType().equals("THEO_DOI") && follow==false){
          relationshipRepository.delete(relationship.get());
          return relationship.get();
        }
        relationship.get().setFollow(follow);
        return relationshipRepository.save(relationship.get());
    }

}
