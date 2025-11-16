import { RelationshipService } from './../../../services/relationship.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { NotificationSSEService } from '../../../services/notificationsse.service';
@Component({
  selector: 'app-friendrequest',
  templateUrl: './friendrequest.component.html',
  styleUrl: './friendrequest.component.css'
})
export class FriendrequestComponent implements OnInit {

  listPage: any;

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private messageService: MessageService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService,
    private relationshipService: RelationshipService,
    private cd : ChangeDetectorRef,
    private notificationServicesse: NotificationSSEService,
    private notificationCallApiService: NotificationCallApiService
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
      //this.getListgetListFriendByKey(this.storageService.getUser().id, keyword);
    });
    this.getProfile();
  }

  displayname = "";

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

  idMyPage = 0;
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

  getPage() {
    this.pageservice.getPagesByAccountTypeRequest(this.storageService.getUser().id,'CHO_KET_BAN').subscribe({
      next: res => {
        console.log(res);
        this.listPage = res;
      }, error: err => {
        console.log(err);
      }
    })
  }

  confirm(idPage: string,ididAC: number) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'BAN_BE').subscribe({
      next: res => {
        this.notificationService.success('Đã đồng ý kết bạn');
        console.log(res);
        //this.getPage();
         this.notificationCallApiService.createNotification(ididAC, 'Kết bạn thành công' + '/Bạn đã là bạn bè với: '+this.displayname, this.storageService.getUser().id, 'THANH_VIEN_NHOM').subscribe({
          next: res => {
            this.notificationService.success('Đã chấp nhận');
            console.log(res);
            this.getPage();
          }
        })
        this.tellingFuture(this.displayname, ididAC);
      }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  waitText = '';
  tellingFuture(name: string, id: number) {

    this.notificationServicesse.requestFortuneTeller('name', id).subscribe({
      next: waitText => {
        this.waitText = waitText.content;
        //this.getPage();
        this.cd.detectChanges();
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
}
