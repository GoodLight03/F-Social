import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../../services/storange.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { AcountService } from '../../../../services/acount.service';
import { NotificationService } from '../../../../services/notification.service';
import { SearchService } from '../../../../services/search.service';
import { ConfirmDialogService } from '../../../../services/dialog.service';

@Component({
  selector: 'app-acount',
  templateUrl: './acount.component.html',
  styleUrl: './acount.component.css'
})
export class AcountComponent implements OnInit {
  displayForm: boolean = false;

  listAcount: any;

  lockForm: boolean = false;

  registerForm: any = {
    username: null,
    address: null,
    role: null,
  }

  selectedRole = "";

  key = null;

  lock = '';

  categoryForm: any = {
    iduser: null,
    idroom: null,
    description: null
  }

  ngOnInit(): void {
    this.getListgetListAcount();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListAcountByKey(keyword);
    });

  }

   onSubmit(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

  addRole(): void {
    if (this.selectedRole) {

      this.registerForm.role = this.selectedRole;
      console.log(this.registerForm.role);
    }
  }

  constructor(private storageService: StorangeService, private messageService: MessageService, private router: Router
    // ,private chatService: ChatfinalService
    , private acountService: AcountService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
  ) { }


  showForm() {
    this.displayForm = true;
    this.registerForm.username='';
    this.registerForm.address='';
    this.registerForm.role='';
     this.selectedRole='';
  }

  register(): void {
    const { username, address, role } = this.registerForm;
    console.log(this.registerForm);
    this.acountService.createUser(username, address, role).subscribe({
      next: res => {
        this.notificationService.success('Đăng ký thành công')
        this.displayForm = false;
        this.getListgetListAcount();
      }, error: err => {
         this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    })
  }

  getListgetListAcount() {
    this.acountService.getListUserAll().subscribe({
      next: res => {
        this.listAcount = res;
        console.log(res);
      }, error: err => {
         this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  getRoleName(role: string): string {
  switch (role) {
    case 'ROLE_SCHOOL':
      return 'Quản trị viên';
    case 'ROLE_FACULTY':
      return 'Khoa';
    case 'ROLE_LECTURER':
      return 'Giảng viên';
    case 'ROLE_STUDENT':
      return 'Sinh viên';
    default:
      return role; // fallback nếu có role lạ
  }
}


  getListgetListAcountByKey(key: String) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getListgetListAcount();
    } else {
    this.acountService.getListUserAllByKey(key).subscribe({
      next: res => {
        this.listAcount = res;
        console.log(res);
      }, error: err => {
         this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })}
  }

  lockAcount(id: Number,enabled:Boolean) {
    this.lock=!enabled ? 'Khóa' : 'Mở';
    const action = enabled ? 'Khóa' : 'Mở';
    this.acountService.lockAcount(id, enabled).subscribe({
      next: res => {
        this.getListgetListAcount();
        this.notificationService.success(`${this.lock} thành công`)
        this.lockForm = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  lockAccounts(category: any) {
     const action = category.enabled ? 'Khóa' : 'Mở';
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>${action} tài khoản ${category.username}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log('Khóa account với id:', category.id);
        this.lockAcount(category.id,!category.enabled);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

}
