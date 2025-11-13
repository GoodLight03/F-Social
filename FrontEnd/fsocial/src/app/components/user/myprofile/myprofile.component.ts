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
  selector: 'app-myprofile',
  templateUrl: './myprofile.component.html',
  styleUrl: './myprofile.component.css'
})
export class MyprofileComponent implements OnInit {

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

  userInfo: any;

  ngOnInit(): void {
    // const data = window.sessionStorage.getItem("inforpage");
    // if (data) {
    //   this.userInfo = JSON.parse(data); // convert string → object
    //   console.log('UserInfo parsed:', this.userInfo);
    // }

    this.id = this.route.snapshot.params['id'];
    this.getPageById();
    if (this.myself == false) {
      this.getRelationship();
    }
    console.log(this.myself);
  }

  showFormF() {
    this.displayFormF = true;
    this.registerForm.username = '';

  }

  onSubmitF(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

  registerFormP: any;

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
        this.registerFormP = res;
        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
  }


  getRelationship() {
    this.relationshipService.get(this.storageService.getUser().id, this.id).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.follower = (res as any).follow;
        this.idRe = (res as any).id;

        if (this.relationship == 'CHAN') {
          this.blocked = true;
          //this.notificationService.error('Bạn không thể truy cập!');
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 2000);
        }
        console.log("XinCheo:" + this.follower);

