import { RelationshipService } from './../../../services/relationship.service';
import { StorangeService } from './../../../services/storange.service';
import { AfterViewChecked, AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { ChatService } from '../../../services/chat.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { Contact } from '../../../models/contact';
import { User } from '../../../models/user';
import { ShareDataService } from '../../../services/share-data.service';

@Component({
  selector: 'app-mychat',
  templateUrl: './mychat.component.html',
  styleUrl: './mychat.component.css'
})
export class MychatComponent implements OnInit, OnDestroy, AfterViewInit {

  listMember: Conversation[] = [];
  contacts: any = [];
  conversations: Conversation[] = [];
  chatConversation!: Conversation;
  text: string = '';
  idMem: number = 0;
  user!: User;
  displayname = "";
  idConselect: number = 0;

  totalUnread: number = 0;

  isSearching = false;

  conversationSL!: Conversation;

  userStatus: { [userId: number]: 'online' | 'offline' } = {};

  //@ViewChild('scrollMe') private scrollContainer!: ElementRef;

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private relationshipService: RelationshipService
    , private communitiService: CommunitiService
    , private shareData: ShareDataService
  ) {

  }

  private isUserScrolling = false;


  @ViewChild('scrollContainer') scrollContainer!: ElementRef;

  userInfo: any;

  ngAfterViewInit() {
    const el = this.scrollContainer.nativeElement;
    el.addEventListener('scroll', () => {
      const threshold = 50; // khoảng cách gần cuối
      const position = el.scrollTop + el.clientHeight;
      const height = el.scrollHeight;
      this.isUserScrolling = height - position > threshold;
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.scrollContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }, 100);
  }

  ngOnDestroy(): void {
    try {
      localStorage.removeItem('conversation');
    } catch (e) {
      console.warn('localStorage không khả dụng:', e);
    }
  }

  ngOnInit(): void {

    const datax = window.sessionStorage.getItem("inforpage");
    if (datax) {
      this.userInfo = JSON.parse(datax); // convert string → object
      console.log('UserInfo parsed:', this.userInfo);
    }

    this.user = this.storangeService.getUser();
    this.getInForPage();

    const data = localStorage.getItem('conversation');
    console.log('Data: ' + data);
    if (data) {
      const conversation = JSON.parse(data);
      console.log('Nhận data:', conversation);
      this.selectChatConversation(conversation);


    }


    this.communitiService.getTotalUnread().subscribe(total => {
      this.totalUnread = total;
      console.log('Total unread in component:', this.totalUnread);
    });


    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.search(keyword);
    });

    this.communitiService.logout();

    this.communitiService.getContactS().subscribe(contacts => {
      this.contacts = contacts;
    });

    this.communitiService.getConversationS().subscribe(convs => {
      this.conversations = convs;
      this.listMember = [...convs];
    });

    this.communitiService.getMessageSubject().subscribe((msg) => {
      if (!msg) return;
      this.scrollToBottom();
    });

    this.getProfile();

  }

  getProfile() {
    this.pageservice.profile(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.avt = res.avatar;
        this.displayname = res.name;
      }, error: err => {
        console.log(err);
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

    if (seconds < 60) return 'Vừa mới hoạt động';
    if (minutes < 60) return `Hoạt động ${minutes} phút trước`;
    if (hours < 24) return `Hoạt động ${hours} giờ trước`;
    if (days === 1) return 'Hoạt động hôm qua';
    if (days < 7) return `Hoạt động ${days} ngày trước`;

    // Nếu quá lâu thì trả về định dạng ngày/tháng
    return time.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  }

  selectChatConversation(conversation: Conversation) {
    this.chatConversation = conversation;
    console.log('Conver select' + this.chatConversation);
    this.idMem = conversation.contact.id;
    this.idConselect = conversation.contact.idCon;
    console.log('ID Cover' + this.idConselect);

    this.communitiService.selectChatConversation(conversation);
    this.scrollToBottom();
  }

  sendMessage(friendTelephone: Contact) {
    this.text = this.text.replace(/\n/g, '');
    console.log(friendTelephone.idCon + 'name');
    if (this.text != '' && this.text.trim() !== '') {
      this.communitiService.sendMessage(friendTelephone.idCus, this.text, friendTelephone.id, this.storangeService.getUser().id, friendTelephone.idCon, this.displayname, this.avt);
      this.text = '';

    }
    this.scrollToBottom();

  }

  mobile: boolean = false;
  desktop: boolean = true;
  chatVisibility: boolean = false;

  changeToChat() {
    if (this.mobile) {
      if (this.chatVisibility == true) {
        this.chatVisibility = false;
      }
      else {
        this.chatVisibility = true
      }
    }
  }



  getMem() {
    this.chatService.getMyChat(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.listMember = res;
        //this.updateConver(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  search(keyword: string) {
    if (!keyword || keyword.trim() === '') {
      this.isSearching = false;
      this.listMember = [...this.conversations];
    } else {
      this.isSearching = true;
      const lower = keyword.toLowerCase();
      this.listMember = this.conversations.filter(c =>
        c.contact.name?.toLowerCase().includes(lower)
      );
    }
  }

  delMem(idmem: number) {
    this.chatService.removeChat(idmem).subscribe({
      next: res => {
        this.notificationService.success('Xóa tin nhắn thành công');

        // this.conversations = this.conversations.filter(
        //   conv => conv.contact.id !== idmem
        // );
        this.communitiService.hideConversation(idmem);

        if (this.chatConversation && this.chatConversation.contact.id === idmem) {
          this.chatConversation = this.conversations[0] || ({} as Conversation);
        }

        //this.listMember = [...this.conversations];

      }, error: err => {
        this.notificationService.error('Ẩn tin nhắn thất bại');
        console.log(err);
      }
    })
  }

  removeMem(category: any) {
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>Xóa tin nhắn với ${category.contact.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {

        this.delMem(category.contact.id);
      } else {

      }
    });
  }

  avt = '';
  getInForPage() {
    if (this.user && Array.isArray(this.user) && this.user.length > 0) {
      this.displayname = this.user[0].name;
      this.avt = this.user[0].avatar;

    } else {
      const data = window.sessionStorage.getItem("inforpage");

      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed) && parsed.length > 0) {
            console.log(parsed);

            this.displayname = parsed[0].name;
            this.avt = parsed[0].avatar;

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
