import { StorangeService } from './../../../services/storange.service';
import { Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { Router } from 'express';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';

@Component({
  selector: 'app-myprofile',
  templateUrl: './myprofile.component.html',
  styleUrl: './myprofile.component.css'
})
export class MyprofileComponent implements OnInit {

  listStudent: any;

  name = '';

  constructor(private storageService: StorangeService,
    private acountservice: AcountService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
  ) { }

  ngOnInit(): void {
    this.getPage();
  }

  getPage() {
    this.pageservice.getPageByType(this.storageService.getUser().id, "PROFILE").subscribe({
      next: res => {
        console.log(res);
        this.name = res[0].name;
        this.storageService.saveItem('displayname', this.name);
        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }
}
