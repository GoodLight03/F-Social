import { NotificationCallApiService } from './../../../services/notificationcallapi.service';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { NotificationService } from '../../../services/notification.service';
import { AcountService } from '../../../services/acount.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { User } from '../../../models/user';
import { RelationshipService } from '../../../services/relationship.service';
import { CommonModule, NgFor } from '@angular/common';
import { PostService } from '../../../services/post.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { CommentService } from '../../../services/comment.service';
import { ReactionService } from '../../../services/reaction.service';
import { ReplyService } from '../../../services/reply.service';
import { NotificationSSEService } from '../../../services/notificationsse.service';


@Component({
  selector: 'app-postdetail',
  templateUrl: './postdetail.component.html',
  styleUrl: './postdetail.component.css'
})
export class PostdetailComponent implements OnInit {

  role = ''
  post: any;
  displayPost: boolean = false;

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService,
    private communitiService: CommunitiService,
    private notificationCallApiService: NotificationCallApiService,
    private relationshipService: RelationshipService,
    private postService: PostService
    , private router: Router,
    private route: ActivatedRoute
    , private dialogService: ConfirmDialogService
    , private reactionService: ReactionService,
    private commentService: CommentService,
    private replyService: ReplyService,
    private notificationServicesse: NotificationSSEService,
    private cd: ChangeDetectorRef
  ) {
  }
  idAC = 0;
  id: number = 0;
  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPage(this.id);
    this.idAC = this.storageService.getUser().id;
    console.log('ID:' + this.idAC);
    this.role = this.storageService.getUser().roles[0];

    this.getInForPage();
  }
  getPage(id: number) {
    this.postService.getPostId(id, this.storageService.getUser().id).subscribe({
      next: (res) => {
        this.post = res;
        this.displayPost = true;
        console.log(res);
      },
      error: (err) => {
        console.log(err)
      }
    });
  }

  getTimeAgo(date: string | Date): string {
    const now = new Date();
    const time = new Date(date);
    const diffMs = now.getTime() - time.getTime();

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days === 1) return 'Hôm qua';
    if (days < 7) return `${days} ngày trước`;

    // Nếu quá lâu thì trả về định dạng ngày/tháng
    return time.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  }

  commentingPostId: number | null = null;

  toggleComment(postId: number) {
    // if (this.commentingPostId === postId) {
    //   this.commentingPostId = null; // nếu đang mở thì ấn lần nữa sẽ ẩn
    // } else {
    //   this.commentingPostId = postId; // mở phần comment của post này
    // }
    if (this.commentingPostId === postId) {
      this.commentingPostId = null;
      this.editingCommentId = null;
      this.newComment = '';
    } else {
      this.commentingPostId = postId;
      this.editingCommentId = null;
      this.newComment = '';
      this.getPage(this.id);
    }
  }

  newComment: string = ''; // nội dung người dùng nhập
  submitComment(postId: number) {
    if (!this.newComment.trim()) return;

    const accountId = this.storageService.getUser().id; // lấy id user đăng nhập
    if (this.editingCommentId) {
      this.commentService.updateComment(this.editingCommentId, this.newComment).subscribe({
        next: res => {
          this.newComment = '';
          this.editingCommentId = null;

          this.notificationService.success('Cập nhật bình luận thành công!');
          this.getPage(this.id);


        },
        error: err => console.error(err)
      });
      return;
    }

    // Nếu đang tạo mới
    if (!this.newComment.trim()) return;
    this.commentService.createComment(this.newComment, accountId, postId).subscribe({
      next: res => {
        this.newComment = '';
        //this.getPage(this.id);
        this.notificationService.success('Bình luận thành công!');

         if (this.storageService.getUser().id == this.post.account.id) {
          this.getPage(this.id);
        } else {
          this.notificationCallApiService.createNotification(this.post.account.id, this.displayname + '/đã bình luận bài viết của bạn', this.id, 'TUONG_TAC').subscribe({
            next: res => {
              this.getPage(this.id);
            }
          })
          this.tellingFuture(this.idAC);
        }
      },
      error: err => console.error(err)
    });
  }

  waitText = '';
  tellingFuture(id: number) {

    this.notificationServicesse.requestFortuneTeller('name', id).subscribe({
      next: waitText => {
        this.waitText = waitText.content;
        //this.getPage(this.id);
        this.cd.detectChanges();
      }
    })
  }


  editingCommentId: number | null = null;

  editComment(comment: any, postId: number) {
    this.commentingPostId = postId;
    this.editingCommentId = comment.id;
    this.newComment = comment.content;
  }

  deleteComment(commentId: number, postId: number) {
    this.commentService.deleteComment(commentId).subscribe({
      next: () => {
        this.getPage(this.id);
        this.notificationService.success('Xóa bình luận thành công!');
      },
      error: err => console.error(err)
    });
  }

  deleteFac(commentId: number, postId: number) {

    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa<b> Bình luận này</b> không?`,
      data: commentId
    }).subscribe(result => {
      if (result) {

        this.deleteComment(commentId, postId);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

  toggleLike(item: any) {
    if (item.reaction) {
      // Đã like rồi -> gửi request xóa reaction
      this.reactionService.delete(item.reaction.id).subscribe({
        next: () => {
          item.reaction = null; // cập nhật lại view
        }
      });
    } else {
      this.reactionService.create(item.id, this.storageService.getUser().id).subscribe({
        next: (res) => {
          item.reaction = res; // cập nhật lại view
          if (this.storageService.getUser().id == this.post.account.id) {
            this.getPage(this.id);
          } else {
            this.notificationCallApiService.createNotification(this.post.account.id, this.displayname + '/đã yêu thích bài viết của bạn', this.id, 'TUONG_TAC').subscribe({
              next: res => {
                this.getPage(this.id);
              }
            })
            this.tellingFuture(this.idAC);
          }


        }
      });
    }
  }

  activeReplyCommentId: number | null = null;
  replyContent: string = '';
  repliesMap: any; // chứa reply của từng comment

  toggleReply(commentId: number) {
    if (this.activeReplyCommentId === commentId) {
      // Nếu đang mở cùng comment => ẩn đi
      this.activeReplyCommentId = null;
    } else {
      // Mở comment khác => set id và load reply của nó
      this.activeReplyCommentId = commentId;
      this.loadReplies(commentId);
    }
  }

  loadReplies(commentId: number) {
    this.replyService.getRepliesByComment(commentId).subscribe({
      next: (res) => {
        this.repliesMap = res;
        console.error(this.repliesMap);
      },
      error: (err) => console.error(err)
    });
  }

  submitReply(commentId: number, 
idAccount:number) {
    if (!this.replyContent.trim()) return;

    const userId = this.storageService.getUser().id;

    // Nếu đang sửa reply
    if (this.editingReplyId) {
      this.replyService.updateReply(this.editingReplyId, this.replyContent).subscribe({
        next: () => {
          this.notificationService.success('Cập nhật phản hồi thành công!');
          this.replyContent = '';
          this.editingReplyId = null;
          this.loadReplies(commentId);
        },
        error: err => console.error(err)
      });
      return;
    }

    // Nếu tạo mới reply
    this.replyService.createReply(this.replyContent, userId, commentId).subscribe({
      next: () => {
        this.replyContent = '';
        this.notificationService.success('Đã trả lời bình luận!');
        if (this.storageService.getUser().id == this.post.account.id || this.storageService.getUser().id==idAccount) {
          this.loadReplies(commentId);
        } else {
          this.notificationCallApiService.createNotification(idAccount, this.displayname + '/đã trả lời bình luận bài viết của bạn', this.id, 'TUONG_TAC').subscribe({
            next: res => {
              this.loadReplies(commentId);
            }
          })
          this.tellingFuture(this.idAC);
        }

        //this.loadReplies(commentId);
      },
      error: err => console.error(err)
    });
  }

  editingReplyId: number | null = null;
  editReply(reply: any) {
    this.editingReplyId = reply.id;
    this.replyContent = reply.content;
  }

  deleteReply(replyId: number, commentId: number) {
    this.replyService.deleteReply(replyId).subscribe({
      next: () => {
        this.notificationService.success('Xóa phản hồi thành công!');
        this.loadReplies(commentId);
      },
      error: err => console.error(err)
    });
  }

  deleteFacReply(replyId: number, commentId: number) {
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa <b>Phản hồi</b> này không?`,
      data: replyId
    }).subscribe(result => {
      if (result) {
        this.deleteReply(replyId, commentId);
      } else {
        console.log('Hủy xóa reply');
      }
    });
  }

  displayname = "";

  idMyPage = 0;
  getInForPage() {

    const data = window.sessionStorage.getItem("inforpage");

    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          console.log(parsed);

          this.displayname = parsed[0].name;
          this.idMyPage = parsed[0].id;
          console.log(this.displayname + this.idMyPage);

        } else {
          console.warn('Dữ liệu inforpage rỗng hoặc không hợp lệ:', parsed);
        }
      } catch (error) {
        console.error('Lỗi parse inforpage:', error);
      }
    } else {
      console.warn(' Không có dữ liệu inforpage trong sessionStorage');
    }

  }
}
