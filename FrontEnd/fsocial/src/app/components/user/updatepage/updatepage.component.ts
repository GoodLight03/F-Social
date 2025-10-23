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
  styleUrl: './updatepage.component.css'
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
        console.log("XinCheo:" + this.name);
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
    this.registerForm.idacount = this.storageService.getUser().id;
    const data = { ...this.registerForm };
    console.log(data);

    const formData = new FormData();
    formData.append('id', this.registerForm.id); // ⚠️ PHẢI CÓ DÒNG NÀY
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
}
