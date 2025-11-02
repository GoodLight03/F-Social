import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';

@Component({
  selector: 'app-event',
  templateUrl: './event.component.html',
  styleUrl: './event.component.css'
})
export class EventComponent implements OnInit {
  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }
  ngOnInit(): void {
    this.getListgetListPage();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListFriendByKey(this.storageService.getUser().id, 'EVENT', keyword);
    });

  }

  listPage: any;

  getListgetListPage() {
    this.pageservice.getPageByTypeForMe(this.storageService.getUser().id, 'EVENT').subscribe({
      next: res => {
        this.listPage = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getListgetListFriendByKey(id: number, idP: string, keyword: string) {
    if (!keyword || keyword.trim() === '') {
      console.log('Nha:' + keyword);
      this.getListgetListPage();
    } else {
      this.pageservice.searchtPageByTypeForMe(id, idP, keyword).subscribe({
        next: res => {
          console.log(res);
          this.listPage = res;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
    }
  }

  joinEvent(eventId: number) {
    this.relationshipService.createv(this.storageService.getUser().id, eventId, 'THAM_GIA_EVENT').subscribe({
      next: res => {
        this.notificationService.success('Đã tham gia');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  cancelJoinEvent(item: any) {
    this.relationshipService.deletev(item.relationship.id).subscribe({
      next: res => {
        this.notificationService.success('Đã bỏ tham gia');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  // calculateDaysLeft(item: any): string {
  //   if (item.startDate) {
  //     const today = new Date();
  //     const startDate = new Date(item.startDate);

  //     const diffTime = startDate.getTime() - today.getTime();
  //     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  //     if (diffDays > 0) {
  //       return `${diffDays} Day${diffDays > 1 ? 's' : ''}`;
  //     } else {
  //       return 'Đã diễn ra';
  //     }
  //   } else {
  //     return '';
  //   }
  // }

  calculateDaysLeft(item: any): string {
  if (item.startDate && item.startTime && item.endTime) {
    const now = new Date();

    // Tạo bản copy ngày sự kiện (để gộp với giờ)
    const startDateTime = new Date(item.startDate);
    const endDateTime = new Date(item.startDate);

    // Nếu startTime là kiểu ISO (vd: 1970-01-01T09:50:00Z)
    const startT = new Date(item.startTime);
    const endT = new Date(item.endTime);

    // Gộp giờ từ startTime/endTime vào cùng ngày của startDate
    startDateTime.setHours(startT.getHours(), startT.getMinutes(), startT.getSeconds(), 0);
    endDateTime.setHours(endT.getHours(), endT.getMinutes(), endT.getSeconds(), 0);

    // Tính khoảng cách ngày
    const diffTime = startDateTime.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // 🚦 Xác định trạng thái sự kiện
    if (now < startDateTime) {
      if (diffDays < 1) return 'Sắp diễn ra';
      return `Còn ${diffDays} ngày`;
    } else if (now >= startDateTime && now <= endDateTime) {
      return 'Đang diễn ra';
    } else {
      return 'Đã diễn ra';
    }
  }

  return '';
}

}
