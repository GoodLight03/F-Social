import { Component, OnInit } from '@angular/core';
import { AppNotification, NotificationService } from '../../services/notification.service';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-notifi',
  templateUrl: './notifi.component.html',
  styleUrl: './notifi.component.css',
})
export class NotifiComponent implements OnInit {
  notification: AppNotification | null = null;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.notification$.subscribe((n) => {
      this.notification = n;
    });
  }
}
