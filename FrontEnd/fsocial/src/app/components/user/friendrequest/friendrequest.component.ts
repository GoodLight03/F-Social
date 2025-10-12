import { RelationshipService } from './../../../services/relationship.service';
import { Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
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
    private relationshipService: RelationshipService
  ) {

  }
  ngOnInit(): void {
    this.getPage();
    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      //this.getListgetListFriendByKey(this.storageService.getUser().id, keyword);
    });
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

  confirm(idPage: string) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'BAN_BE').subscribe({
      next: res => {
        this.notificationService.success('Đã đồng ý kết bạn');
        console.log(res);
        this.getPage();
      }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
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
