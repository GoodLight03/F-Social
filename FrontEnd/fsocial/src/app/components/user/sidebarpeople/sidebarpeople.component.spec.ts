import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarpeopleComponent } from './sidebarpeople.component';

describe('SidebarpeopleComponent', () => {
  let component: SidebarpeopleComponent;
  let fixture: ComponentFixture<SidebarpeopleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SidebarpeopleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SidebarpeopleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
