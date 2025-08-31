import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuggestpeopleComponent } from './suggestpeople.component';

describe('SuggestpeopleComponent', () => {
  let component: SuggestpeopleComponent;
  let fixture: ComponentFixture<SuggestpeopleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SuggestpeopleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SuggestpeopleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
