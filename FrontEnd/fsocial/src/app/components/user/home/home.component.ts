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

  isHome: Boolean = false;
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
        this.isHome = nav.urlAfterRedirects.includes('/feed') || nav.urlAfterRedirects.includes('/allpeople');    
      });
   }
}
