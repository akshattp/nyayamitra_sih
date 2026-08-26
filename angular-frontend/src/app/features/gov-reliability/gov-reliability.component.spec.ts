import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GovReliabilityComponent } from './gov-reliability.component';

describe('GovReliabilityComponent', () => {
  let component: GovReliabilityComponent;
  let fixture: ComponentFixture<GovReliabilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovReliabilityComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GovReliabilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
