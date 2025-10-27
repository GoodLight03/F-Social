import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { PostService } from '../../../services/post.service';


@Component({
  selector: 'app-pendingapproval',
  templateUrl: './pendingapproval.component.html',
  styleUrl: './pendingapproval.component.css'
})
export class PendingapprovalComponent implements OnInit {

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private postService: PostService,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  id: number = 0;
  myself: boolean = false;
  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();

    if (this.myself == false) {
      this.getRelationship();
    }

  }

  registerFormF: any

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);
        if (res.acount.id == this.storageService.getUser().id) {
          this.myself = true;
          console.log(this.myself);
        }
        this.registerFormF = res;
        this.getPostsByPageAndAccount(this.id);
      }, error: err => {
        console.log(err);
      }
    })
  }

  relationship = ''
  idre = '';
  getRelationship() {
    this.relationshipService.get(this.storageService.getUser().id, this.id).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.idre = (res as any).id;
        console.log(this.relationship);
      }, error: err => {
        console.log(err);
      }
    })
  }

  app(item: any) {
    const formData = new FormData();
    // formData.append('id', item.id);
    formData.append('status', 'DUYET');
    this.postService.updatePost(item.id,formData).subscribe({
      next: res => {
        this.notificationService.success('Đã phê duyệt');
        this.getPageById();
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    });
  }

  decline(item: any) {
    this.postService.deletePost(item.id).subscribe({
      next: (res) => {
        this.notificationService.success('Đã từ chối')
         this.getPostsByPageAndAccount(this.id);
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });
  }

  posts: any[] = [];

  getPostsByPageAndAccount(pageId: number) {
    this.postService.pendinggroup(pageId).subscribe({
      next: (res) => {
        this.posts = res;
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
}
