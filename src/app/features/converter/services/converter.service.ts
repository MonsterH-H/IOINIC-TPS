import { Injectable } from '@angular/core';

export type UnitType = 'Length' | 'Weight' | 'Temperature' | 'Area';

export interface Unit {
  name: string;
  label: string;
  factor: number; // Factor relative to a base unit (e.g. meter for Length)
  base?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ConverterService {
  private unitData: Record<UnitType, Unit[]> = {
    Length: [
      { name: 'm', label: 'Mètres', factor: 1, base: true },
      { name: 'km', label: 'Kilomètres', factor: 0.001 },
      { name: 'cm', label: 'Centimètres', factor: 100 },
      { name: 'mm', label: 'Millimètres', factor: 1000 },
      { name: 'in', label: 'Pouces', factor: 39.3701 },
      { name: 'ft', label: 'Pieds', factor: 3.28084 }
    ],
    Weight: [
      { name: 'kg', label: 'Kilogrammes', factor: 1, base: true },
      { name: 'g', label: 'Grammes', factor: 1000 },
      { name: 'mg', label: 'Milligrammes', factor: 1000000 },
      { name: 'lb', label: 'Livres', factor: 2.20462 },
      { name: 'oz', label: 'Onces', factor: 35.274 }
    ],
    Area: [
      { name: 'm2', label: 'Mètres Carrés', factor: 1, base: true },
      { name: 'km2', label: 'Kilomètres Carrés', factor: 0.000001 },
      { name: 'ha', label: 'Hectares', factor: 0.0001 },
      { name: 'acre', label: 'Acres', factor: 0.000247105 }
    ],
    Temperature: [
      { name: 'C', label: 'Celsius', factor: 1, base: true },
      { name: 'F', label: 'Fahrenheit', factor: 1 }, // Special handling needed
      { name: 'K', label: 'Kelvin', factor: 1 }      // Special handling needed
    ]
  };

  constructor() { }

  getTypes(): UnitType[] {
    return Object.keys(this.unitData) as UnitType[];
  }

  getUnits(type: UnitType): Unit[] {
    return this.unitData[type];
  }

  convert(value: number, from: Unit, to: Unit, type: UnitType): number {
    if (type === 'Temperature') {
      return this.convertTemperature(value, from.name, to.name);
    }
    
    // value / fromFactor = (value in base unit)
    // (value in base unit) * toFactor = (value in toUnit)
    const inBase = value / from.factor;
    return inBase * to.factor;
  }

  private convertTemperature(value: number, from: string, to: string): number {
    let celsius = value;
    if (from === 'F') celsius = (value - 32) * 5 / 9;
    else if (from === 'K') celsius = value - 273.15;

    if (to === 'C') return celsius;
    if (to === 'F') return (celsius * 9 / 5) + 32;
    if (to === 'K') return celsius + 273.15;
    return value;
  }
}
