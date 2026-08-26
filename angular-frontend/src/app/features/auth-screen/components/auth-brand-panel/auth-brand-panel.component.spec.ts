import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthBrandPanelComponent } from './auth-brand-panel.component';

describe('AuthBrandPanelComponent', () => {
  let component: AuthBrandPanelComponent;
  let fixture: ComponentFixture<AuthBrandPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthBrandPanelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthBrandPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
