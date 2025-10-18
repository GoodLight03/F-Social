import { Component, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { FolderService } from '../../../services/fodel.service';
import { CollectionService } from '../../../services/collection.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionService } from '../../../services/transaction.service';

@Component({
  selector: 'app-transaction',
  templateUrl: './transaction.component.html',
  styleUrl: './transaction.component.css'
})
export class TransactionComponent implements OnInit {

  listColect: any;
  id: number = 0;

  constructor(private storageService: StorangeService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private folderService: FolderService,
    private collectionService: CollectionService
    , private route: ActivatedRoute,
    private router: Router,
    private transactionService: TransactionService
  ) { }
  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];

    this.getListgetListFodel(this.id);

  }

  getListgetListFodel(id: number) {
    this.collectionService.getTransactionACId(id).subscribe({
      next: res => {
        this.listColect = res;
        console.log(res);
      }, error: err => {
        console.log(err);
      }
    })
  }

   getDefaultImage(stored: string): string {
    if (!stored) return 'assets/images/default.png';

    // --- Tách stored ra ---
    const parts = stored.split('::', 3);
    const fileName = parts[0] || '';
    const mimeType = parts[1] || '';

    // --- Nếu có MIME type, dùng map ---
    const mimeMap: Record<string, string> = {
      'application/pdf': 'assets/images/pdf.png',
      'application/msword': 'assets/images/doc.png',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'assets/images/doc.png',
      'application/vnd.ms-excel': 'assets/images/xls.png',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'assets/images/xls.png',
      'application/vnd.ms-powerpoint': 'assets/images/ppt.png',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'assets/images/ppt.png'
    };
    if (mimeType && mimeMap[mimeType]) return mimeMap[mimeType];

    // --- Nếu không có MIME, dùng extension từ fileName ---
    const extMatch = fileName.toLowerCase().match(/\.(pdf|docx?|xlsx?|pptx?)$/);
    if (extMatch) {
      const ext = extMatch[1];
      const extMap: Record<string, string> = {
        pdf: 'assets/images/pdf.png',
        doc: 'assets/images/doc.png',
        docx: 'assets/images/doc.png',
        xls: 'assets/images/xls.png',
        xlsx: 'assets/images/xls.png',
        ppt: 'assets/images/ppt.png',
        pptx: 'assets/images/ppt.png'
      };
      return extMap[ext] || 'assets/images/default.png';
    }

    // --- Fallback ---
    return 'assets/images/default.png';
  }

  update(carte:any){

  }
}
