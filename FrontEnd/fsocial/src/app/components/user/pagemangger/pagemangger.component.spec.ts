import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagemanggerComponent } from './pagemangger.component';

describe('PagemanggerComponent', () => {
  let component: PagemanggerComponent;
  let fixture: ComponentFixture<PagemanggerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PagemanggerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PagemanggerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
