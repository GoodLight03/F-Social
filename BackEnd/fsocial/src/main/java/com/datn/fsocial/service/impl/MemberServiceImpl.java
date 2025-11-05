package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Conversation;
import com.datn.fsocial.entity.Member;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.ConversationRepository;
import com.datn.fsocial.repository.MemberRepository;
import com.datn.fsocial.service.ConversationService;
import com.datn.fsocial.service.MemberService;
import com.datn.fsocial.service.RelationshipService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class MemberServiceImpl implements MemberService {
    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private AcountRepository acountRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Override
    public boolean addmember(Long idAc, Long mem2) {
        Optional<Conversation> conversation = conversationService.getConver(idAc, mem2);
        if (conversation.isPresent()) {
            for (Member member : conversation.get().getMembers()) {
                if (member.getStatus().equals("REMOVE")) {
                    member.setStatus("CREATE");
                }
            }
            conversationService.addConver(conversation.get());
            return false;
        }

        Conversation coversationtp = new Conversation();
        coversationtp.setType("PRIVATE");

        Conversation coversationnw = conversationService.addConver(coversationtp);

        Member m1 = new Member();
        m1.setAcount(acountRepository.findById(idAc).get());
        m1.setConversation(coversationnw);
        m1.setStatus("CREATE");
        memberRepository.save(m1);

        Member m2 = new Member();
        m2.setAcount(acountRepository.findById(mem2).get());
        m2.setConversation(coversationnw);
        m2.setStatus("CREATE");
        memberRepository.save(m2);

        return true;
    }

    @Override
    public Member removechat(Long idmem) {
        log.info("font" + idmem);
        Member m1 = memberRepository.findById(idmem).get();
        m1.setStatus("REMOVE");
        return memberRepository.save(m1);
    }

    @Override
    public List<Member> getMembersWithShareConversations(Long myMemberId) {
        return memberRepository.findMembersInSameConversations(myMemberId);
    }

    @Override
    public List<Member> search(Long idmem, String name) {
        List<Member> list = memberRepository.findMembersInSameConversations(idmem);

        List<Member> filteredList = list.stream()
                .filter(member -> member.getAcount().getPages().get(0).getName() != null
                        && member.getAcount().getPages().get(0).getName().toLowerCase().contains(name.toLowerCase()))
                .collect(Collectors.toList());

        return filteredList;
    }

    @Override
    public void removeBothMembers(Long acc1, Long acc2, String status) {
        log.info(acc1 + acc2 + "'ACRM'");
        List<Long> convIds = memberRepository.findConversationIdsByAccounts(acc1, acc2);
        if (!convIds.isEmpty()) {
            for (Long convId : convIds) {
                memberRepository.removeBothMembers(convId, acc1, acc2, status);
            }
        }
    }

    @Override
    public boolean addMemberToGroup(Long idGroup, Long idAccount) {
        // Tên conversation lưu theo quy tắc: idGroup_namePage
        String conversationPrefix = idGroup + "_";

        // Tìm conversation có name bắt đầu với idGroup_
        Optional<Conversation> conversationOpt = conversationRepository.findByNameStartingWith(conversationPrefix);

        if (conversationOpt.isEmpty()) {
            log.warn("Không tìm thấy conversation cho group id = {}", idGroup);
            return false;
        }

        Conversation conversation = conversationOpt.get();

        // Kiểm tra nếu đã có member trong group rồi thì cập nhật lại trạng thái
        for (Member member : conversation.getMembers()) {
            if (member.getAcount().getId() == idAccount) {
                if ("REMOVE".equals(member.getStatus())) {
                    member.setStatus("CREATE");
                    memberRepository.save(member);
                }
                return false; // đã tồn tại -> không cần thêm mới
            }
        }

        // Nếu chưa có thì thêm mới
        Account account = acountRepository.findById(idAccount)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với ID: " + idAccount));

        Member newMember = new Member();
        newMember.setAcount(account);
        newMember.setConversation(conversation);
        newMember.setStatus("REMOVE");
        memberRepository.save(newMember);

        return true;
    }

    @Override
    public boolean removeforrelationship(Long idGroup, Long idAccount) {
        // Tên conversation lưu theo quy tắc: idGroup_namePage
        String conversationPrefix = idGroup + "_";

        // Tìm conversation có name bắt đầu với idGroup_
        Optional<Conversation> conversationOpt = conversationRepository.findByNameStartingWith(conversationPrefix);

        if (conversationOpt.isEmpty()) {
            log.warn("Không tìm thấy conversation cho group id = {}", idGroup);
            return false;
        }

        Conversation conversation = conversationOpt.get();

        // Kiểm tra nếu đã có member trong group rồi thì cập nhật lại trạng thái
        for (Member member : conversation.getMembers()) {
            if (member.getAcount().getId() == idAccount) {

                member.setStatus("REMOVE");
                memberRepository.save(member);
                return true; // đã tồn tại -> không cần thêm mới
            }
        }

        return false;
    }

}
