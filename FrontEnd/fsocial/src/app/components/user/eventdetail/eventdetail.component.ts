import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PostService } from '../../../services/post.service';
import { ReactionService } from '../../../services/reaction.service';

@Component({
  selector: 'app-eventdetail',
  templateUrl: './eventdetail.component.html',
  styleUrl: './eventdetail.component.css'
})
export class EventdetailComponent implements OnInit {

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
     private reactionService: ReactionService,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService,
    private sanitizer: DomSanitizer,
    private postService: PostService
  ) {

  }

  id: number = 0;
  mapUrl: SafeResourceUrl = '';

  idUS: number = 0;

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();

    this.idUS = this.storageService.getUser().id;

  }

  registerFormF: any

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);

        this.registerFormF = res;
        this.calculateDaysLeft();

        this.getRelationship();

        if (this.registerFormF?.address) {
          this.getMapUrl(this.registerFormF.address);
        }

        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);

      }, error: err => {
        console.log(err);
      }
    })
  }

  sharedId = 0;
  createPost() {

    const formData = new FormData();
    formData.append('title', this.registerForm.title || '');
    formData.append('content', this.registerForm.content || '');
    formData.append('pageId', this.id.toString());
    formData.append('acountId', this.storageService.getUser().id.toString());
    formData.append('topicId', this.registerForm.topicId);
    formData.append('type', this.registerForm.type || 'POST');
    formData.append('postOldId', this.sharedId.toString());

    formData.append('regime', this.registerForm.regime || 'PUBLIC');
    if (this.registerForm.img) {
      formData.append('img', this.registerForm.img);
    }

    const formObj: any = {};
    formData.forEach((value, key) => {
      formObj[key] = value;
    });
    console.log(formObj);

    this.postService.createPost(formData).subscribe({
      next: (res) => {
        this.message = ' Tạo bài đăng thành công!';
        this.posts.unshift(res);
        console.log('Tạo bài đăng:', res);
        this.displayForm = false;
        this.isShowing = false;
        this.notificationService.success(`Đăng bài thành công`);
        this.resetForm();
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }

  resetForm() {
    this.registerForm = {
      id: null,
      title: null,
      content: null,
      img: null,
      // pageId: null,
      // acountId: null,
      topicId: 0,
      type: 'POST',
      regime: 'PUBLIC'
    };
    this.previewUrl = null;
    this.fileInput.nativeElement.value = '';
  }

  previewUrl: string | ArrayBuffer | null = null;

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.registerForm.img = file; // lưu vào form để gửi về backend

      // Tạo preview bằng FileReader
      const reader = new FileReader();
      reader.onload = e => this.previewUrl = reader.result;
      reader.readAsDataURL(file);
    }
  }

  @ViewChild('fileInput') fileInput!: ElementRef;
  changeImage() {
    // khi click ảnh, kích hoạt input ẩn để chọn lại
    this.fileInput.nativeElement.click();
  }

  getPostsByPageAndAccount(pageId: number, accountId: number) {
    this.postService.getPostsByPageAndAccount(pageId, accountId).subscribe({
      next: (res) => {
        this.posts = res;
        console.log(res);
      },
      error: (err) => {
        console.log(err)
      }
    });
  }

  activePostId: number | null = null;

  displayForm: boolean = false;

  isShowing = false;

  showForm() {
    this.displayForm = true;
    requestAnimationFrame(() => {
      this.isShowing = true;
    });
  }

  closeForm() {
    this.isShowing = false;
    setTimeout(() => {
      this.displayForm = false;
    }, 300);
  }


  daysLeftText: string = '';

  // calculateDaysLeft() {
  //   if (this.registerFormF.startDate) {
  //     const today = new Date();
  //     const startDate = new Date(this.registerFormF.startDate);

  //     const diffTime = startDate.getTime() - today.getTime();
  //     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  //     if (diffDays > 0) {
  //       this.daysLeftText = `${diffDays} Day${diffDays > 1 ? 's' : ''}`;
  //     } else {
  //       this.daysLeftText = 'Đã diễn ra';
  //     }
  //   } else {
  //     this.daysLeftText = '';
  //   }

  // }

  calculateDaysLeft() {
    const item = this.registerFormF;

    if (item.startDate && item.startTime && item.endTime) {
      const now = new Date();

      const startDateTime = new Date(item.startDate);
      const endDateTime = new Date(item.startDate);

      const startT = new Date(item.startTime);
      const endT = new Date(item.endTime);

      startDateTime.setHours(startT.getHours(), startT.getMinutes(), startT.getSeconds(), 0);
      endDateTime.setHours(endT.getHours(), endT.getMinutes(), endT.getSeconds(), 0);

      console.log('HH:mm'+startDateTime+endDateTime);

      const diffMs = startDateTime.getTime() - now.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24); // không làm tròn nữa

      if (now < startDateTime) {
        // Nếu còn dưới 1 ngày => sắp diễn ra
        if (diffDays < 1) {
          this.daysLeftText = 'Sắp diễn ra';
        } else {
          const roundedDays = Math.floor(diffDays); // làm tròn xuống
          this.daysLeftText = `Còn ${roundedDays} ngày`;
        }
      } else if (now >= startDateTime && now <= endDateTime) {
        this.daysLeftText = 'Đang diễn ra';
      } else {
        this.daysLeftText = 'Đã diễn ra';
      }
    } else {
      this.daysLeftText = '';
    }
  }

  getMapUrl(address: string) {
    if (!address) return;

    const encodedAddress = encodeURIComponent(address + ', Việt Nam');
    const url = `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  relationship = ''
  idre = '';
  getRelationship() {
    this.relationshipService.getv(this.storageService.getUser().id, this.id).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;
        this.idre = (res as any).id;
        console.log(this.relationship);
      }, error: err => {
        console.log(err);
      }
    })
  }

  joinEvent() {
    this.relationshipService.createv(this.storageService.getUser().id, this.id, 'THAM_GIA_EVENT').subscribe({
      next: res => {
        this.notificationService.success('Đã tham gia');
        console.log(res);
        this.getPageById();
      }, error: err => {
        console.log(err);
      }
    })
  }

  cancelJoinEvent() {
    this.relationshipService.deletev(this.idre).subscribe({
      next: res => {
        this.notificationService.success('Đã bỏ tham gia');
        console.log(res);
        this.getPageById();
      }, error: err => {
        console.log(err);
      }
    })
  }

  isFavorite: boolean = false;
  showComment: boolean = false;
  listPage: any;
  countRequest = 0;

  registerForm: any = {
    id: null,
    title: null,
    content: null,
    img: null,
    pageId: null,
    acountId: null,
    topicId: 0,
    type: 'POST',
    regime: 'PUBLIC'
  };

  posts: any[] = [];
  message: string = '';

  getTimeAgo(date: string | Date): string {
    const now = new Date();
    const time = new Date(date);
    const diffMs = now.getTime() - time.getTime();

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days === 1) return 'Hôm qua';
    if (days < 7) return `${days} ngày trước`;

    // Nếu quá lâu thì trả về định dạng ngày/tháng
    return time.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  }

  toggleLike(item: any) {
    if (item.reaction) {
      // Đã like rồi -> gửi request xóa reaction
      this.reactionService.delete(item.reaction.id).subscribe({
        next: () => {
          item.reaction = null; // cập nhật lại view
        }
      });
    } else {
      this.reactionService.create(item.id, this.storageService.getUser().id).subscribe({
        next: (res) => {
          item.reaction = res; // cập nhật lại view
        }
      });
    }
  }

  deleteFac(category: any) {
    this.registerForm.id = category.id;
    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn xóa <b>Bài đăng</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(' id:', category.id);
        this.deletePost(category.id);
      } else {
        console.log('Cancel khóa');
      }
    });
  }

   deletePost(id: number) {

    this.postService.deletePost(id).subscribe({
      next: (res) => {
        this.notificationService.success('Xóa thành công')
 this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });

  }

  displayFormX: boolean = false;

  registerFormX: any = {
    id: null,
    name: null,
    acount: null
  }

  showFormX(item: any) {
    this.displayFormX = true;
    this.registerFormX.id = item.id;
    this.registerFormX.name = '';
    this.registerFormX.acount = item.page.name;

  }

  report() {
    this.notificationCallApiService.createNotification(-1, 'Bài đăng của' + '[' + this.registerFormX.acount + ']' + '/bị báo cáo với nội dung:' + this.registerFormX.name, this.registerFormX.id, 'BAO_CAO_POST').subscribe({
      next: res => {
        this.notificationService.success('Đã báo cáo trang!')
        this.displayFormX = false;
        this.registerFormX.id = '';
        this.registerFormX.name = '';
        this.registerFormX.acount = '';
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  onSubmitX(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

}
