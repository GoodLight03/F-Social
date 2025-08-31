import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebargroupComponent } from './sidebargroup.component';

describe('SidebargroupComponent', () => {
  let component: SidebargroupComponent;
  let fixture: ComponentFixture<SidebargroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SidebargroupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SidebargroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
