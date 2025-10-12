import { RelationshipService } from './../../../services/relationship.service';
import { Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { StorangeService } from '../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { CommunitiService } from '../../../services/communiti.service';

@Component({
  selector: 'app-allpeople',
  templateUrl: './allpeople.component.html',
  styleUrl: './allpeople.component.css'
})
export class AllpeopleComponent implements OnInit {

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
    , private dialogService: ConfirmDialogService
    , private communitiService: CommunitiService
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
    this.pageservice.getPagesByAccountType(this.storageService.getUser().id,'BAN_BE').subscribe({
      next: res => {
        console.log(res);
        this.listPage = res;
      }, error: err => {
        console.log(err);
      }
    })
  }

  block(idPage: string) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'CHAN').subscribe({
      next: res => {
        this.notificationService.success('Đã chặn thành công');
        console.log(res);
        this.communitiService.logout();
        this.getPage();
      }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  blockComfim(category: any) {
    console.log(category.id)
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>Chặn ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {     
        this.block(category.id);
      } else {
        
      }
    });
  }

  delete(idPage: string) {
    this.relationshipService.delete(this.storageService.getUser().id, idPage).subscribe({
      next: res => {
        this.notificationService.success('Đã hủy kết bạn');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }
}
