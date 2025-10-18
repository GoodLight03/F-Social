import { Injectable } from '@angular/core';
import { Observable, shareReplay, Subject } from 'rxjs';
import { Notificationsse } from '../models/notification.model';
import { SimpleResponse } from '../models/simple-response';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class NotificationSSEService {
   private eventSource: EventSource | undefined;
  private sseDataSubject: Subject<SimpleResponse> = new Subject<SimpleResponse>();
  private static retryCount = 0;
  private static readonly MAX_RETRIES = 5;

  constructor(private httpClient: HttpClient) {
  }

  private connectToSSE(subscriberId:number) {
    this.eventSource = new EventSource('http://localhost:8080/api/notification/subscribe/'+subscriberId);
    console.log('creating event source');
    this.eventSource.onmessage = event => {
      console.log('received event', event)
      this.sseDataSubject.next(JSON.parse(event.data));
    };

    this.eventSource.onerror = error => {
      console.log('error', error);
      if (NotificationSSEService.retryCount > NotificationSSEService.MAX_RETRIES) {
        console.log('too many retries');
        this.sseDataSubject.error(error);
        this.eventSource!.close();
        return;
      }
      NotificationSSEService.retryCount++;
      this.sseDataSubject.error(error);
      this.eventSource!.close();
      this.connectToSSE(subscriberId);
    };

  }
  subscribeToFortuneTeller(subscriberId:number): Observable<SimpleResponse> {
    if (!this.eventSource) {
      this.connectToSSE(subscriberId);
    }
    return this.sseDataSubject.asObservable();
  }

  requestFortuneTeller(name: string,subscriberId:number): Observable<SimpleResponse> {
    return this.httpClient.get<SimpleResponse>('http://localhost:8080/api/notification/future/'+name+'/'+subscriberId).pipe(shareReplay());
  }
}
