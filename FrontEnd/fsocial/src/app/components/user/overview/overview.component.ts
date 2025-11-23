import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { StorangeService } from '../../../services/storange.service';
import { ChatService } from '../../../services/chat.service';
import { NotificationService } from '../../../services/notification.service';
import { SearchService } from '../../../services/search.service';
import { ConfirmDialogService } from '../../../services/dialog.service';
import { PageService } from '../../../services/page.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RelationshipService } from '../../../services/relationship.service';
import { NotificationCallApiService } from '../../../services/notificationcallapi.service';
import { Chart } from 'chart.js';
import { TransactionService } from '../../../services/transaction.service';


@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css'
})
export class OverviewComponent implements OnInit, OnDestroy {

  constructor(private storageService: StorangeService,
    private chatService: ChatService
    , private notificationService: NotificationService
    , private searchService: SearchService
    , private dialogService: ConfirmDialogService
    , private storangeService: StorangeService
    , private pageservice: PageService
    , private router: Router,
    private route: ActivatedRoute,
    private transactionService: TransactionService,
    private relationshipService: RelationshipService,
    private notificationCallApiService: NotificationCallApiService
  ) {

  }

  days = 7; // mặc định 7 ngày
  memberChart: any;
  postChart: any;

  id: number = 0;

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.getPageById();

    //this.loadCharts();
    this.getReportData();
  }

  reportData: any;
  getReportData() {
    this.transactionService.reportPage(this.id).subscribe({
      next: (res) => {
        this.reportData = res;
      },
      error: (err) => console.error('Lỗi lấy dữ liệu báo cáo:', err)
    });
  }

  registerFormF: any

  getPageById() {
    this.pageservice.getPageById(this.id).subscribe({
      next: res => {
        console.log(res);
        console.log(res.acount.id);
        console.log(this.storageService.getUser().id);

        this.registerFormF = res;

        this.loadCharts();

      }, error: err => {
        console.log(err);
      }
    })
  }

  onDaysChange(event: any, type: 'member' | 'post') {
    console.log('Hello' + event.target.value);
    this.days = +event.target.value;
    if (type === 'member') this.loadMemberChart();
    else this.loadPostChart();
  }

  loadCharts() {
    this.loadMemberChart();
    this.loadPostChart();
  }

  loadMemberChart() {
    this.relationshipService.getMemberStats(this.id, this.days).subscribe(res => {
      console.log(res);
      const labels = res.map(r => r.date);
      const counts = res.map(r => r.count);
      this.renderChart('memberRequest', 'Số lượng thành viên mới', labels, counts);
    });
  }

  loadPostChart() {
    // this.relationshipService.getPostStats(this.id, this.days).subscribe(res => {
    //   const labels = res.map(r => r.date);
    //   const counts = res.map(r => r.count);
    //   this.renderChart('postChart', 'Số bài thảo luận', labels, counts);
    // });
  }

  private memberRequestChart: Chart | null = null;

  renderChart(elementId: string, label: string, labels: string[], data: number[]) {
    const canvas = document.getElementById(elementId) as HTMLCanvasElement;
    if (!canvas) return;

    if (this.memberRequestChart) this.memberRequestChart.destroy();

    this.memberRequestChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label,
            data,
            backgroundColor: 'rgba(54, 162, 235, 0.7)',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false, // vẫn để false để fit height từ CSS
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true },
        },
      },
    });
  }

  ngOnDestroy() {
    // Hủy chart khi component bị destroy để tránh memory leak
    if (this.memberRequestChart) {
      this.memberRequestChart.destroy();
    }
  }

}
