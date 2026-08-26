import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaseAuditComponent } from './case-audit.component';

describe('CaseAuditComponent', () => {
  let component: CaseAuditComponent;
  let fixture: ComponentFixture<CaseAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseAuditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CaseAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
