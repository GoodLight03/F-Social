import { Component, Input, OnInit } from '@angular/core';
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
  selector: 'app-sidebarpage',
  templateUrl: './sidebarpage.component.html',
  styleUrl: './sidebarpage.component.css'
})
export class SidebarpageComponent implements OnInit{
  onPage = true;
   @Input() pageType!: 'PAGE' | 'GROUP' | 'EVENT' | null;
  
  @Input() pageId!: number;

  
    constructor(private storageService: StorangeService,
      private chatService: ChatService
      , private notificationService: NotificationService
      , private searchService: SearchService
      , private dialogService: ConfirmDialogService
      , private storangeService: StorangeService
      , private pageservice: PageService
      , private router: Router,
      private route: ActivatedRoute,
      private relationshipService: RelationshipService,
      private notificationCallApiService: NotificationCallApiService
    ) {
  
    }
  
   ngOnInit(): void {
    this.onPage=false;
    this.getPageById();
  }
  
  registerFormF: any

  getPageById() {
    this.pageservice.getPageById(this.pageId).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);
    
        this.registerFormF=res;
      }, error: err => {
        console.log(err);
      }
    })
  }
}
