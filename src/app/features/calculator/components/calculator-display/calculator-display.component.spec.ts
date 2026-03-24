import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CalculatorDisplayComponent } from './calculator-display.component';

describe('CalculatorDisplayComponent', () => {
  let component: CalculatorDisplayComponent;
  let fixture: ComponentFixture<CalculatorDisplayComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [CalculatorDisplayComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CalculatorDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
