import { Component, OnInit } from '@angular/core';
import { StorangeserviceService } from '../../../services/storangeservice.service';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  isFriend: Boolean = false;
  isMyPage: Boolean = false;
  isMyGroup: Boolean = false;

  constructor(
    private storange: StorangeserviceService,
    private router: Router
  ) {

  }

  ngOnInit() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(event => {
        const nav = event as NavigationEnd; // ép kiểu
        this.isFriend = nav.urlAfterRedirects.includes('/people') || nav.urlAfterRedirects.includes('/allpeople');
        if(this.isFriend){
          this.isMyGroup=false;
        }
        // console.log('people'+this.isFriend);
        // this.isHome = ['/feed', '/', '/event'].some(path =>
        //   nav.urlAfterRedirects.includes(path)
        // );
        this.isMyGroup=nav.urlAfterRedirects.includes('/mygroup');
        if(this.isMyGroup){
          this.isFriend=false;
        }
        
      
      });
  }
}
