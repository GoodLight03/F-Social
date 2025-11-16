import { RelationshipService } from './../../../services/relationship.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { CommunitiService } from '../../../services/communiti.service';
import { User } from '../../../models/user';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { NotificationSSEService } from '../../../services/notificationsse.service';

@Component({
  selector: 'app-suggestpeople',
  templateUrl: './suggestpeople.component.html',
  styleUrl: './suggestpeople.component.css'
})
export class SuggestpeopleComponent implements OnInit {

  listPage: any;

  authModal: boolean = true;
  isLoggedIn = false;
  name = "";
  displayname = "";
  role = "";

  idMyPage = 0;

  users!: User;

  keyword = '';

  waitText = '';

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private messageService: MessageService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService,
    private relationshipService: RelationshipService,
    private communitiService: CommunitiService,
    private notificationCallApiService: NotificationCallApiService,
    private notificationServicesse: NotificationSSEService,
    private cd : ChangeDetectorRef
  ) {

  }
  ngOnInit(): void {
    this.getPage();
    this.getInForPage();
    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListFriendByKey(this.storageService.getUser().id, keyword);
    });

    this.getProfile();
  }

  getListgetListFriendByKey(id: number, keyword: string) {
    if (!keyword || keyword.trim() === '') {
      console.log('Nha:' + keyword);
      this.getPage();
    } else {
      this.pageservice.getListPageAllByKey(id, keyword).subscribe({
        next: res => {
          console.log(res);
          this.listPage = res;
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
    }
  }

  getProfile() {
    this.pageservice.profile(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);

        this.displayname=res.name;
        this.idMyPage=res.id;
      }, error: err => {
        console.log(err);
      }
    })
  }
  
  getPage() {
    this.pageservice.getPageSuggest(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.listPage = res;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  requirFriend(idPage: number, idAc: number, name: string) {
    this.relationshipService.create(this.storageService.getUser().id, idPage, 'CHO_KET_BAN').subscribe({
      next: res => {
        this.notificationService.success('Gửi kết bạn thành công!');
        this.notificationCallApiService.createNotification(idAc, this.displayname + '/đã gửi lời mời kết bạn với bạn', idPage, 'CHO_KET_BAN').subscribe({
          next: res => {
            this.getPage();
          }
        })
        this.tellingFuture(name,idAc);
        console.log(res);
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

   tellingFuture(name:string,id:number) {
     
      this.notificationServicesse.requestFortuneTeller('name',id).subscribe({
        next: waitText => {
          this.waitText = waitText.content;
          this.getPage();
          this.cd.detectChanges();
        }
      })
    }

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
