import { StorangeService } from './../../../services/storange.service';
import { Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-myprofile',
  templateUrl: './myprofile.component.html',
  styleUrl: './myprofile.component.css'
})
export class MyprofileComponent implements OnInit {

  listStudent: any;

  name = '';

  idpageacount='';

  idaccountlogin='';

  id: number = 0;

  constructor(private storageService: StorangeService,
    private acountservice: AcountService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    ,private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById()
    //this.getPage();
  }

  getPage() {
    this.pageservice.getPageByType(this.storageService.getUser().id, "PROFILE").subscribe({
      next: res => {
        console.log(res);
        this.name = res[0].name;
        this.idpageacount=res[0].acount.id;
        this.idaccountlogin=this.storageService.getUser().id;
        this.storageService.saveItem('displayname', this.name);
        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        this.name = res.name;
        this.idpageacount=res.acount.id;
        this.idaccountlogin=this.storageService.getUser().id;
        this.storageService.saveItem('displayname', this.name);
        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }
}
