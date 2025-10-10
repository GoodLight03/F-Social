package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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

        Conversation coversationnw = conversationService.addConver(new Conversation());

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

}
