import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { StorangeService } from '../../../services/storange.service';

@Component({
  selector: 'app-community',
  templateUrl: './community.component.html',
  styleUrl: './community.component.css'
})
export class CommunityComponent implements OnInit {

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
        filter((event): event is NavigationEnd => event instanceof NavigationEnd)
      )
      .subscribe((event) => {

        this.isMyPage = event.urlAfterRedirects.startsWith('/community/mypage');

        console.log('people: ' + this.isMyPage);

      });
  }
}
