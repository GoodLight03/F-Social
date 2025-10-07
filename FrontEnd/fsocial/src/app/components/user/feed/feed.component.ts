import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css'
})
export class FeedComponent implements AfterViewInit, OnDestroy {
  isFavorite: boolean = false;
  showComment: boolean = false;

  constructor(private router: Router) {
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

  submitPost() {
    console.log('Đăng bài:', this.content);
    this.visibleGoLive = false;
  }


  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
  }

  openGoLive() {
    this.visibleGoLive = true;
  }

  goLive() {
    // Xử lý khi nhấn Go Live
    console.log('Going live...');
    this.visibleGoLive = false;
  }
  posts = [
    { id: 1, title: 'Bài viết 1', content: 'Nội dung bài viết 1' },
    { id: 2, title: 'Bài viết 2', content: 'Nội dung bài viết 2' },
    { id: 3, title: 'Bài viết 3', content: 'Nội dung bài viết 3' }
  ];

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
  }


  toggleComment(postId: number) {

    this.activePostId = this.activePostId === postId ? null : postId;
  }

  active() {
    this.activePostId = 1;
  }

  private removeBackdrop = () => {
    document.querySelectorAll('.modal-backdrop').forEach(e => e.remove());
    document.body.classList.remove('modal-open');
  };
}
