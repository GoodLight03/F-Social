import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter } from 'rxjs';
import { StorangeService } from '../../../services/storange.service';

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
    private storange: StorangeService,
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
       
        this.isMyGroup=nav.urlAfterRedirects.includes('/mygroup');
        if(this.isMyGroup){
          this.isFriend=false;
        }
        
      
      });
  }
}
