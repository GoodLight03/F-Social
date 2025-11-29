package com.datn.fsocial.service.impl;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Interaction;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.entity.Post;
import com.datn.fsocial.entity.Relationship;
import com.datn.fsocial.entity.Topic;
import com.datn.fsocial.model.exception.BadRequestException;
import com.datn.fsocial.model.request.UpdatePostRequest;
import com.datn.fsocial.model.response.PostDTO;
import com.datn.fsocial.repository.AcountRepository;
import com.datn.fsocial.repository.InteractionRepository;
import com.datn.fsocial.repository.PageRepository;
import com.datn.fsocial.repository.PostRepository;
import com.datn.fsocial.repository.RelationshipRepository;
import com.datn.fsocial.repository.TopicRepository;
import com.datn.fsocial.service.CommentService;
import com.datn.fsocial.service.InteractionService;
import com.datn.fsocial.service.PostService;
import com.datn.fsocial.service.ReactionService;
import com.datn.fsocial.service.RelationshipService;

import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class PostServiceImpl implements PostService {

    @Autowired
    public PostRepository postRepository;

    @Autowired
    private PageRepository pageRepository;

    @Autowired
    private AcountRepository accountRepository;

    @Autowired
    private RelationshipRepository relationRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private RelationshipService relationService;

    @Autowired
    private InteractionService interactionService;

    @Autowired
    private ReactionService reactionService;

    @Autowired
    private CommentService commentService;

    @Autowired
    private InteractionRepository interactionRepository;

    @Override
    public Post createPost(Post post, Long postid) {
        if (post.getPage() == null || post.getPage().getId() == 0) {
            throw new BadRequestException("Page ID is required when creating a post");
        }

        // Lấy thông tin Page theo id
        Page page = pageRepository.findById(post.getPage().getId())
                .orElseThrow(() -> new BadRequestException("Page not found with ID: " + post.getPage().getId()));

        String pageType = page.getType();
        String pageRegime = page.getRegime();

        // Thiết lập trạng thái (status)
        switch (pageType) {
            case "GROUP":
                if ("PRIVATE".equals(pageRegime)) {
                    if (post.getAcount().getId() == page.getAcount().getId()) {
                        post.setStatus("DUYET");
                    } else {
                        post.setStatus("CHO_DUYET");
                    }

                } else if ("PUBLIC".equals(pageRegime)) {
                    post.setStatus("DUYET");
                }
                break;
            case "FORUM":
                post.setStatus("CHO_DUYET");
                break;
            case "PAGE":
            case "EVENT":
            case "PROFILE":
                post.setStatus("DUYET");
                break;
            default:
                post.setStatus("CHO_DUYET");
                break;
        }

        // Nếu thể loại chưa có, mặc định là POST
        if (post.getType() == null || post.getType().isEmpty()) {
            post.setType("POST");
        }

        // Nếu chế độ chưa có, set mặc định tùy theo loại trang
        if (post.getRegime() == null || post.getRegime().isEmpty()) {
            switch (pageType) {
                case "EVENT":
                case "GROUP":
                    post.setRegime("PUBLIC");
                    break;
                case "PROFILE":
                    post.setRegime("FRIEND");
                    break;
                default:
                    post.setRegime("PUBLIC");
                    break;
            }
        }

        if (post.getTopic() == null || post.getTopic().getId() == 0) {
            Topic defaultTopic = topicRepository.findByNameIgnoreCase("Cá nhân")
                    .orElseGet(() -> {
                        Topic t = new Topic();
                        t.setName("Cá nhân");
                        t.setDescription("Chủ đề mặc định cho bài đăng cá nhân");
                        return topicRepository.save(t);
                    });
            post.setTopic(defaultTopic);
        }

        post.setCreateTime(new Date(System.currentTimeMillis()));
        Post save = new Post();
        if (post.getType().equals("SHARED")) {

            Post existingPost = postRepository.findById(postid)
                .orElseThrow(() -> new BadRequestException("Bài viết không còn khả dụng!"));
                
            Optional<Interaction> existing = interactionRepository
                    .findByAcountIdAndPostIdAndType(post.getAcount().getId(), postid, "SHARED");
            if (!existing.isPresent()) {
                save = postRepository.save(post);
                Interaction interaction = new Interaction();
                interaction.setPost(existingPost);
                interaction.setAcount(post.getAcount());
                interaction.setType("SHARED");
                interaction.setIdPostNew(save.getId());
                interactionService.createInteracrtion(interaction, post.getAcount().getId(), postid);
            }

        } else {
            save = postRepository.save(post);
        }
        return save;
    }

    @Override
    public Post updatePost(Long id, UpdatePostRequest request) {

        log.info("ID:" + id);
        Post existingPost = postRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy bài đăng có ID: " + id));

        existingPost.setTitle(request.getTitle());
        existingPost.setContent(request.getContent());
        existingPost.setImg(request.getImg());

        if (request.getType() != null && !request.getType().isEmpty()) {
            existingPost.setType(request.getType().toUpperCase());
        }

        if (request.getPageId() != null && request.getPageId() > 0) {
            Page page = pageRepository.findById(request.getPageId())
                    .orElseThrow(() -> new BadRequestException("Không tìm thấy trang với ID: " + request.getPageId()));
            existingPost.setPage(page);

            String pageType = page.getType() != null ? page.getType().toUpperCase() : "";
            String pageRegime = page.getRegime() != null ? page.getRegime().toUpperCase() : "";

            switch (pageType) {
                case "GROUP":
                    if ("PRIVATE".equals(pageRegime)) {
                        existingPost.setStatus("CHO_DUYET");
                    } else {
                        existingPost.setStatus("DUYET");
                    }
                    break;

                case "FORUM":
                    existingPost.setStatus("CHO_DUYET");
                    break;

                case "PAGE":
                case "EVENT":
                case "PROFILE":
                    existingPost.setStatus("DUYET");
                    break;

                default:
                    existingPost.setStatus("CHO_DUYET");
                    break;
            }

            String postRegime = request.getRegime() != null ? request.getRegime().toUpperCase()
                    : existingPost.getRegime();

            switch (pageType) {
                case "EVENT":
                case "GROUP":
                    existingPost.setRegime("PUBLIC");
                    break;

                case "PROFILE":
                    if (!postRegime.equals("PUBLIC") && !postRegime.equals("PRIVATE") && !postRegime.equals("FRIEND")) {
                        existingPost.setRegime("PUBLIC");
                    } else {
                        existingPost.setRegime(postRegime);
                    }
                    break;

                case "PAGE":
                    if (!postRegime.equals("PUBLIC") && !postRegime.equals("PRIVATE")) {
                        existingPost.setRegime("PUBLIC");
                    } else {
                        existingPost.setRegime(postRegime);
                    }
                    break;

                default:
                    existingPost.setRegime("PUBLIC");
                    break;
            }
        }

        if (request.getAcountId() != null && request.getAcountId() > 0) {
            Account account = new Account();
            account.setId(request.getAcountId());
            existingPost.setAcount(account);
        }
        if (request.getTopicId() != null && request.getTopicId() > 0) {
            Topic topic = new Topic();
            topic.setId(request.getTopicId());
            existingPost.setTopic(topic);
        }

        existingPost.setCreateTime(new Date(System.currentTimeMillis()));

        return postRepository.save(existingPost);
    }

    @Override
    public org.springframework.data.domain.Page<Post> getAll(int page, int size) {
        return postRepository.findAll(PageRequest.of(page, size, Sort.by("createTime").descending()));
    }

    @Override
    public List<PostDTO> searchPost(String keyword) {
        List<Post> posts;

        if (keyword == null || keyword.trim().isEmpty()) {
            posts = postRepository.findAll();
        } else {
            posts = postRepository.searchPosts(keyword.trim());
        }

        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setComments(commentService.getCommentByPost(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public void deletePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy bài đăng có ID: " + id));

        if ("SHARED".equalsIgnoreCase(post.getType())) {
            interactionService.deleteInteraction(post.getAcount().getId(), post.getId());
        }

        // commentService.deleteCommentByPost(post.getId());
        // reactionService.deleteReactionByPost(post.getId());

        postRepository.delete(post);
    }

    @Override
    public List<PostDTO> getPendingPost() {
        List<Post> posts = postRepository.findByStatus("Chờ duyệt");

        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    // hàm thực hiện lấy bài đăng đã được chia sẻ với id truyền vào idPost
    public Post postSharedView(Long id) {
        if (postRepository.findSharedOriginalPost(id).isPresent()) {
            return postRepository.findSharedOriginalPost(id).get();
        } else {
            return null;
        }
    }

    @Override
    public List<PostDTO> getPostsByPageAndAccount(Long pageId, Long accountId) {
        List<Post> posts = List.of();
        if (accountRepository.findById(accountId).get().getRole().equals("ROLE_SCHOOL")) {
            posts = postRepository.findAllByPage(pageId);
        } else {
            Page page = pageRepository.findById(pageId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy Trang với ID: " + pageId));

            String pageType = page.getType();
            String pageRegime = page.getRegime();

            // Lấy Page PROFILE của người xem
            Page myProfilePage = pageRepository.findAll().stream()
                    .filter(p -> Objects.equals(p.getAcount().getId(), accountId) && "PROFILE".equals(p.getType()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy trang PROFILE của account"));

            // Chỉ khi người xem không phải chủ trang
            String relationDone = "NONE";
            if (!Objects.equals(page.getAcount().getId(), accountId)) {
                Optional<Relationship> relationType = relationRepository.findRelationBetween(
                        accountId, // người xem
                        pageId, // page đang xem
                        page.getAcount().getId(), // chủ trang
                        myProfilePage.getId() // profile của người xem
                );
                relationDone = relationType.map(Relationship::getType).orElse("NONE");
            }
            if ("PROFILE".equals(pageType)) {
                relationDone = relationService.getrelation(accountId, pageId).getType();
            } else {
                relationDone = relationService.getrelationV(accountId, pageId).getType();

            }

            log.info(relationDone + " - " + pageType);
            if (Objects.equals(page.getAcount().getId(), accountId)) {
                // Chủ trang xem tất cả
                posts = postRepository.findAllByPage(pageId);
            } else if ("PROFILE".equals(pageType)) {
                // Trang cá nhân của người khác
                if ("BAN_BE".equals(relationDone) || "THEO_DOI".equals(relationDone)) {
                    posts = postRepository.findPublicAndFriendPosts(pageId);
                } else {
                    posts = postRepository.findPublicPosts(pageId);
                }
            } else if ("GROUP".equals(pageType)) {
                if ("THANH_VIEN_NHOM".equals(relationDone)) {
                    posts = postRepository.findApprovedPublicPosts(pageId);
                } else {
                    posts = postRepository.findAllByPage(pageId);
                }
            } else if ("PAGE".equals(pageType)) {
                if ("THEO_DOI_PAGE".equals(relationDone)) {
                    posts = postRepository.findPublicPosts(pageId);
                } else {
                    posts = postRepository.findAllByPage(pageId);
                }
            } else if ("EVENT".equals(pageType)) {
                posts = postRepository.findAllByPage(pageId);
            } else {
                throw new BadRequestException("Loại trang không hợp lệ: " + pageType);
            }
        }

        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setReaction(reactionService.getReaction(accountId, post.getId()));
                    dto.setPostShared(postSharedView(post.getId()));
                    dto.setPageShared(
                            postSharedView(post.getId()) != null ? postSharedView(post.getId()).getPage() : null);
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));

                    dto.setLove(reactionService.countRection(post.getId()));
                    dto.setComment(commentService.countCommnet(post.getId()));
                    dto.setShared(interactionRepository.countSharedByPostId(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostDTO> getPostsToFeed(Long acountId) {
        // Lấy danh sách page bạn bè hai chiều
        List<Long> relatedPageIds = relationRepository.findMutualFriendPageIdsV(acountId);

        // List<Long> relatedPageIds = new ArrayList();
        List<Page> page = pageRepository.getPagesByAccountAndTypeVerPeople(acountId, "BAN_BE");
        for (Page page2 : page) {
            relatedPageIds.add(page2.getId());
        }
        // Lấy page profile của chính user
        List<Page> myProfilePage = pageRepository.findAll()
                .stream()
                .filter(p -> Objects.equals(p.getAcount().getId(), acountId))
                .collect(Collectors.toList());

        if (myProfilePage.isEmpty())
            return Collections.emptyList();

        // Thêm page của chính mình vào danh sách
        for (Page page2 : myProfilePage) {
            relatedPageIds.add(page2.getId());
        }

        // Lấy bài viết từ các page liên quan
        List<Post> posts = postRepository.findFeedPosts(relatedPageIds, List.of("PUBLIC", "FRIEND"));

        // Lọc bài viết theo quyền xem
        List<Post> filtered = posts.stream()
                .filter(post -> {
                    Long postOwnerId = post.getPage().getAcount().getId();
                    String regime = post.getRegime();

                    // Bài của chính mình sẽ luôn thấy
                    if (Objects.equals(postOwnerId, acountId))
                        return true;

                    // Bài của bạn bè sễ cài quyền FRIEND hoặc PUBLIC
                    if (relatedPageIds.contains(post.getPage().getId()))
                        return regime.equals("FRIEND") || regime.equals("PUBLIC");

                    // Người lạ sẽ chỉ thấy PUBLIC
                    return regime.equals("PUBLIC");
                })
                .collect(Collectors.toList());

        // Chuyển sang DTO
        return filtered.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setReaction(reactionService.getReaction(acountId, post.getId()));
                    dto.setPostShared(postSharedView(post.getId()));
                    dto.setPageShared(
                            postSharedView(post.getId()) != null ? postSharedView(post.getId()).getPage() : null);
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));
                    dto.setPagein(post.getPage());

                    dto.setLove(reactionService.countRection(post.getId()));
                    dto.setComment(commentService.countCommnet(post.getId()));
                    dto.setShared(interactionRepository.countSharedByPostId(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    private PostDTO convertToPostDTO(Post post) {
        PostDTO dto = new PostDTO();
        dto.setId(post.getId());
        dto.setTitle(post.getTitle());
        dto.setContent(post.getContent());
        dto.setCreateTime(post.getCreateTime());
        dto.setRegime(post.getRegime());
        dto.setImg(post.getImg());
        dto.setType(post.getType());
        dto.setStatus(post.getStatus());
        return dto;
    }

    public List<Map<String, Object>> getPostStats(Long pageId, int days) {
        List<Object[]> data = postRepository.countPostsByDate(pageId, days);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : data) {
            Map<String, Object> map = new HashMap<>();
            map.put("date", row[0].toString());
            map.put("count", ((Number) row[1]).intValue());
            result.add(map);
        }
        return result;
    }

    @Override
    public PostDTO getPostById(Long id, Long acountId) {
        // return postRepository.findById(id)
        // .orElseThrow(() -> new BadRequestException("Post not found with id: " + id));
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Post not found with id: " + id));

        PostDTO postDTO = convertToPostDTO(post);
        postDTO.setTopic(post.getTopic());
        postDTO.setReaction(reactionService.getReaction(acountId, post.getId()));
        postDTO.setPostShared(postSharedView(post.getId()));
        postDTO.setPageShared(
                postSharedView(post.getId()) != null ? postSharedView(post.getId()).getPage() : null);
        postDTO.setAccount(post.getAcount());
        postDTO.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
        postDTO.setInteractions(post.getInteractions());
        postDTO.setPagein(post.getPage());
        postDTO.setComments(commentService.getCommentByPost(post.getId()));

        postDTO.setLove(reactionService.countRection(post.getId()));
        postDTO.setComment(commentService.countCommnet(post.getId()));
        postDTO.setShared(interactionRepository.countSharedByPostId(post.getId()));
        return postDTO;
    }

    @Override
    public List<PostDTO> getPendingPostsForum() {
        List<Post> posts = postRepository.findPendingPostsByPage_NameAndStatus("CHO_DUYET", "FORUM");
        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));

                    dto.setLove(reactionService.countRection(post.getId()));
                    dto.setComment(commentService.countCommnet(post.getId()));
                    dto.setShared(interactionRepository.countSharedByPostId(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostDTO> getPendingPostsGroup(Long pageId) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy group có ID: " + pageId));

        if (!"GROUP".equalsIgnoreCase(page.getType()) || !"PRIVATE".equalsIgnoreCase(page.getRegime())) {
            throw new BadRequestException("Trang này không phải group private.");
        }

        List<Post> posts = postRepository.findByStatusAndPageOrderByCreateTimeDesc("CHO_DUYET", page);
        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));

                    dto.setLove(reactionService.countRection(post.getId()));
                    dto.setComment(commentService.countCommnet(post.getId()));
                    dto.setShared(interactionRepository.countSharedByPostId(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostDTO> getApprovedPostsByPage(Long pageId) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy Page có ID: " + pageId));

        List<Post> posts = postRepository.findByStatusAndPageOrderByCreateTimeDesc("DUYET", page);
        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));

                    dto.setLove(reactionService.countRection(post.getId()));
                    dto.setComment(commentService.countCommnet(post.getId()));
                    dto.setShared(interactionRepository.countSharedByPostId(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public Post approvePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy bài viết có id: " + id));

        post.setStatus("DUYET");

        return postRepository.save(post);
    }

    @Override
    public List<PostDTO> getPostInteracSaved(Long idAC) {
        List<Post> savedPosts = postRepository.findSavedPostsByAccountId(idAC);
        return savedPosts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostDTO> searchPostInteracSaved(Long accountId, String keyword) {
        if (keyword.trim() == null) {
            getPostInteracSaved(accountId);
        }
        List<Post> searchPost = postRepository.searchSavedPostsByAccountId(accountId, keyword);
        return searchPost.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<PostDTO> searchPostForForum(String keyword) {
        List<Post> posts;

        if (keyword == null || keyword.trim().isEmpty()) {
            posts = postRepository.findPendingPostsByPage_NameAndStatus("DUYET", "FORUM");
        }

        posts = postRepository.searchPendingForumPosts("DUYET", "FORUM", keyword);

        return posts.stream()
                .map(post -> {
                    PostDTO dto = convertToPostDTO(post);
                    dto.setAccount(post.getAcount());
                    dto.setTopic(post.getTopic());
                    dto.setPage(pageRepository.findMyProfile(post.getAcount().getId()));
                    dto.setInteractions(post.getInteractions());
                    // dto.setComments(commentService.getCommentByPost(post.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

}