        console.log("XinCheo:" + this.name);
      }, error: err => {
        console.log(err);
      }
    })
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

  // validateTime() {
  //   this.timeError = '';
  //   if (!this.registerForm.startDate || !this.registerForm.startTime || !this.registerForm.endTime) return;

  //   const start = new Date(`${this.registerForm.startDate}T${this.registerForm.startTime}`);
  //   const end = new Date(`${this.registerForm.startDate}T${this.registerForm.endTime}`);

  //   if (start > end) {
  //     this.timeError = 'Thời gian bắt đầu không được sau thời gian kết thúc';
  //   }
  // }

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

  report() {
    this.notificationCallApiService.createNotification(-1, this.name + '[' + this.storageService.getUser().username + ']' + '/bị báo cáo với nội dung:' + this.registerFormF.name, this.id, 'BAO_CAO_TKHOAN').subscribe({
      next: res => {
        this.notificationService.success('Đã báo cáo tài khoản!')
        this.displayFormF = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  follow(follow: boolean) {
    this.relationshipService.follow(this.idRe, this.storageService.getUser().id, this.id, follow).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.follower = (res as any).follow;

        if (follow) {
          this.notificationService.success('Đã theo dõi');
        } else {
          this.notificationService.success('Đã bỏ theo dõi');
        }
        this.getPageById();
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  addMem() {
    this.chatService.addMember(this.storageService.getUser().id, this.idpageacount).subscribe({
      next: res => {
        //localStorage.setItem('pageNameSelected',this.name );
        console.log(res);
        this.router.navigate(['/mychat']);
      }, error: err => {
        console.log(err);
      }
    })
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

  showForm(): void {
    this.onUpdate = false;
    this.displayForm = true;
    this.registerForm = {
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
    this.previewAvatar = null;
    this.previewCover = null;
  }

  create(): void {
    const {
      id,
      name,
      description,
      avatar,
      coverPhoto,
      type,
      regime,
      status,
      phone,
      website,
      email,
      address,
      startDate,
      startTime,
      endTime
    } = this.registerForm;

    const formData = new FormData();
    if (name) formData.append('name', name);
    if (description) formData.append('description', description);
    if (avatar) formData.append('avatar', avatar);
    if (coverPhoto) formData.append('coverPhoto', coverPhoto);
    if (type) formData.append('type', type);
    if (regime) formData.append('regime', regime);
    if (status) formData.append('status', status);
    if (phone) formData.append('phone', phone);
    if (website) formData.append('website', website);
    if (email) formData.append('email', email);
    if (address) formData.append('address', address);
    if (startDate) formData.append('startDate', startDate ? startDate : '');
    if (startTime) formData.append('startTime', startTime ? startTime + ':00' : '');
    if (endTime) formData.append('endTime', endTime ? endTime + ':00' : '');

    // console.log('Form gửi lên:', Object.fromEntries(formData));
    this.pageservice.createPages(this.storageService.getUser().id, formData).subscribe({
      next: res => {
        this.notificationService.success('Tạo trang thành công');
        this.displayForm = false;

        const typeLower = type?.toLowerCase();

        switch (typeLower) {
          case 'event':
            this.router.navigate(['/myprofile/' + this.id + '/myevent'], {
              queryParams: { reload: true },
            }); // /event/123
            break;
          case 'group':
            this.router.navigate(['/myprofile/' + this.id + '/mygroup'], {
              queryParams: { reload: true },
            });
            break;
          case 'page':
            this.router.navigate(['/myprofile/' + this.id + '/mypage'], {
              queryParams: { reload: true },
            });
            break;
          default:
            this.router.navigate(['/profile/' + this.id]);
            break;
        }
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    });
  }

  update(): void {
    this.registerForm.idacount = this.storageService.getUser().id;
    const data = { ...this.registerForm };
    console.log(data);

    const formData = new FormData();
    formData.append('id', this.registerForm.id); //PHẢI CÓ DÒNG NÀY
    formData.append('name', this.registerForm.name || '');
    formData.append('description', this.registerForm.description || '');
    formData.append('type', this.registerForm.type || '');
    formData.append('regime', this.registerForm.regime || '');
    formData.append('status', this.registerForm.status || '');
    formData.append('phone', this.registerForm.phone || '');
    formData.append('website', this.registerForm.website || '');
    formData.append('email', this.registerForm.email || '');
    formData.append('address', this.registerForm.address || '');
    formData.append('idacount', this.registerForm.idacount);

    // if (this.registerForm.avatar) {
    //   formData.append('avatar', this.registerForm.avatar);
    // }
    // if (this.registerForm.coverPhoto) {
    //   formData.append('coverPhoto', this.registerForm.coverPhoto);
    // }

    if (this.fileAvatar) formData.append('avatar', this.fileAvatar);
    if (this.fileCover) formData.append('coverPhoto', this.fileCover);

    this.pageservice.updatePages(formData).subscribe({
      next: res => {
        this.notificationService.success('Cập nhật thành công');
        this.displayForm = false;
        this.getPageById();

        this.getPage();
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!')
      }
    });
  }

  getPage() {
    this.pageservice.getPageByType(this.storageService.getUser().id, "PROFILE").subscribe({
      next: res => {
        console.log('Login:' + JSON.stringify(res));
        window.sessionStorage.setItem("inforpage", JSON.stringify(res));

      }, error: err => {
        console.log(err);
      }
    })
  }

  onSubmit(form: any): void {
    // Validate form fields
    this.validateStartDate(); // check ngày
    this.validateTime();      // check giờ

    // Nếu có lỗi thì không submit
    if (form.invalid || this.startDateError || this.timeError) {
      console.log('Form không hợp lệ');
      this.notificationService.error('Vui lòng sửa các lỗi trước khi gửi!');
      return;
    }

    if (this.onUpdate) {
      this.update();
    } else {
      this.create();
    }
  }

  onUpdateForm(page: any): void {
    this.onUpdate = true;
    this.displayForm = true;
    //this.getPageById();
    this.registerForm = { ...page };
    console.log(this.registerForm);
    // this.previewAvatar = this.registerForm.avatar;
    // this.previewCover = this.registerForm.coverPhoto;

    // Kiểm tra nếu avatar là Base64
    if (this.registerForm.avatar?.startsWith('iVBORw0')) {
      this.previewAvatar = 'data:image/png;base64,' + this.registerForm.avatar;
    } else {
      this.previewAvatar = this.registerForm.avatar; // có thể là URL
    }

    if (this.registerForm.coverPhoto?.startsWith('iVBORw0')) {
      this.previewCover = 'data:image/png;base64,' + this.registerForm.coverPhoto;
    } else {
      this.previewCover = this.registerForm.coverPhoto; // có thể là URL
    }

    // this.previewAvatar = page.avatar;
    // this.previewCover = page.coverPhoto;


  }

  fileAvatar: File | null = null;
  fileCover: File | null = null;

  onFileChange(event: any, field: string): void {
    const file = event.target.files[0];
    if (!file) return;

    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validImageTypes.includes(file.type)) {
      this.notificationService.error('Vui lòng chọn đúng định dạng ảnh (JPG, PNG, GIF, WEBP, SVG)');
      event.target.value = ''; // reset input
      return;
    }

    if (field === 'avatar') this.fileAvatar = file;
    if (field === 'coverPhoto') this.fileCover = file;

    this.registerForm[field] = file;

    const reader = new FileReader();
    reader.onload = () => {
      if (field === 'avatar') this.previewAvatar = reader.result as string;
      if (field === 'coverPhoto') this.previewCover = reader.result as string;
    };
    reader.readAsDataURL(file);
  }


  onTypeChange(): void {
    if (this.registerForm.type !== 'EVENT') {
      this.registerForm.startDate = null;
      this.registerForm.startTime = null;
      this.registerForm.endTime = null;
    }
  }
}
