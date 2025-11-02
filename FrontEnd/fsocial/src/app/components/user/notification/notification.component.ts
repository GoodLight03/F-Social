import { NotificationCallApiService } from './../../../services/notificationcallapi.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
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
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css'
})
export class NotificationComponent implements OnInit {

  keyword = '';

  countChat = 0;

  listNo: any;
  selectedIds: number[] = [];

  isAllSelected = false;

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private messageService: MessageService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService,
    private communitiService: CommunitiService,
    private notificationCallApiService: NotificationCallApiService,
    private relationshipService: RelationshipService,
    private postService: PostService
    , private dialogService: ConfirmDialogService

  ) {
  }
  ngOnInit(): void {
    this.getPage();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListNOByKey(keyword);
    });

  }

  getPage() {
    this.notificationCallApiService.getListNotification(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        const reversed = [...res].reverse();
        this.listNo = reversed;
        console.log(this.listNo);
      }, error: err => {
        console.log(err);
      }
    })
  }

  splitContent(content: string): { name: string, message: string } {
    const parts = content.split('/');
    return {
      name: parts[0]?.trim() || '',
      message: parts[1]?.trim() || ''
    };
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


  isSelected(id: number): boolean {
    return this.selectedIds.includes(id);
  }

  toggleSelection(id: number, event: any) {
    if (event.target.checked) {
      this.selectedIds.push(id);
    } else {
      this.selectedIds = this.selectedIds.filter((i) => i !== id);
    }
    console.log(this.selectedIds);
  }

  deleteSelected() {
    this.notificationCallApiService.deleteNotificationsList(this.selectedIds).subscribe({
      next: () => {
        this.notificationService.success('Đã xóa thông báo thành công');
        this.getPage();
        this.selectedIds = [];
      },
    });
  }

  handleItemClick(item: any) {
    switch (item.type) {
      case 'BAO_CAO_NHOM':
        // Chuyển đến chi tiết nhóm
        this.router.navigate(['/school/groupdetail', item.targetId]);
        break;

      case 'BAO_CAO_POST':
        // Mở dialog báo cáo bài viết
        this.openReportPostDialog(item);
        break;

      case 'BAO_CAO_PAGE':
        // Nếu có thêm loại PAGE
        this.router.navigate(['/school/pagedetail', item.targetId]);
        break;

      case 'TUONG_TAC':
        // Nếu có thêm loại PAGE
        this.router.navigate(['/postdetail', item.targetId]);
        break;

      case 'CHO_KET_BAN':
        // Nếu có thêm loại PAGE
        this.router.navigate(['/requestpeople']);
        break;

      case 'THANH_VIEN_NHOM':
        // Nếu có thêm loại PAGE
        this.router.navigate(['/pagedetail', item.targetId]);
        break;

      case 'SU_KIEN':
        // Nếu có thêm loại PAGE
        this.router.navigate(['/eventdetail', item.targetId]);
        break;

        case 'BAN_BE':
        // Nếu có thêm loại PAGE
        this.router.navigate(['/people']);
        break;

      default:
        // Mặc định chuyển đến trang profile công khai
        this.router.navigate(['/school/notification']);
        break;
    }
  }

  post: any;
  displayPost: boolean = false;
  openReportPostDialog(item: any) {
    this.postService.getPostId(item.targetId, this.storageService.getUser().id).subscribe({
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



  markAsRead(status: string) {
    this.notificationCallApiService.updateNotificationsList(this.selectedIds, status).subscribe({
      next: () => {
        this.notificationService.success('Đã cập nhật thành công');
        this.getPage();
        this.selectedIds = [];
      },
    });
  }

  toggleSelectAll() {
    if (this.isAllSelected) {

      this.selectedIds = [];
      this.isAllSelected = false;
    } else {

      this.selectedIds = this.listNo.map((n: any) => n.id);
      this.isAllSelected = true;
    }
  }

  getListgetListNOByKey(key: string) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getPage();
    } else {
      this.notificationCallApiService.getListgetListNOAllByKey(key, this.storageService.getUser().id).subscribe({
        next: res => {
          this.listNo = res;
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }
  }

  deletePost(id: number) {

    this.postService.deletePost(id).subscribe({
      next: (res) => {
        this.notificationService.success('Xóa thành công')
        this.post = '';
        this.displayPost = false;
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });

  }

  deleteFac(id: number) {
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa <b>Bài đăng</b>?`,
      data: id
    }).subscribe(result => {
      if (result) {
        console.log(' id:', id);
        this.deletePost(id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

}
