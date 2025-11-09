import { RelationshipService } from './../../../services/relationship.service';
import { StorangeService } from './../../../services/storange.service';
import { Component, OnInit } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { ChatService } from '../../../services/chat.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';

@Component({
  selector: 'app-updatepage',
  templateUrl: './updatepage.component.html',
  styleUrl: './updatepage.component.css',
})
export class UpdatepageComponent implements OnInit {

  listStudent: any;

  name = '';

  idpageacount = '';

  idaccountlogin = '';

  id: number = 0;

  idRe: number = 0;

  relationship = null;

  myself: boolean = false;

  follower: boolean = false;

  blocked: boolean = false;

  registerFormF: any = {
    name: null
  }

  displayFormF: boolean = false;

  displayForm: boolean = false;

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();
    console.log(this.myself);

  }

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);
        if (res.acount.id == this.storageService.getUser().id) {
          this.myself = true;
          console.log(this.myself);
        }
        this.name = res.name;
        this.idpageacount = res.acount.id;
        this.idaccountlogin = this.storageService.getUser().id;
        this.registerForm = res;

        this.regimeValue = res.regime || 'PUBLIC';

        // --- Format ngày & giờ để hiện đúng trong input ---
        if (this.registerForm.startDate) {
          const date = new Date(this.registerForm.startDate);
          this.registerForm.startDate = date.toISOString().split('T')[0]; // yyyy-MM-dd
        }

        if (this.registerForm.startTime) {
          this.registerForm.startTime = this.extractTime(this.registerForm.startTime);
        }
        if (this.registerForm.endTime) {
          this.registerForm.endTime = this.extractTime(this.registerForm.endTime);
        }

        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }

  extractTime(dateStr: string): string {
    if (!dateStr) return '';
    const match = dateStr.match(/\d{2}:\d{2}(:\d{2})?/);
    return match ? match[0].substring(0, 5) : ''; // => "HH:mm"
  }

  onUpdate: boolean = false;
  listPage: any;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
    avatar: null,
    coverPhoto: null,
    createDate: null,
    type: 'PAGE',
    regime: 'PUBLIC',
    status: 'ACTIVE',
    phone: null,
    website: null,
    email: null,
    address: null,
    startDate: null,
    startTime: null,
    endTime: null,
    idacount: null
  };

  previewAvatar: string | null = null;
  previewCover: string | null = null;

  newAvatarFile: File | null = null;
  newCoverFile: File | null = null;

  onFileChange(event: any, field: string): void {
    const file = event.target.files[0];
    if (!file) return;

    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validImageTypes.includes(file.type)) {
      this.notificationService.error('Vui lòng chọn đúng định dạng ảnh (JPG, PNG, GIF, WEBP, SVG)');
      event.target.value = ''; // reset input
      return;
    }

    this.registerForm[field] = file;

    const reader = new FileReader();
    // reader.onload = () => {
    //   if (field === 'avatar') this.previewAvatar = reader.result as string;
    //   if (field === 'coverPhoto') this.previewCover = reader.result as string;
    // };

    reader.onload = () => {
      if (field === 'avatar') {
        this.previewAvatar = reader.result as string;
        this.newAvatarFile = file; // lưu file thật
      }
      if (field === 'coverPhoto') {
        this.previewCover = reader.result as string;
        this.newCoverFile = file;
      }
    };


    reader.readAsDataURL(file);
  }

  update(): void {
    console.log(' Regime hiện tại trong registerForm:', this.registerForm.regime);

    this.validateStartDate(); // check ngày
    this.validateTime();      // check giờ

    // Nếu có lỗi thì không submit
    if (this.startDateError || this.timeError) {
      console.log('Form không hợp lệ');
      this.notificationService.error('Vui lòng sửa các lỗi trước khi gửi!');
      return;
    }

    this.registerForm.idacount = this.storageService.getUser().id;
    const data = { ...this.registerForm };
    console.log(data);



    const formData = new FormData();
    formData.append('id', this.registerForm.id); //  PHẢI CÓ DÒNG NÀY
    formData.append('name', this.registerForm.name || '');
    formData.append('description', this.registerForm.description || '');
    formData.append('type', this.registerForm.type || '');
    //formData.append('regime', this.selectF || '');
    formData.append('regime', this.registerForm.regime || '');
    formData.append('status', this.registerForm.status || '');
    formData.append('phone', this.registerForm.phone || '');
    formData.append('website', this.registerForm.website || '');
    formData.append('email', this.registerForm.email || '');
    formData.append('address', this.registerForm.address || '');
    formData.append('idacount', this.registerForm.idacount);
    if (this.registerForm.startDate) formData.append('startDate', this.registerForm.startDate ? this.registerForm.startDate : '');
    if (this.registerForm.startTime) formData.append('startTime', this.registerForm.startTime ? this.registerForm.startTime + ':00' : '');
    if (this.registerForm.endTime) formData.append('endTime', this.registerForm.endTime ? this.registerForm.endTime + ':00' : '');
    if (this.newAvatarFile) {
      formData.append('avatar', this.newAvatarFile);
    }
    if (this.newCoverFile) {
      formData.append('coverPhoto', this.newCoverFile);
    }

    this.pageservice.updatePages(formData).subscribe({
      next: res => {
        this.notificationService.success('Cập nhật thành công');
        this.displayForm = false;
        this.newAvatarFile = null;
        this.newCoverFile = null;
        this.getPageById();
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    });
  }

  startDateError: string = '';
  timeError: string = '';

  validateStartDate() {
    if (!this.registerForm.startDate) {
      this.startDateError = '';
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0); // set giờ về 0 để so sánh chỉ ngày
    const startDate = new Date(this.registerForm.startDate);

    if (startDate.getTime() < today.getTime()) {
      this.startDateError = 'Ngày bắt đầu không được trước ngày hiện tại';
    } else {
      this.startDateError = '';
    }

    this.validateTime();
  }

  validateTime() {
    this.timeError = '';
    const { startDate, startTime, endTime } = this.registerForm;

    if (!startDate || !startTime || !endTime) return;

    const start = this.combineDateAndTime(startDate, startTime);
    const end = this.combineDateAndTime(startDate, endTime);

    if (start > end) {
      this.timeError = 'Thời gian bắt đầu không được sau thời gian kết thúc';
    }
  }

  regimeValue: string = 'PUBLIC';

  testRegimeValue: string = 'PUBLIC';

// Hàm đổi trạng thái
toggleRegime() {
  // Đổi giá trị thật
  this.regimeValue = this.regimeValue === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC';
  
  // Đồng bộ vào registerForm
  this.registerForm.regime = this.regimeValue;

  console.log('regimeValue (thật):', this.regimeValue);
  console.log('registerForm.regime:', this.registerForm.regime);
}

// Hàm khi dropdown thay đổi
onRegimeChange(value: string) {
  this.regimeValue = value;
  this.registerForm.regime = value;
  console.log('Dropdown thay đổi thành:', value);
}


  //  Hàm gộp ngày + giờ (xử lý AM/PM)
  combineDateAndTime(dateStr: string, timeStr: string): Date {
    const date = new Date(dateStr);
    let [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    date.setHours(hours, minutes, 0, 0);
    return date;
  }

}
