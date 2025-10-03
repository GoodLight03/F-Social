// dialog.service.ts
import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface ConfirmDialogData {
  title?: string;
  message: string;
  icon?: string;
  data?: any; // dữ liệu tuỳ ý (vd: id, object,...)
}

@Injectable({
  providedIn: 'root'
})

export class ConfirmDialogService {
  private dialogRequest = new Subject<ConfirmDialogData>();
  private dialogResponse = new Subject<boolean>();

  // Gửi yêu cầu mở dialog
  openDialog(data: ConfirmDialogData): Observable<boolean> {
    this.dialogRequest.next(data);
    return this.dialogResponse.asObservable();
  }

  // Component dialog lắng nghe
  onDialogRequest(): Observable<ConfirmDialogData> {
    return this.dialogRequest.asObservable();
  }

  // Trả kết quả Yes/No
  confirm(result: boolean) {
    this.dialogResponse.next(result);
  }
}
