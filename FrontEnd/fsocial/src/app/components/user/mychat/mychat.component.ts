import { RelationshipService } from './../../../services/relationship.service';
import { StorangeService } from './../../../services/storange.service';
import { Component, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-mychat',
  templateUrl: './mychat.component.html',
  styleUrl: './mychat.component.css'
})
export class MychatComponent implements OnInit {

  listMember: any;
  contacts: any = [];
  conversations: Conversation[] = [];
  chatConversation!: Conversation;
  text: string = '';
  idMem: number = 0;
  user!: User;
  displayname = "";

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

  ) {

  }
  ngOnInit(): void {
    this.user = this.storangeService.getUser();
    this.getInForPage();

    this.getMem();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.search(keyword);
    });


    this.contacts = this.communitiService.getContacts();
    console.log('Contact: ' + this.contacts)

    this.conversations = this.communitiService.getConversations();
    if (!this.chatConversation) {
      this.chatConversation = this.communitiService.getChatConversation();
      console.log(this.chatConversation);
    }
    if (this.conversations.length <= 0) {

      this.communitiService.login(this.storangeService.getUser().id).subscribe({
        next: () => {

        },
        error: (error) => {
          //this.warningComponent.updateValues(error, false, false, true, false);
        }
      });;
    }
    console.log(this.conversations);
    /*this.chatConversation = this.conversations[0];*/
  }


  selectChatConversation(conversation: Conversation) {
    this.chatConversation = conversation;
    console.log('Conver select'+conversation);
    this.idMem = conversation.contact.id;
    console.log('ID Cover' + this.idMem);
    this.communitiService.selectChatConversation(conversation);
  }

  sendMessage(friendTelephone: Contact) {
    this.text = this.text.replace(/\n/g, '');
    if (this.text != '') {
      this.communitiService.sendMessage(friendTelephone.name, this.text, friendTelephone.id, this.storangeService.getUser().id, this.idMem);
      this.text = '';
    }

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
        this.updateConver(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  search(keyword: string) {
    if (!keyword || keyword.trim() === '') {
      console.log('Nha:' + keyword);
      this.getMem();
    } else {
      this.chatService.search(this.storageService.getUser().id, keyword).subscribe({
        next: res => {
          console.log(res);
          this.listMember = res;
          this.updateConver(res);


        }, error: err => {
          console.log(err);
        }
      })
    }
  }

  updateConver(res: any) {
    res.forEach((mem: any) => {
      const existingConv = this.conversations.find(c => c.contact.id === mem.id);
    console.log('trạng thái:', existingConv);

      const pageName = mem?.acount?.pages?.[0]?.name ?? mem?.name ?? 'Không rõ tên';

      const idS = existingConv ? existingConv.contact.id : mem.id;
      console.log('id giữ nguyên:', idS);

      if (existingConv) {
        existingConv.contact.name = pageName;
        existingConv.contact.nickname = mem.nickname;
        existingConv.contact.photo = mem.photo;
        existingConv.contact.telephone = mem.telephone;
        existingConv.contact.status = mem.status;
      } else {
        this.conversations.push({
          contact: {
            id: idS,
            name: pageName,
            nickname: mem.nickname,
            photo: mem.photo ?? 'assets/images/default-avatar.png',
            telephone: mem.telephone,
            status: mem.status
          },
          messages: [],
          lastMessage: '',
          viewed: true
        });
      }
    });

    this.conversations = this.conversations.filter(conv =>
      res.some((mem: any) => mem.id === conv.contact.id)
    );
  }

  delMem(idmem: number) {
    this.chatService.removeChat(idmem).subscribe({
      next: res => {
        this.notificationService.success('Xóa tin nhắn thành công');
        this.getMem();

        // 🔄 Xóa luôn cuộc hội thoại trong danh sách hiện tại
        this.conversations = this.conversations.filter(
          conv => conv.contact.id !== idmem
        );

        // Nếu đang mở cuộc hội thoại bị xóa thì đóng nó
        if (this.chatConversation && this.chatConversation.contact.id === idmem) {
          this.chatConversation = this.conversations[0] || ({} as Conversation);
        }

      }, error: err => {
        this.notificationService.error('Xóa tin nhắn thất bại');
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

  getInForPage() {
    if (this.user && Array.isArray(this.user) && this.user.length > 0) {
      this.displayname = this.user[0].name;

    } else {
      const data = window.sessionStorage.getItem("inforpage");

      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed) && parsed.length > 0) {
            console.log(parsed);

            this.displayname = parsed[0].name;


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
