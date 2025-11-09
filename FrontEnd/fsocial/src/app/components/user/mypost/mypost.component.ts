import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { PageService } from '../../../services/page.service';
import { StorangeService } from '../../../services/storange.service';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationService } from '../../../services/notification.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { ShareDataService } from '../../../services/share-data.service';
import { User } from '../../../models/user';
import { PostService } from '../../../services/post.service';
import { Users } from '../../../models/users';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { ReactionService } from '../../../services/reaction.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';

@Component({
  selector: 'app-mypost',
  templateUrl: './mypost.component.html',
  styleUrl: './mypost.component.css'
})
export class MypostComponent implements AfterViewInit, OnDestroy, OnInit {
  isFavorite: boolean = false;
  showComment: boolean = false;

  listMember: Conversation[] = [];
  contacts: any = [];
  conversations: Conversation[] = [];
  chatConversation!: Conversation;
  user!: Users;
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

  constructor(private router: Router,
    private pageservice: PageService,
    private storageService: StorangeService,
    private relationshipService: RelationshipService,
    private notificationService: NotificationService,
    private communitiService: CommunitiService,
    private shareData: ShareDataService,
    private postService: PostService,
    private route: ActivatedRoute,
    private notificationCallApiService: NotificationCallApiService,
    private dialogService: ConfirmDialogService,
    private reactionService: ReactionService
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        // Dọn dẹp modal/backdrop nếu còn sót
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
      }
    });
  }
  id!: number;
  idUS: number = 0;
  onUpdate: boolean = false;
  myself: boolean = false;
  ngOnInit(): void {

    this.user = this.storageService.getUser();

    this.route.parent?.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.id = +idParam; // ép string -> number
        console.log('ID từ URL:', this.id);
      } else {
        console.warn('Không tìm thấy ID trong URL!');
      }
    });


    this.idUS = this.storageService.getUser().id;

    this.getPageById();

    if (this.myself == false) {
      this.getRelationship();
    }

    this.getPostsByPageAndAccount(this.id, this.user.id);



    this.communitiService.logout();

    this.communitiService.getContactS().subscribe(contacts => {
      this.contacts = contacts;
    });

    this.communitiService.getConversationS().subscribe(convs => {
      this.conversations = convs;
      this.listMember = [...convs];
    });

    console.log(this.conversations);

    this.getProfile();
  }

  ngAfterViewInit() {
    // Mỗi khi mở modal, lắng nghe sự kiện đóng để đảm bảo backdrop được xóa
    document.addEventListener('hidden.bs.modal', this.removeBackdrop);
  }

  ngOnDestroy() {
    // Khi component bị hủy, xóa luôn backdrop còn sót
    this.removeBackdrop();
    document.removeEventListener('hidden.bs.modal', this.removeBackdrop);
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


  private removeBackdrop = () => {
    document.querySelectorAll('.modal-backdrop').forEach(e => e.remove());
    document.body.classList.remove('modal-open');
  };

  visibleGoLive = false;
  content = '';

  openModal() {
    this.visibleGoLive = true;
  }

  closeModal(event: MouseEvent) {
    // nếu click ra ngoài thì đóng modal
    if ((event.target as HTMLElement).classList.contains('custom-modal-overlay')) {
      this.visibleGoLive = false;
    }
  }

  submitPost() {
    console.log('Đăng bài:', this.content);
    this.visibleGoLive = false;
  }

  activePostId: number | null = null;

  displayForm: boolean = false;

  isShowing = false;

  showForm() {
    this.displayForm = true;
    requestAnimationFrame(() => {
      this.isShowing = true;
    });
    this.resetForm();
  }

  closeForm() {
    this.isShowing = false;
    setTimeout(() => {
      this.displayForm = false;
    }, 300);
  }


  toggleComment(postId: number) {

    this.activePostId = this.activePostId === postId ? null : postId;
  }

  active() {
    this.activePostId = 1;
  }

  idPg = 0;
  remge = '';
  page: any;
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
        this.remge = res.regime;
        this.page = res;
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

  relationship = '';
  getRelationship() {
    this.relationshipService.get(this.storageService.getUser().id, this.id).subscribe({
      next: res => {
        console.log(res);
        this.relationship = (res as any).type;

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
        this.getPostsByPageAndAccount(this.id, this.user.id);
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

  //  Cập nhật bài đăng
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
        this.getPostsByPageAndAccount(this.id, this.user.id);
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

  //  Xóa bài đăng
  deletePost(id: number) {

    this.postService.deletePost(id).subscribe({
      next: (res) => {
        this.notificationService.success('Xóa thành công')
        this.getPostsByPageAndAccount(this.id, this.user.id);
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });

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

  // Khi chọn ảnh (input type="file")
  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.newAvatarFile = file;
      this.registerForm.img = file;
    }
  }

  //  Reset form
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
    this.newAvatarFile = null;

    this.sharedItem = false;
    this.sharedId = 0;

    this.onUpdate = false;
    this.displayForm = false;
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

  sharedItem: boolean = false;
  sharedId = 0;
  shared(item: any) {

    this.sharedItem = true;
    this.sharedId = item.id;
    this.registerForm.type = 'SHARED';

    console.log(this.registerForm);

    this.showForm();
  }

}
