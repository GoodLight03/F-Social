import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationStateService {
  private notiListSource = new BehaviorSubject<any[]>([]);
  notiList$ = this.notiListSource.asObservable();

  // 🔄 Lấy danh sách hiện tại
  get currentList() {
    return this.notiListSource.value;
  }

  // ✅ Cập nhật toàn bộ danh sách
  updateNotiList(list: any[]) {
    this.notiListSource.next(list);
  }

  // ➕ Thêm thông báo mới vào đầu danh sách
  addNoti(newNoti: any) {
    const updated = [newNoti, ...this.currentList];
    this.notiListSource.next(updated.length > 5 ? updated.slice(0, 5) : updated);
  }

  // 🔢 Lấy tổng số thông báo hiện tại
  get count() {
    return this.currentList.length;
  }
}
