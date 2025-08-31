import { TestBed } from '@angular/core/testing';

import { StorangeserviceService } from './storangeservice.service';

describe('StorangeserviceService', () => {
  let service: StorangeserviceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorangeserviceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
