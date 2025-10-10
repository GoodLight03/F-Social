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
  selector: 'app-blockpeople',
  templateUrl: './blockpeople.component.html',
  styleUrl: './blockpeople.component.css'
})
export class BlockpeopleComponent implements OnInit {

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
    , private dialogService: ConfirmDialogService,
    private communitiService: CommunitiService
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
    this.pageservice.getPagesByAccountTypeccountTypeBlocck(this.storageService.getUser().id,'CHAN').subscribe({
      next: res => {
        console.log(res);
        this.listPage = res;
      }, error: err => {
        console.log(err);
      }
    })
  }

  unblock(idPage: string) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'BAN_BE').subscribe({
      next: res => {
        this.notificationService.success('Đã bỏ chặn thành công');
        console.log(res);
        this.getPage();
      }, error: err => {
        this.notificationService.error('Đã bỏ chặn thất bại');
      }
    })
  }

  unblockComfim(category: any) {
    console.log(category.id)
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>Bỏ Chặn ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {     
        this.unblock(category.id);
      } else {
        
      }
    });
  }

  delete(idPage: string) {
    this.relationshipService.delete(this.storageService.getUser().id, idPage).subscribe({
      next: res => {
        this.notificationService.success('Đã xóa bạn bè');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

}
