import { Component } from '@angular/core';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css'
})
export class FeedComponent {
  isFavorite: boolean = false;
  showComment: boolean = false;

  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
  }
  // toggleComment() {
  //   this.showComment = !this.showComment;
  // }

  // Mảng danh sách bài viết
  posts = [
    { id: 1, title: 'Bài viết 1', content: 'Nội dung bài viết 1' },
    { id: 2, title: 'Bài viết 2', content: 'Nội dung bài viết 2' },
    { id: 3, title: 'Bài viết 3', content: 'Nội dung bài viết 3' }
  ];

  // ID của bài viết đang hiển thị comment
  activePostId: number | null = null;

  // Hàm bật/tắt comment của bài viết
  toggleComment(postId: number) {
    // Nếu đang mở comment của bài này, thì ấn lần nữa sẽ ẩn
    this.activePostId = this.activePostId === postId ? null : postId;
  }
}
