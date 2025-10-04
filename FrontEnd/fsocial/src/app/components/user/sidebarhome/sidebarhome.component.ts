import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { AcountService } from '../../../services/acount.service';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';

@Component({
  selector: 'app-sidebarhome',
  templateUrl: './sidebarhome.component.html',
  styleUrl: './sidebarhome.component.css'
})
export class SidebarhomeComponent implements OnInit {

  name = '';

  constructor(
    private storageService: StorangeService,
    private acountService: AcountService,
    private router: Router,
    private notificationService: NotificationService
    , private pageservice: PageService,
  ) { }
  ngOnInit(): void {
    this.name=this.storageService.getItem('displayname');
    console.log(this.name);
  }
}
