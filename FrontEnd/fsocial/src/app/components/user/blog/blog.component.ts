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
import { TopicService } from '../../../services/topic.service';
import { SearchService } from '../../../services/search.service';
import { InteractionService } from '../../../services/interaction.service';


@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.css'
})
export class BlogComponent implements AfterViewInit, OnDestroy, OnInit {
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
    private route: ActivatedRoute
     , private topicService: TopicService
    , private dialogService: ConfirmDialogService
        , private searchService: SearchService
        ,private interactionService: InteractionService
    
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


    this.id = 1; // ép string -> number

    this.idUS = this.storageService.getUser().id;

    //this.getPageById();

    if (this.myself == false) {
      this.getRelationship();
    }

    this.getListTopic();

    this.getPostsByPageAndAccount(this.id);



    this.communitiService.logout();

    this.communitiService.getContactS().subscribe(contacts => {
      this.contacts = contacts;
    });

    this.communitiService.getConversationS().subscribe(convs => {
      this.conversations = convs;
      this.listMember = [...convs];
    });

    console.log(this.conversations);

      this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListStudentByKey(keyword);
    });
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
  getListgetListStudentByKey(key: string) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getPostsByPageAndAccount(this.id);
    } else {
      this.postService.searchPost(key).subscribe({
        next: res => {
          this.posts = res;
          console.log(res);
        }, error: err => {
          this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

        }
      })
    }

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
        this.getPostsByPageAndAccount(this.id);
      },
      error: (err) => {
        console.error(err);
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    });
  }

  getPostsByPageAndAccount(pageId: number) {
    this.postService.approvePostBlog(pageId).subscribe({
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

   listTopic: any;

   getListTopic() {
    this.topicService.getListTopic().subscribe({
      next: res => {
        this.listTopic = res;
        console.log(res);
      }, error: err => {
        this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');
      }
    })
  }

  createInter(idP:Number): void {
    const idPN=0;
    const formData = new FormData();
  formData.append('status', 'ACTIVE');
  formData.append('type', 'SAVED');
  formData.append('idpostNew', idPN.toString());

    this.interactionService.create(idP,this.storageService.getUser().id,formData).subscribe({
      next: res => {
        this.notificationService.success('Thêm thành công')
      }, error: err => {
         this.notificationService.error(err.error.message || 'Có lỗi xảy ra. Vui lòng kiểm tra kết nối mạng hoặc thử lại sau!');

      }
    })
  }

}
