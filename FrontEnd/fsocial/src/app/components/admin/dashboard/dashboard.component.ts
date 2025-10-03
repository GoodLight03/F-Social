import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { AcountService } from '../../../services/acount.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  authModal: boolean = true;
  isLoggedIn = false;
  name = "";
  role = "";

  keyword = '';
  @Output() search = new EventEmitter<string>();




  constructor(
    private authService: AuthService,
    private storageService: StorangeService,
    private acountService: AcountService,
    private router: Router,
    private notificationService: NotificationService,
    private searchService: SearchService
  ) {

  }

  onSearch(event: Event) {
    const keyword = (event.target as HTMLInputElement).value;
    this.searchService.setKeyword(keyword);
  }

  onSubmit() {
    // console.log('Key:', this.keyword);
    // if (!this.keyword) {
    //   console.log('Vui lòng nhập từ khóa'); // hoặc show message trên UI
    //   return;
    // } else {
    //   if (this.keyword?.trim()) {
    //     this.searchService.submitKeyword(this.keyword);
    //   }
    // }

    this.searchService.submitKeyword(this.keyword);
  }

  ngOnInit(): void {

    this.name = this.storageService.getUser().username;
    console.log(this.name);
    this.role = this.storageService.getUser().roles[0];
    console.log(this.role);

  }

  logout(): void {
    this.acountService.updatejoin(this.name, true).subscribe({
      next: (res) => {
        this.notificationService.success('Đăng xuất thành công!');
        this.storageService.clean();
        window.sessionStorage.setItem("userdetails", "");
        window.sessionStorage.setItem("XSRF-TOKEN", "");
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.notificationService.error('Đăng xuất thất bại ');
      }
    });
  }

}
