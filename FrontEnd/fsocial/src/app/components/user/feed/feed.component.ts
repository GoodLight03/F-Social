import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { PageService } from '../../../services/page.service';
import { StorangeService } from '../../../services/storange.service';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationService } from '../../../services/notification.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { ShareDataService } from '../../../services/share-data.service';
import { User } from '../../../models/user';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css'
})
export class FeedComponent implements AfterViewInit, OnDestroy, OnInit {
  isFavorite: boolean = false;
  showComment: boolean = false;

  listMember: Conversation[] = [];
  contacts: any = [];
  conversations: Conversation[] = [];
  chatConversation!: Conversation;
  user!: User;
  listPage: any;
  countRequest = 0;

  constructor(private router: Router,
    private pageservice: PageService,
    private storageService: StorangeService,
    private relationshipService: RelationshipService,
    private notificationService: NotificationService,
    private communitiService: CommunitiService,
    private shareData: ShareDataService
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        // Dọn dẹp modal/backdrop nếu còn sót
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
      }
    });
  }
  ngOnInit(): void {
    this.user = this.storageService.getUser();
    this.getPage();
    // setInterval(() => {
    //   this.getPage();
    // }, 1000);

    this.communitiService.logout();

    this.communitiService.getContactS().subscribe(contacts => {
      this.contacts = contacts;
    });

    this.communitiService.getConversationS().subscribe(convs => {
      this.conversations = convs;
      this.listMember = [...convs];
    });


    console.log(this.conversations);
  }

  ngAfterViewInit() {
    // Mỗi khi mở modal, lắng nghe sự kiện đóng để đảm bảo backdrop được xóa
    document.addEventListener('hidden.bs.modal', this.removeBackdrop);
  }

  ngOnDestroy() {
    // Khi component bị hủy, xóa luôn backdrop còn sót
    this.removeBackdrop();
    document.removeEventListener('hidden.bs.modal', this.removeBackdrop);
  }

  visibleGoLive = false;
  content = '';

  openModal() {
    this.visibleGoLive = true;
  }

  closeModal(event: MouseEvent) {
    // nếu click ra ngoài thì đóng modal
    if ((event.target as HTMLElement).classList.contains('custom-modal-overlay')) {
      this.visibleGoLive = false;
    }
  }

  submitPost() {
    console.log('Đăng bài:', this.content);
    this.visibleGoLive = false;
  }


  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
  }

  openGoLive() {
    this.visibleGoLive = true;
  }

  goLive() {
    // Xử lý khi nhấn Go Live
    console.log('Going live...');
    this.visibleGoLive = false;
  }
  posts = [
    { id: 1, title: 'Bài viết 1', content: 'Nội dung bài viết 1' },
    { id: 2, title: 'Bài viết 2', content: 'Nội dung bài viết 2' },
    { id: 3, title: 'Bài viết 3', content: 'Nội dung bài viết 3' }
  ];

  // ID của bài viết đang hiển thị comment
  activePostId: number | null = null;

  displayForm: boolean = false;

  isShowing = false;

  showForm() {
    this.displayForm = true;
    requestAnimationFrame(() => {
      this.isShowing = true;
    });
  }

  closeForm() {
    this.isShowing = false;
    setTimeout(() => {
      this.displayForm = false;
    }, 300);
  }


  toggleComment(postId: number) {

    this.activePostId = this.activePostId === postId ? null : postId;
  }

  active() {
    this.activePostId = 1;
  }

  getPage() {
    this.pageservice.getPagesByAccountTypeRequest(this.storageService.getUser().id, 'CHO_KET_BAN').subscribe({
      next: res => {
        //console.log(res);
        this.countRequest = res.length;
        this.listPage = res.length > 2 ? res.slice(0, 2) : res;
      }, error: err => {
        console.log(err);
      }
    })
  }

  private removeBackdrop = () => {
    document.querySelectorAll('.modal-backdrop').forEach(e => e.remove());
    document.body.classList.remove('modal-open');
  };

  confirm(idPage: string) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'BAN_BE').subscribe({
      next: res => {
        this.notificationService.success('Đã đồng ý kết bạn');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  delete(idPage: string) {
    this.relationshipService.delete(this.storageService.getUser().id, idPage).subscribe({
      next: res => {
        this.notificationService.success('Đã từ chối kết bạn');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  sendData(conversation: Conversation) {
    console.log(conversation);
    localStorage.setItem('conversation', JSON.stringify(conversation));
    console.log('conversation' + localStorage.getItem('conversation'));
    setTimeout(() => this.router.navigate(['/mychat']), 50);
    //this.router.navigate(['/mychat']);
  }

}
