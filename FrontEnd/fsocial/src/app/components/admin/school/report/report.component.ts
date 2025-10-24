import { Component, OnInit } from '@angular/core';
import { TransactionService } from '../../../../services/transaction.service';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrl: './report.component.css'
})
export class ReportComponent implements OnInit {
  ngOnInit(): void {

    this.getReportMaintain();

    this.getReportData();
  }

  label: string[] = [];
  dataV: number[] = [];

  labelNew: number[] = [];
  dataNew: number[] = [];

  data: any;

  options: any;

  reportAgent: any;

  constructor(
    private transactionService: TransactionService,
    //private storageService: StorageService
  ) { }


  reportData: any;

  basicData: any;       // dữ liệu cho biểu đồ cột
  basicOptions: any;    // options cho biểu đồ cột
  pieData: any;         // dữ liệu cho biểu đồ tròn
  pieOptions: any;      // options cho biểu đồ tròn


  getReportData() {
    this.transactionService.report().subscribe({
      next: (res) => {
        this.reportData = res;
        const successMoney = res.successMoney || 0;
        const totalMoney = res.money || 0;
        const pendingMoney = totalMoney - successMoney;

        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');

        this.pieData = {
          labels: ['Thanh toán thành công', 'Chưa thanh toán'],
          datasets: [
            {
              data: [successMoney, pendingMoney],
              backgroundColor: [
                'rgba(54, 162, 235, 0.8)',
                'rgba(255, 99, 132, 0.8)'
              ],
              hoverBackgroundColor: [
                'rgba(54, 162, 235, 1)',
                'rgba(255, 99, 132, 1)'
              ]
            }
          ]
        };

        this.pieOptions = {
          plugins: {
            legend: {
              labels: {
                usePointStyle: true,
                color: textColor
              }
            }
          }
        };
      },
      error: (err) => console.error('Lỗi lấy dữ liệu báo cáo:', err)
    });
  }


  getReportMaintain() {
    this.transactionService.report().subscribe({
      next: (res) => {
        const monthlyData = res.monthlyRevenue;
        const labels = monthlyData.map((m: any) => `${m.month}/${m.year}`);
        const totals = monthlyData.map((m: any) => m.total);

        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');

        this.basicData = {
          labels: labels,
          datasets: [
            {
              label: 'Tổng doanh thu (VNĐ)',
              data: totals,
              backgroundColor: documentStyle.getPropertyValue('--blue-500'),
              hoverBackgroundColor: documentStyle.getPropertyValue('--blue-400')
            }
          ]
        };

        this.basicOptions = {
          plugins: {
            legend: {
              labels: {
                color: textColor
              }
            }
          },
          scales: {
            x: { ticks: { color: textColor } },
            y: { ticks: { color: textColor } }
          }
        };
      },
      error: (err) => console.log(err)
    });
  }

  getReportMaintainx() {
  this.transactionService.report().subscribe({
    next: (res) => {
      const monthlyData = res.monthlyRevenue;
      const labels = monthlyData.map((m: any) => `${m.month}/${m.year}`);
      const totals = monthlyData.map((m: any) => m.total);

      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--text-color') || '#E0E0E0';
      const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary') || '#B0B0B0';
      const surfaceBorder = documentStyle.getPropertyValue('--surface-border') || '#444';

      // Biểu đồ cột
      this.basicData = {
        labels: labels,
        datasets: [
          {
            label: 'Tổng doanh thu (VNĐ)',
            data: totals,
            backgroundColor: '#4DA8FF',
            hoverBackgroundColor: '#63B8FF',
            borderRadius: 6
          }
        ]
      };

      this.basicOptions = {
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: textColor,
              font: { size: 13 }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(255,255,255,0.9)',
            titleColor: '#000',
            bodyColor: '#000',
            borderColor: '#ccc',
            borderWidth: 1
          }
        },
        scales: {
          x: {
            ticks: { color: textColorSecondary },
            grid: { color: surfaceBorder }
          },
          y: {
            ticks: { color: textColorSecondary },
            grid: { color: surfaceBorder }
          }
        },
        layout: { padding: 10 }
      };

      // Biểu đồ tròn
      this.pieData = {
        labels: ['Thanh toán thành công', 'Chưa thanh toán'],
        datasets: [
          {
            data: [res.totalSuccess, res.totalFailed],
            backgroundColor: ['#3B82F6', '#EF4444'],
            hoverBackgroundColor: ['#60A5FA', '#F87171'],
            borderColor: '#121212',
            borderWidth: 2
          }
        ]
      };

      this.pieOptions = {
        plugins: {
          legend: {
            labels: {
              color: textColor,
              font: { size: 13 }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(255,255,255,0.9)',
            titleColor: '#000',
            bodyColor: '#000'
          }
        }
      };
    },
    error: (err) => console.log(err)
  });
}


}
