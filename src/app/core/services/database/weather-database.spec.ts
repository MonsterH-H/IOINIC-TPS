import { TestBed } from '@angular/core/testing';

import { WeatherDatabase } from './weather-database';

describe('WeatherDatabase', () => {
  let service: WeatherDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WeatherDatabase);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
