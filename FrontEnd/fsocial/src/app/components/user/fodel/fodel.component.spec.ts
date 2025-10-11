import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FodelComponent } from './fodel.component';

describe('FodelComponent', () => {
  let component: FodelComponent;
  let fixture: ComponentFixture<FodelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FodelComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FodelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
