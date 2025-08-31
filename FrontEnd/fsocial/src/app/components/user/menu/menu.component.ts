import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { StorangeserviceService } from '../../../services/storangeservice.service';
import { filter } from 'rxjs';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',

})
export class MenuComponent 
// implements OnInit 
{

  // isFriend: Boolean = false;
  // isMyPage: Boolean = false;
  // isMyGroup: Boolean = false;

  // constructor(
  //   private storange: StorangeserviceService,
  //   private router: Router
  // ) {

  // }

  // ngOnInit() {
  //   this.router.events
  //     .pipe(
  //       filter(event => event instanceof NavigationEnd)
  //     )
  //     .subscribe(event => {
  //       const nav = event as NavigationEnd; // ép kiểu
  //       this.isFriend = nav.urlAfterRedirects.includes('/people');
  //       if(this.isFriend){
  //         this.isMyGroup=false;
  //       }
  //       // console.log('people'+this.isFriend);
  //       // this.isHome = ['/feed', '/', '/event'].some(path =>
  //       //   nav.urlAfterRedirects.includes(path)
  //       // );
  //       this.isMyGroup=nav.urlAfterRedirects.includes('/mygroup');
  //       if(this.isMyGroup){
  //         this.isFriend=false;
  //       }
        
      
  //     });
  // }



}
