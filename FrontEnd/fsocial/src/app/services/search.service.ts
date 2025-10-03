import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private keywordSource = new BehaviorSubject<string>('');
  keyword$ = this.keywordSource.asObservable();

  private submitSource = new Subject<string>();
  submit$ = this.submitSource.asObservable();

  submitKeyword(keyword: string) {
    this.submitSource.next(keyword);
  }

  setKeyword(keyword: string) {
    this.keywordSource.next(keyword);
  }
}
