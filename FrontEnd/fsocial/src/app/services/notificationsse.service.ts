import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { Notificationsse } from '../models/notification.model';


@Injectable({
  providedIn: 'root'
})
export class NotificationSSEService {
  private apiUrl = '/api/notifications';
  private notificationSubject = new Subject<Notificationsse>();
  private eventSource: EventSource | null = null;

  constructor() {}

  subscribeToNotifications(userId: string): Observable<Notificationsse> {
    if (this.eventSource) {
      this.eventSource.close();
    }

     //private apiUrl = 'http://localhost:8080/api/notifications';//??????

    //this.eventSource = new EventSource(`${this.apiUrl}/stream/${userId}`);

    this.eventSource = new EventSource('http://localhost:8080/api/notification/stream/' + userId);

    this.eventSource.onmessage = (event) => {
      const notification: Notificationsse = JSON.parse(event.data);
      this.notificationSubject.next(notification);
    };

    this.eventSource.onerror = (error) => {
      console.error('SSE Error:', error);
    };

    return this.notificationSubject.asObservable();
  }

  async sendNotification(senderId: string, receiverId: string, message: string, type: string = 'info'): Promise<Notificationsse> {
    //const response = await fetch(`${this.apiUrl}/send`, {
      const response = await fetch(`http://localhost:8080/api/notification/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ senderId, receiverId, message, type })
    });
    return response.json();
  }

  async getNotifications(userId: string): Promise<Notificationsse[]> {
    //const response = await fetch(`${this.apiUrl}/${userId}`);
    const response = await fetch('http://localhost:8080/api/notification/allnotification/'+userId);
    return response.json();
  }


  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}
