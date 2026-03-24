import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonMenuButton,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { barbellOutline, gridOutline, resizeOutline, swapVerticalOutline, thermometerOutline } from 'ionicons/icons';

import { ConversionResultComponent } from '../components/conversion-result/conversion-result.component';
import { ConverterService, Unit, UnitType } from '../services/converter.service';

@Component({
  selector: 'app-converter',
  templateUrl: './converter.page.html',
  styleUrls: ['./converter.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonMenuButton,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    ConversionResultComponent,
  ],
})
export class ConverterPage implements OnInit {
  private readonly converterService = inject(ConverterService);

  types: UnitType[] = [];
  selectedType: UnitType = 'Length';
  units: Unit[] = [];
  fromUnit?: Unit;
  toUnit?: Unit;
  fromValue = 1;
  toValue = 1;

  constructor() {
    addIcons({ barbellOutline, gridOutline, resizeOutline, swapVerticalOutline, thermometerOutline });
  }

  ngOnInit(): void {
    this.types = this.converterService.getTypes();
    this.onTypeChange();
  }

  onTypeChange(): void {
    this.units = this.converterService.getUnits(this.selectedType);
    this.fromUnit = this.units[0];
    this.toUnit = this.units[1];
    this.updateConversion('from');
  }

  updateConversion(direction: 'from' | 'to'): void {
    if (!this.fromUnit || !this.toUnit) {
      return;
    }

    if (direction === 'from') {
      this.toValue = this.converterService.convert(this.fromValue, this.fromUnit, this.toUnit, this.selectedType);
      return;
    }

    this.fromValue = this.converterService.convert(this.toValue, this.toUnit, this.fromUnit, this.selectedType);
  }

  swapUnits(): void {
    const temp = this.fromUnit;
    this.fromUnit = this.toUnit;
    this.toUnit = temp;
    this.updateConversion('from');
  }

  getResultText(): string {
    if (!this.fromUnit || !this.toUnit) {
      return '';
    }

    const rate = this.converterService.convert(1, this.fromUnit, this.toUnit, this.selectedType);
    return `1 <strong>${this.fromUnit.label}</strong> est egal a <strong>${rate.toFixed(4)} ${this.toUnit.label}</strong>`;
  }

  getTypeIcon(type: UnitType): string {
    const icons: Record<UnitType, string> = {
      Length: 'resize-outline',
      Weight: 'barbell-outline',
      Temperature: 'thermometer-outline',
      Area: 'grid-outline',
    };

    return icons[type];
  }
}
