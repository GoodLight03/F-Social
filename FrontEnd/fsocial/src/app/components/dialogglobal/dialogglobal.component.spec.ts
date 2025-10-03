import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogglobalComponent } from './dialogglobal.component';

describe('DialogglobalComponent', () => {
  let component: DialogglobalComponent;
  let fixture: ComponentFixture<DialogglobalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DialogglobalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DialogglobalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
