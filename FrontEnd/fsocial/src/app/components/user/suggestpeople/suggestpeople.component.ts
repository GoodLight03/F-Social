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
  selector: 'app-suggestpeople',
  templateUrl: './suggestpeople.component.html',
  styleUrl: './suggestpeople.component.css'
})
export class SuggestpeopleComponent implements OnInit {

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
      this.getListgetListFriendByKey(this.storageService.getUser().id, keyword);
    });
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
          console.log(err);
        }
      })
    }
  }

  getPage() {
    this.pageservice.getPageSuggest(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.listPage = res;
      }, error: err => {
        console.log(err);
      }
    })
  }

  requirFriend(idPage: string) {
    this.relationshipService.create(this.storageService.getUser().id, idPage, 'CHO_KET_BAN').subscribe({
      next: res => {
        this.notificationService.success('Gửi kết bạn thành công!');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

}
