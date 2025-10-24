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
  selector: 'app-group',
  templateUrl: './group.component.html',
  styleUrl: './group.component.css'
})
export class GroupComponent implements OnInit {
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
      this.getListgetListFriendByKey(this.storageService.getUser().id, 'GROUP', keyword);
    });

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

  listPage: any;

  getListgetListPage() {
    this.pageservice.getPageByTypeForMe(this.storageService.getUser().id, 'GROUP').subscribe({
      next: res => {
        this.listPage = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

  joinGroup(item: any) {
    this.relationshipService.createv(this.storageService.getUser().id,item.id,'THANH_VIEN_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Đã tham gia');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  requestJoinGroup(item: any) {
    this.relationshipService.createv(this.storageService.getUser().id,item.id,'CHO_DUYET_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Đã gửi yêu cầu');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  cancelJoinRequest(item: any) {
    this.relationshipService.deletev(item.relationship.id).subscribe({
      next: res => {
        this.notificationService.success('Đã hủy yêu cầu');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  leaveGroup(item: any) {
    this.relationshipService.deletev(item.relationship.id).subscribe({
      next: res => {
        this.notificationService.success('Đã rời nhóm');
        console.log(res);
        this.getListgetListPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

}
