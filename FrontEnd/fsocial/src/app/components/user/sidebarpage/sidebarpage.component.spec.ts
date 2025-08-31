import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarpageComponent } from './sidebarpage.component';

describe('SidebarpageComponent', () => {
  let component: SidebarpageComponent;
  let fixture: ComponentFixture<SidebarpageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SidebarpageComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SidebarpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
