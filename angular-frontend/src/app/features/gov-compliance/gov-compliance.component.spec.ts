import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GovComplianceComponent } from './gov-compliance.component';

describe('GovComplianceComponent', () => {
  let component: GovComplianceComponent;
  let fixture: ComponentFixture<GovComplianceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovComplianceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GovComplianceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
