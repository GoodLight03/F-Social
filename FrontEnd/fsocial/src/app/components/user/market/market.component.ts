import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AcountService } from '../../../services/acount.service';
import { StorangeService } from '../../../services/storange.service';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { PageService } from '../../../services/page.service';
import { SearchService } from '../../../services/search.service';
import { CommunitiService } from '../../../services/communiti.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { RelationshipService } from '../../../services/relationship.service';
import { DocumentScanService } from '../../../services/document-scan.service';
import { FilesService } from '../../../services/files.service';
import { ConfirmDialogService } from '../../../services/dialog.service';


@Component({
  selector: 'app-market',
  templateUrl: './market.component.html',
  styleUrl: './market.component.css'
})
export class MarketComponent implements OnInit {
  onUpdate: boolean = false;

  keyword = '';

  lock = '';

  displayForm: boolean = false;

  countChat = 0;

  selectedType = ''

  listFile: any;
  selectedIds: number[] = [];

  isAllSelected = false;

  registerForm: any = {
    id: null,
    name: null,
    description: null,
    file: null,
    img: null,
    type: null,
    price: 0,
    note: null,
    quantity: 0,
    idAc: null,
  }

  constructor(
    private acountService: AcountService,
    private storageService: StorangeService,
    private router: Router,
    private notificationService: NotificationService,
    private pageservice: PageService,
    private searchService: SearchService,
    private communitiService: CommunitiService,
    private notificationCallApiService: NotificationCallApiService,
    private relationshipService: RelationshipService,
    private documentScanService: DocumentScanService,
    private fileservice: FilesService,
    private dialogService: ConfirmDialogService

  ) {
  }
  ngOnInit(): void {
    this.getPage();

    this.searchService.keyword$.subscribe(keyword => {

      console.log('Search keyword for this child:', keyword);
    });

    this.searchService.submit$.subscribe(keyword => {

      console.log('Child component search submit:', keyword);
      this.getListgetListNOByKey(keyword);
    });

  }

  getPage() {
    this.fileservice.getListAllfileStatus('APPROVAL').subscribe({
      next: res => {
        console.log('APPROVAL' + res);
        this.listFile = res.reverse();
        //this.listFile = res;
        console.log(this.listFile);
      }, error: err => {
        console.log(err);
      }
    })
  }


  getListgetListNOByKey(key: string) {
    console.log('Keyhi:' + key);
    if (!key || key.trim() === '') {
      console.log('Nha:' + key);
      this.getPage();
    } else {
      this.fileservice.getSearchStatus(key, 'APPROVAL').subscribe({
        next: res => {
          //this.listFile = res;
          this.listFile = res.reverse();
          console.log(res);
        }, error: err => {
          console.log(err);
        }
      })
    }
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

  getDefaultImage(stored: string): string {
    if (!stored) return 'assets/images/default.png';

    // --- 1️⃣ Tách stored ra ---
    const parts = stored.split('::', 3);
    const fileName = parts[0] || '';
    const mimeType = parts[1] || '';

    // --- 2️⃣ Nếu có MIME type, dùng map ---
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

    // --- 3️⃣ Nếu không có MIME, dùng extension từ fileName ---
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

    // --- 4️⃣ Fallback ---
    return 'assets/images/default.png';
  }



}
