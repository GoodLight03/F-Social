import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter } from 'rxjs';
import { StorangeService } from '../../../services/storange.service';
import { PageService } from '../../../services/page.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  isHome: Boolean = false;
  isMyPage: Boolean = false;
  isMyGroup: Boolean = false;

  userInfo: any;

  constructor(
    private storange: StorangeService,
    private router: Router,
    private pageservice: PageService,
    private storageService: StorangeService
  ) {

  }

  ngOnInit() {
    //this.getPage();
    const data = window.sessionStorage.getItem("inforpage");
    if (data) {
      this.userInfo = JSON.parse(data); // ✅ convert string → object
      console.log('UserInfo parsed:', this.userInfo);
    }

    console.log(this.userInfo);
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(event => {
        const nav = event as NavigationEnd; // ép kiểu
        this.isHome = nav.urlAfterRedirects.includes('/feed') || nav.urlAfterRedirects.includes('/allpeople');
      });
  }

}
