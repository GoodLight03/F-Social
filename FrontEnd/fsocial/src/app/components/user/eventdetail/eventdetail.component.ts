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
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-eventdetail',
  templateUrl: './eventdetail.component.html',
  styleUrl: './eventdetail.component.css'
})
export class EventdetailComponent implements OnInit {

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
    private notificationCallApiService: NotificationCallApiService,
    private sanitizer: DomSanitizer,
  ) {

  }

  id: number = 0;
  mapUrl: SafeResourceUrl = '';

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

        this.registerFormF = res;
        this.calculateDaysLeft();

        this.getRelationship();

        if (this.registerFormF?.address) {
          this.getMapUrl(this.registerFormF.address);
        }

      }, error: err => {
        console.log(err);
      }
    })
  }

  daysLeftText: string = '';

  calculateDaysLeft() {
    if (this.registerFormF.startDate) {
      const today = new Date();
      const startDate = new Date(this.registerFormF.startDate);

      const diffTime = startDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
        this.daysLeftText = `${diffDays} Day${diffDays > 1 ? 's' : ''}`;
      } else {
        this.daysLeftText = 'Đã diễn ra';
      }
    } else {
      this.daysLeftText = '';
    }

  }

  getMapUrl(address: string) {
    if (!address) return;

    const encodedAddress = encodeURIComponent(address + ', Việt Nam');
    const url = `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  relationship = ''
  idre='';
  getRelationship() {
    this.relationshipService.get(this.storageService.getUser().id, this.id).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.idre = (res as any).id;
        console.log(this.relationship);
      }, error: err => {
        console.log(err);
      }
    })
  }

  joinEvent() {
    this.relationshipService.createv(this.storageService.getUser().id,this.id,'THAM_GIA_EVENT').subscribe({
      next: res => {
        this.notificationService.success('Đã tham gia');
        console.log(res);
        this.getPageById();
      }, error: err => {
        console.log(err);
      }
    })
  }

  cancelJoinEvent() {
    this.relationshipService.deletev(this.idre).subscribe({
      next: res => {
        this.notificationService.success('Đã bỏ tham gia');
        console.log(res);
        this.getPageById();
      }, error: err => {
        console.log(err);
      }
    })
  }

}
