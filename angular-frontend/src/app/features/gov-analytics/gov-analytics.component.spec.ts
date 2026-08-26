import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GovAnalyticsComponent } from './gov-analytics.component';

describe('GovAnalyticsComponent', () => {
  let component: GovAnalyticsComponent;
  let fixture: ComponentFixture<GovAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovAnalyticsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GovAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
