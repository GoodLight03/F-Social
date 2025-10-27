import { NotificationCallApiService } from './../../../services/notificationcallapi.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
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

  ) {
  }
  id: number = 0;
  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPage(this.id);
    this.role = this.storageService.getUser().roles[0];
  }
  getPage(id: number) {
    this.postService.getPostId(id).subscribe({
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

}
