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
  selector: 'app-eventdetail',
  templateUrl: './eventdetail.component.html',
  styleUrl: './eventdetail.component.css'
})
export class EventdetailComponent implements OnInit{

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

      id: number = 0;
    
     ngOnInit(): void {
      this.id = this.route.snapshot.params['id'];
      this.getPageById();
    }
    
    registerFormF: any
  
    getPageById() {
      this.pageservice.getPageById(this.id).subscribe({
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
