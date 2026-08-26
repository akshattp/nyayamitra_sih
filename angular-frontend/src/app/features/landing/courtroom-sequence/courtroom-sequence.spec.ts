import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourtroomSequence } from './courtroom-sequence';

describe('CourtroomSequence', () => {
  let component: CourtroomSequence;
  let fixture: ComponentFixture<CourtroomSequence>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourtroomSequence]
    })
      .compileComponents();

    fixture = TestBed.createComponent(CourtroomSequence);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
