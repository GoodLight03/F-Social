import { StorangeService } from './../../../services/storange.service';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { PageService } from '../../../services/page.service';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationService } from '../../../services/notification.service';
import { CommunitiService } from '../../../services/communiti.service';
import { Conversation } from '../../../models/conversation';
import { ShareDataService } from '../../../services/share-data.service';
import { User } from '../../../models/user';
import { PostService } from '../../../services/post.service';
import { Users } from '../../../models/users';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { ReactionService } from '../../../services/reaction.service';
import { CommentService } from '../../../services/comment.service';
import { ConfirmDialogService } from '../../../services/dialog.service';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css'
})
export class FeedComponent implements AfterViewInit, OnDestroy, OnInit {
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
    private notificationCallApiService: NotificationCallApiService,
    private reactionService: ReactionService,
    private commentService: CommentService,

    private dialogService: ConfirmDialogService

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
  idUS: number = 0;
  ngOnInit(): void {
    this.user = this.storageService.getUser();
    this.getPage();
    // setInterval(() => {
    //   this.getPage();
    // }, 1000);
    this.idUS = this.storageService.getUser().id;

    this.getPageById();

    this.communitiService.logout();

    this.communitiService.getContactS().subscribe(contacts => {
      this.contacts = contacts;
    });

    this.communitiService.getConversationS().subscribe(convs => {
      this.conversations = convs;
      this.listMember = [...convs];
    });

    console.log(this.conversations);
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

  page = 0;
  size = 10;

  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  totalPages = 0;


  loadMore() {
    if (this.page >= this.totalPages) return;

    this.postService.getPosts(this.page, this.size).subscribe(res => {
      const newPosts = res.content || res; // tùy API
      this.posts = [...this.posts, ...newPosts];
      if (res.totalPages) this.totalPages = res.totalPages;
      this.page++;
    });
  }

  onScroll(event: any) {
    const el = event.target;
    const threshold = 300;
    const position = el.scrollTop + el.clientHeight;
    const height = el.scrollHeight;

    if (position > height - threshold) {
      this.loadMore();
    }
  }


  // ID của bài viết đang hiển thị comment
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
    this.sharedItem = false;
    this.resetForm();
  }


  getPage() {
    this.pageservice.getPagesByAccountTypeRequest(this.storageService.getUser().id, 'CHO_KET_BAN').subscribe({
      next: res => {
        //console.log(res);
        this.countRequest = res.length;
        this.listPage = res.length > 2 ? res.slice(0, 2) : res;
      }, error: err => {
        console.log(err);
      }
    })
  }

  private removeBackdrop = () => {
    document.querySelectorAll('.modal-backdrop').forEach(e => e.remove());
    document.body.classList.remove('modal-open');
  };

  confirm(idPage: string) {
    this.relationshipService.update(this.storageService.getUser().id, idPage, 'BAN_BE').subscribe({
      next: res => {
        this.notificationService.success('Đã đồng ý kết bạn');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  delete(idPage: string) {
    this.relationshipService.delete(this.storageService.getUser().id, idPage).subscribe({
      next: res => {
        this.notificationService.success('Đã từ chối kết bạn');
        console.log(res);
        this.getPage();
      }, error: err => {
        console.log(err);
      }
    })
  }

  sendData(conversation: Conversation) {
    console.log(conversation);
    localStorage.setItem('conversation', JSON.stringify(conversation));
    console.log('conversation' + localStorage.getItem('conversation'));
    setTimeout(() => this.router.navigate(['/mychat']), 50);
    //this.router.navigate(['/mychat']);
  }

  idPg = 0;
  getPageById() {
    this.pageservice.profile(this.storageService.getUser().id).subscribe({
      next: res => {
        console.log(res);
        this.registerForm.pageId = res.id;
        this.idPg = res.id;
        this.getFeedPosts(this.storageService.getUser().id);
        //this.loadMore();
      }, error: err => {
        console.log(err);
      }
    })
  }

  createPost() {

    const formData = new FormData();
    formData.append('title', this.registerForm.title || '');
    formData.append('content', this.registerForm.content || '');
    formData.append('pageId', this.idPg.toString());
    formData.append('acountId', this.storageService.getUser().id.toString());
    formData.append('topicId', this.registerForm.topicId);
    if (this.sharedItem) {
      formData.append('type', this.registerForm.type || 'SHARED');
      formData.append('postOldId', this.sharedId.toString());
    } else {
      formData.append('type', this.registerForm.type || 'POST');
      formData.append('postOldId', this.sharedId.toString());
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
      next: res => {
        this.message = ' Tạo bài đăng thành công!';
        this.getFeedPosts(this.storageService.getUser().id);
        console.log('Tạo bài đăng:', res);
        this.displayForm = false;
        this.isShowing = false;
        this.notificationService.success(`Đăng bài thành công`);
        this.resetForm();
      },
      error: err => {
        
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }

  newAvatarFile: File | null = null;
  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.newAvatarFile = file;
      this.registerForm.img = file;
    }
  }

  //  Cập nhật bài đăng
  updatePost() {
    const formData = new FormData();
    formData.append('title', this.registerForm.title || '');
    formData.append('content', this.registerForm.content || '');
    formData.append('pageId', this.idPg.toString());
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
    console.log(this.sharedItem);

    console.log(this.registerForm);


    this.postService.updatePost(this.registerForm.id, formData).subscribe({
      next: (res) => {
        this.displayForm = false;
        this.isShowing = false;
        this.sharedItem = false;
        this.notificationService.success(`Cập nhật thành công`);
        this.getFeedPosts(this.storageService.getUser().id);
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

  //  Tìm kiếm bài đăng
  searchPost(keyword: string) {
    this.postService.searchPost(keyword).subscribe({
      next: (data) => {
        this.posts = data;
        console.log('Kết quả tìm kiếm:', data);
      },
      error: (err) => console.error(err)
    });
  }

  //  Duyệt bài đăng
  approvePost(id: number) {
    this.postService.approvePost(id).subscribe({
      next: (res) => {
        this.message = 'Duyệt bài đăng thành công!';
        console.log(res);
      },
      error: (err) => {
        console.error(err);
        this.message = 'Lỗi khi duyệt bài đăng!';
      }
    });
  }

  //  Lấy danh sách bài chờ duyệt
  getPendingPosts() {
    this.postService.getPendingPosts().subscribe({
      next: (data) => {
        this.posts = data;
        console.log('Danh sách chờ duyệt:', data);
      },
      error: (err) => console.error(err)
    });
  }

  //  Lấy bài đăng theo page + account
  getPostsByPageAndAccount(pageId: number, accountId: number) {
    this.postService.getPostsByPageAndAccount(pageId, accountId).subscribe({
      next: (data) => {
        this.posts = data;
        console.log('Bài đăng của trang:', data);
      },
      error: (err) => console.error(err)
    });
  }

  //  Lấy feed cho account
  getFeedPosts(accountId: number) {
    this.postService.getFeedPosts(accountId).subscribe({
      next: (data) => {
        this.posts = data;
        console.log('Feed:', data);
      },
      error: (err) => {
        console.error(err);
        this.message = 'Không thể tải feed!';
      }
    });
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
    this.showForm();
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

  onUpdate: boolean = false;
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
        this.notificationService.success('Xóa thành công');
        this.getFeedPosts(this.storageService.getUser().id);
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    });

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
