import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BlockpeopleComponent } from './blockpeople.component';

describe('BlockpeopleComponent', () => {
  let component: BlockpeopleComponent;
  let fixture: ComponentFixture<BlockpeopleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BlockpeopleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BlockpeopleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
