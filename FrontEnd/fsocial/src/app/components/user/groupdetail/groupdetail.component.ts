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
import { PostService } from '../../../services/post.service';
import { ReactionService } from '../../../services/reaction.service';


@Component({
  selector: 'app-groupdetail',
  templateUrl: './groupdetail.component.html',
  styleUrl: './groupdetail.component.css'
})
export class GroupdetailComponent implements OnInit {

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private postService: PostService,
    private route: ActivatedRoute,
    private reactionService: ReactionService,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  displayFormF: boolean = false;

  id: number = 0;

  role = ''

  idUS: number = 0;

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();
    if (this.myself == false) {
      this.getRelationship();
    }
    this.role = this.storageService.getUser().roles[0];
    this.idUS = this.storageService.getUser().id;

    this.getProfile();

    this.getListgetListPage();
  }

  registerFormF: any
  blocked: boolean = false;
  myself: boolean = false;

  page: any;

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);

        this.registerFormF = res;
        this.regime = res.regime;

        if (res.status === 'LOCK') {
          if (this.role !== 'ROLE_SCHOOL') {
            this.blocked = true;
            //this.notificationService.error('Bạn không thể truy cập!');
            setTimeout(() => {
              this.router.navigate(['/']);
            }, 2000);
          }
        }

        if (res.acount.id == this.storageService.getUser().id) {
          this.myself = true;
          console.log(this.myself);
        }
        this.page = res;
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);

      }, error: err => {
        console.log(err);
      }
    })
  }

  member: Number = 0;
  regime = '';

  getListgetListPage() {
    this.pageservice.findProfilePagesByPageIdAndType(this.id, 'THANH_VIEN_NHOM').subscribe({
      next: res => {
        this.member = res.length;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }


  idPgPro = 0;
  getProfile() {
    this.pageservice.profile(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.registerForm.pageId = res.id;
        this.idPgPro = res.id;
      }, error: err => {
        console.log(err);
      }
    })
  }

  newAvatarFile: File | null = null;
  createPost() {

    const formData = new FormData();
    formData.append('title', this.registerForm.title || '');
    formData.append('content', this.registerForm.content || '');

    formData.append('acountId', this.storageService.getUser().id.toString());
    formData.append('topicId', this.registerForm.topicId);

    if (this.sharedItem) {
      formData.append('type', 'SHARED');
      formData.append('postOldId', this.sharedId.toString());
      formData.append('pageId', this.idPgPro.toString());
    } else {
      formData.append('type', 'POST');
      formData.append('postOldId', this.sharedId.toString());
      formData.append('pageId', this.id.toString());
    }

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
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
        console.log('Tạo bài đăng:', res);
        this.displayForm = false;
        this.isShowing = false;
        this.notificationService.success(`Đăng bài thành công`);
        this.resetForm();
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }

  onUpdate: boolean = false;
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

    this.sharedItem = false;
    this.sharedId = 0;

    this.onUpdate = false;
    this.displayForm = false;
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.newAvatarFile = file;
      this.registerForm.img = file;
    }
  }

  updatePost() {
    const formData = new FormData();
    formData.append('title', this.registerForm.title || '');
    formData.append('content', this.registerForm.content || '');
    formData.append('pageId', this.id.toString());
    formData.append('acountId', this.storageService.getUser().id.toString());
    formData.append('topicId', this.registerForm.topicId);
    formData.append('type', this.registerForm.type || 'POST');
    formData.append('regime', this.registerForm.regime || 'PUBLIC');
    console.log(this.newAvatarFile);
    if (!this.sharedItem) {
      console.log('Vao');
      if (this.newAvatarFile && this.newAvatarFile instanceof File) {
        console.log('Vao1');
        formData.append('img', this.newAvatarFile);
      } else if (this.registerForm.img && typeof this.registerForm.img === 'string') {
        console.log('Vao2');
        const file = this.base64ToFile('data:image/jpg;base64,' + this.registerForm.img, 'old-image.jpg');
        formData.append('img', file);
      }
    };
    console.log(this.newAvatarFile);


    this.postService.updatePost(this.registerForm.id, formData).subscribe({
      next: (res) => {
        this.displayForm = false;
        this.isShowing = false;
        this.sharedItem = false;
        this.notificationService.success(`Cập nhật thành công`);
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
        this.resetForm();
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });
  }

  base64ToFile(base64: string, filename: string): File {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }

  previewUrl: string | ArrayBuffer | null = null;

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.registerForm.img = file; // lưu vào form để gửi về backend
      this.newAvatarFile = file;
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

  report() {
    this.notificationCallApiService.createNotification(-1, 'Nhóm' + '[' + this.registerFormF.name + ']' + '/bị báo cáo với nội dung:' + this.registerFormX.name, this.registerFormF.id, 'BAO_CAO_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Đã báo cáo trang!')
        this.displayFormF = false;
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  registerFormX: any = {
    name: null
  }

  showFormX() {
    this.displayFormF = true;
    this.registerFormX.name = '';

  }

  onSubmitF(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

  lockPage(id: number, status: string) {
    // Nếu đang ACTIVE → ta sẽ khóa, ngược lại thì mở
    const isLockAction = status === 'ACTIVE';
    const action = isLockAction ? 'Mở' : 'Khóa';

    this.pageservice.lockPage(id, status).subscribe({
      next: res => {
        this.getPageById();
        this.notificationService.success(`${action} thành công`);
        //this.lockForm = false;
      },
      error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }


  lockconfirm(category: any) {
    const isActive = category.status === 'ACTIVE';
    const action = isActive ? 'Khóa' : 'Mở';
    const newStatus = isActive ? 'LOCK' : 'ACTIVE';

    this.dialogService.openDialog({
      title: 'Xác nhận',
      message: `Bạn có chắc muốn <b>${action} nhóm ${category.name}</b>?`,
      data: category.id
    }).subscribe(result => {
      if (result) {
        console.log(`${action} account với id:`, category.id);
        this.lockPage(category.id, newStatus);
      } else {
        console.log('Hủy thao tác');
      }
    });
  }

  joinGroup(item: any) {
    this.relationshipService.createv(this.storageService.getUser().id, item.id, 'THANH_VIEN_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Đã tham gia');
        console.log(res);
        this.relationship = 'THANH_VIEN_NHOM';

        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
        this.getListgetListPage();
        this.getRelationship();
      }, error: err => {
        console.log(err);
      }
    })
  }

  requestJoinGroup(item: any) {
    this.relationshipService.createv(this.storageService.getUser().id, item.id, 'CHO_DUYET_NHOM').subscribe({
      next: res => {
        this.notificationService.success('Đã gửi yêu cầu');
        this.relationship = 'CHO_DUYET_NHOM';
        console.log(res);
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
        this.getRelationship();
      }, error: err => {
        console.log(err);
      }
    })
  }

  cancelJoinRequest(item: any) {
    this.relationshipService.deletev(this.idre).subscribe({
      next: res => {
        this.notificationService.success('Đã hủy yêu cầu');
        console.log(res);
        this.relationship = '';
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
        this.getRelationship();
      }, error: err => {
        console.log(err);
      }
    })
  }

  leaveGroup(item: any) {
    this.relationshipService.deletev(this.idre).subscribe({
      next: res => {
        this.notificationService.success('Đã rời nhóm');
        console.log(res);
        this.relationship = '';
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
        this.getListgetListPage();
        this.getRelationship();
      }, error: err => {
        console.log(err);
      }
    })
  }

  addMem() {
    this.chatService.addMembeG(this.storageService.getUser().id, this.id.toString()).subscribe({
      next: res => {
        //localStorage.setItem('pageNameSelected',this.name );
        console.log(res);
        this.router.navigate(['/mychat']);
      }, error: err => {
        console.log(err);
      }
    })
  }

  toggleLike(item: any) {
    if (item.reaction) {
      // Đã like rồi -> gửi request xóa reaction
      this.reactionService.delete(item.reaction.id).subscribe({
        next: () => {
          item.reaction = null; // cập nhật lại view
        },
        error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
      });
    } else {
      this.reactionService.create(item.id, this.storageService.getUser().id).subscribe({
        next: (res) => {
          item.reaction = res; // cập nhật lại view
        },
        error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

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
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });

  }


  displayFormXS: boolean = false;

  registerFormXS: any = {
    id: null,
    name: null,
    acount: null
  }

  showFormXS(item: any) {
    this.displayFormXS = true;
    this.registerFormXS.id = item.id;
    this.registerFormXS.name = '';
    this.registerFormXS.acount = item.page.name;

  }

  reportS() {
    this.notificationCallApiService.createNotification(-1, 'Bài đăng của' + '[' + this.registerFormXS.acount + ']' + '/bị báo cáo với nội dung:' + this.registerFormXS.name, this.registerFormXS.id, 'BAO_CAO_POST').subscribe({
      next: res => {
        this.notificationService.success('Đã báo cáo trang!')
        this.displayFormXS = false;
        this.registerFormXS.id = '';
        this.registerFormXS.name = '';
        this.registerFormXS.acount = '';
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  onSubmitXS(form: any) {
    if (form.invalid) {
      this.notificationService.error('Điền đầy đủ và đúng định dạng thông tin')
      return;
    }
  }

  sharedItem: boolean = false;
  sharedId = 0;
  shared(item: any) {

    this.sharedItem = true;
    this.sharedId = item.id;
    this.registerForm.type = 'SHARED';

    console.log(this.registerForm);

    this.showForm();
  }

  onUpdateForm(category: any) {
    if (category.postShared) {
      this.sharedItem = true;
    }
    this.onUpdate = true;
    this.displayForm = true;

    requestAnimationFrame(() => {
      this.isShowing = true;
    });

    this.registerForm.id = category.id;
    this.registerForm.content = category.content;
    this.registerForm.regime = category.regime;
    if (category.img) {
      this.previewUrl = 'data:image/jpg;base64,' + category.img;
      this.registerForm.img = category.img;
    } else {
      this.previewUrl = null;
    }

  }
}
