import { NotificationService } from './../../../services/notification.service';
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { StorangeService } from '../../../services/storange.service';
import { AcountService } from '../../../services/acount.service';

@Component({
  selector: 'app-setting',
  templateUrl: './setting.component.html',
  styleUrl: './setting.component.css'
})
export class SettingComponent implements OnInit {

  user: any;

  displayForm: boolean = false;

  registerForm: any = {
    id: null,
    username: null,
    bankNumber: null,
    bankName: null,
    address: null,
    password: null,
    passwordnew: null,
    passwordrepeat: null
  }

  constructor(private authService: AuthService, private storageService: StorangeService,
    //private messageService: MessageService, 
    //private router: Router, 
    private notificationService: NotificationService,
    private acountService: AcountService) { }

  ngOnInit(): void {
    this.user = this.storageService.getUser();
    this.getUser();
  }


  getUser() {
    this.displayForm = false;
    this.acountService.getUserName(this.storageService.getUser().username).subscribe({
      next: res => {
        this.registerForm.id = res.id;
        this.registerForm.username = res.username;
        this.registerForm.address = res.address;
        this.registerForm.bankNumber = res.bankNumber;
        this.registerForm.bankName = res.bankName;
      }, error: err => {
        console.log(err);
      }
    })
  }

  updateProfile() {
    //this.registerForm.img = this.imgg;
    if ((this.registerForm.password || this.registerForm.passwordnew || this.registerForm.passwordrepeat) &&
      (!this.registerForm.password || !this.registerForm.passwordnew || !this.registerForm.passwordrepeat)) {
      this.notificationService.error('Nếu muốn đổi mật khẩu, vui lòng nhập đủ mật khẩu cũ, mật khẩu mới và xác nhận mật khẩu');
    } else if (this.registerForm.passwordnew && this.registerForm.passwordrepeat && this.registerForm.passwordnew !== this.registerForm.passwordrepeat) {
      this.notificationService.error('Mật khẩu mới phải khớp với mật khẩu xác nhận');
    } else if (this.registerForm.password && this.registerForm.passwordnew && this.registerForm.password === this.registerForm.passwordnew) {
      this.notificationService.error('Mật khẩu mới không được trùng với mật khẩu cũ');
    } else if (this.registerForm.passwordnew && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(this.registerForm.passwordnew)) {
      this.notificationService.error('Mật khẩu mới phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt');
    } else {
      const { id, username, address, password, passwordnew, passwordrepeat, enabled, role, bankNumber, bankName } = this.registerForm;
      console.log(this.registerForm);
      this.acountService.updateProfile(id, username, address, password, passwordnew, passwordrepeat, enabled, role, bankNumber, bankName).subscribe({
        next: res => {
          this.getUser();
          this.notificationService.success('Cập nhật thành công')
          this.registerForm.password = null;
          this.registerForm.passwordnew = null;
          this.registerForm.passwordrepeat = null;

          if (bankName?.trim() && bankNumber?.trim() && address?.trim()) {
            this.storageService.saveItem("Update", "true");
          } else {
            this.storageService.saveItem("Update", "false");
          }
        }, error: err => {
          this.notificationService.error('Mật khẩu cũ sai')
        }
      })
    }

  }
}
