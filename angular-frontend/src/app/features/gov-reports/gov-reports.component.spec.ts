import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GovReportsComponent } from './gov-reports.component';

describe('GovReportsComponent', () => {
  let component: GovReportsComponent;
  let fixture: ComponentFixture<GovReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovReportsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GovReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
