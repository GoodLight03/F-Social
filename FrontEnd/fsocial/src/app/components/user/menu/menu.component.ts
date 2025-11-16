import { NotificationSSEService } from '../../../services/notificationsse.service';
import { NotificationCallApiService } from './../../../services/notificationcallapi.service';
import { ChangeDetectorRef, Component, EventEmitter, Input, NgZone, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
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
import { Notificationsse } from '../../../models/notification.model';
import { NotificationStateService } from '../../../models/notificationstate';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',

})
export class MenuComponent
  implements OnInit {
  authModal: boolean = true;
  isLoggedIn = false;
  name = "";
  displayname = "";
  role = "";

  idMyPage = 0;

  keyword = '';

  listMember: any;
  contacts: any = [];
  conversations: Conversation[] = [];
  chatConversation!: Conversation;
  text: string = '';
  idMem: number = 0;
  users!: User;
  idConselect: number = 0;

  countChat = 0;

  listNoti: any;
  countNoti = 0;
  unreadCount = 0;

  notifications: Notificationsse[] = [];

  @Output() search = new EventEmitter<string>();

  @Input() user: any;

  private eventSource?: EventSource;

  constructor(
    private zone: NgZone,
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
    private notificationServicesse: NotificationSSEService,
    private cd: ChangeDetectorRef,
    private notificationStateService: NotificationStateService
  ) {
  }


  ngOnInit(): void {

    this.getInForPage();


    // setInterval(() => {
    //   this.getPage();
    // }, 100000);

    //this.startListening();
    const userId = this.storageService.getUser().id;
    console.log(userId + 'SR')

    this.getPage();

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


    this.name = this.storageService.getUser().username;
    console.log(this.name);
    this.role = this.storageService.getUser().roles[0];
    console.log(this.role);

    this.contacts = this.communitiService.getContacts();
    console.log('Contact: ' + this.contacts)

    this.conversations = this.communitiService.getConversations();
    if (!this.chatConversation) {
      this.chatConversation = this.communitiService.getChatConversation();
      console.log(this.chatConversation);
    }
    if (this.conversations.length <= 0) {

      this.communitiService.login(this.storageService.getUser().id).subscribe({
        next: () => {

        },
        error: (error) => {
          //this.warningComponent.updateValues(error, false, false, true, false);
        }
      });;
    }

    this.communitiService.getTotalUnread().subscribe(total => {
      this.countChat = total;
      console.log('Total unread in component:', this.countChat);
    });

    // this.loadNotifications();
    // this.subscribeToNotifications();

    this.getProfile();
  }

  avt = '';
  getProfile() {
    this.pageservice.profile(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.avt = res.avatar;
        this.displayname=res.name;
        this.idMyPage=res.id;
      }, error: err => {
        console.log(err);
      }
    })
  }


  updateUnreadCount() {
    this.unreadCount = this.notifications.filter(n => !n.read).length;
  }

  showNotificationToast(notification: Notificationsse) {
    console.log('New notification:', notification);
  }




  splitContent(content: string): { name: string, message: string } {
    const parts = content.split('/');
    return {
      name: parts[0]?.trim() || '',
      message: parts[1]?.trim() || ''
    };
  }

  confirm(idPage: string, id: number) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'BAN_BE').subscribe({
      next: res => {
        this.notificationService.success('Đã đồng ý kết bạn');
        console.log(res);
        this.deleteNotifi(id);
      }, error: err => {
        console.log(err);
      }
    })
  }

  delete(idPage: string, id: number) {
    this.relationshipService.delete(this.storageService.getUser().id, idPage).subscribe({
      next: res => {
        this.notificationService.success('Đã từ chối kết bạn');
        console.log(res);
        this.deleteNotifi(id);
      }, error: err => {
        console.log(err);
      }
    })
  }

  deleteNotifi(id: number) {
    this.notificationCallApiService.deleteNotification(id).subscribe({
      next: res => {
        this.getPage();
      }
    })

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

  onSubmit() {
    this.searchService.submitKeyword(this.keyword);
  }

  logout(): void {
    this.acountService.updatejoin(this.name, true).subscribe({
      next: (res) => {
        this.notificationService.success('Đăng xuất thành công!');
        this.communitiService.logout();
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

  getPage() {
    console.log('Dang chay......')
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



  getInForPage() {
    if (this.user && Array.isArray(this.user) && this.user.length > 0) {
      this.displayname = this.user[0].name;
      this.idMyPage = this.user[0].id;

    } else {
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




}
