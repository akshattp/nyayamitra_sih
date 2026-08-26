import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GovAdminComponent } from './gov-admin.component';

describe('GovAdminComponent', () => {
  let component: GovAdminComponent;
  let fixture: ComponentFixture<GovAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GovAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
