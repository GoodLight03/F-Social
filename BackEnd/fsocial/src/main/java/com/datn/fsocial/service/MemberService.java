package com.datn.fsocial.service;

import java.util.List;
import com.datn.fsocial.entity.Member;

public interface MemberService {
    boolean addmember(Long idAc, Long mem2);

    Member removechat(Long idmem);

    List<Member> getMembersWithShareConversations(Long myMemberId);

    public List<Member> search(Long idmem, String name);

    void removeBothMembers(Long acc1,Long acc2, String status);

    public boolean addMemberToGroup(Long idGroup, Long idAccount) ;

    public boolean removeforrelationship(Long idGroup, Long idAccount);
}
