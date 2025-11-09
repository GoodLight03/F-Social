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
  selector: 'app-pagedetail',
  templateUrl: './pagedetail.component.html',
  styleUrl: './pagedetail.component.css'
})
export class PagedetailComponent implements OnInit {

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
    private postService: PostService,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  id: number = 0;
  myself: boolean = false;
  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();

    if (this.myself == false) {
      this.getRelationship();
    }

  }

  registerFormF: any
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
        this.registerFormF = res;
        this.page = res;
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

  followPage(item: any) {
    this.relationshipService.createv(this.storageService.getUser().id, item.id, 'THEO_DOI_PAGE').subscribe({
      next: res => {
        this.notificationService.success('Đã theo dõi');
        console.log(res);
        this.relationship = 'THEO_DOI_PAGE';
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
      }, error: err => {
        console.log(err);
      }
    })
  }

  unfollowPage(item: any) {
    this.relationshipService.deletev(this.idre).subscribe({
      next: res => {
        this.notificationService.success('Đã bỏ theo dõi');
        console.log(res);
        this.relationship = '';
        this.getPostsByPageAndAccount(this.id, this.storageService.getUser().id);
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

}
