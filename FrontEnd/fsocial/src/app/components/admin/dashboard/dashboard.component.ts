import { ChangeDetectorRef, Component, EventEmitter, NgZone, OnInit, Output } from '@angular/core';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { AcountService } from '../../../services/acount.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { NotificationSSEService } from '../../../services/notificationsse.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  authModal: boolean = true;
  isLoggedIn = false;
  name = "";
  role = "";

  listNoti: any;
  countNoti = 0;

  keyword = '';
  @Output() search = new EventEmitter<string>();

  constructor(
    private authService: AuthService,
    private storageService: StorangeService,
    private acountService: AcountService,
    private router: Router,
    private notificationService: NotificationService,
    private notificationCallApiService: NotificationCallApiService,
    private searchService: SearchService,
    private zone: NgZone,
    private notificationServicesse: NotificationSSEService,
    private cd: ChangeDetectorRef
  ) {

  }

  onSearch(event: Event) {
    const keyword = (event.target as HTMLInputElement).value;
    this.searchService.setKeyword(keyword);
  }

  onSubmit() {
    // console.log('Key:', this.keyword);
    // if (!this.keyword) {
    //   console.log('Vui lòng nhập từ khóa'); // hoặc show message trên UI
    //   return;
    // } else {
    //   if (this.keyword?.trim()) {
    //     this.searchService.submitKeyword(this.keyword);
    //   }
    // }

    this.searchService.submitKeyword(this.keyword);
  }

  ngOnInit(): void {

    this.name = this.storageService.getUser().username;
    console.log(this.name);
    this.role = this.storageService.getUser().roles[0];
    console.log(this.role);

    this.getPage();

    const userId = this.storageService.getUser().id;

    this.notificationServicesse.subscribeToFortuneTeller(userId).subscribe({
      next: (fortune) => {
        console.log(' Nhận SSE mới:', fortune);

        // this.notificationCallApiService.getListNotificationUnseen(this.storageService.getUser().id).subscribe({
        //   next: res => {
        //     //console.log(res);
        //     this.countNoti = res.length;
        //     const reversed = [...res].reverse();
        //     this.listNoti = reversed.length > 5 ? reversed.slice(0, 5) : reversed;
        //   }, error: err => {
        //     console.log(err);
        //   }
        // })
        this.zone.run(() => { // ✅ Bọc toàn bộ update trong zone
          this.notificationCallApiService.getListNotificationUnseen(this.storageService.getUser().id).subscribe({
            next: res => {
              this.countNoti = res.length;
              const reversed = [...res].reverse();
              this.listNoti = reversed.length > 5 ? reversed.slice(0, 5) : reversed;
              this.cd.detectChanges(); // ép Angular cập nhật
            },
            error: err => console.log(err)
          });
        });
      },
      error: (err) => console.error(' SSE error:', err)
    });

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

  logout(): void {
    this.acountService.updatejoin(this.name, true).subscribe({
      next: (res) => {
        this.notificationService.success('Đăng xuất thành công!');
        this.storageService.clean();
        window.sessionStorage.setItem("userdetails", "");
        window.sessionStorage.setItem("XSRF-TOKEN", "");
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.notificationService.error('Đăng xuất thất bại ');
      }
    });
  }

  truncate(text: string, limit: number): string {
    if (!text) return '';
    return text.length > limit ? text.substring(0, limit) + '...' : text;
  }

  getPage() {
    this.notificationCallApiService.getListNotificationUnseen(this.storageService.getUser().id).subscribe({
      next: res => {
        //console.log(res);
        this.countNoti = res.length;
        const reversed = [...res].reverse();
        this.listNoti = reversed.length > 5 ? reversed.slice(0, 5) : reversed;
      }, error: err => {
        console.log(err);
      }
    })
  }

}
