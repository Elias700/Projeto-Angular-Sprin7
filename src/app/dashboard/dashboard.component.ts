import { Component, OnDestroy, OnInit } from '@angular/core';
import { DashboardService } from '../services/dashboard.service';
import { Veiculo } from '../models/veiculo.model';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CarroVin } from '../utils/carroVinInterface';
import { Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs/operators';
import { MenuComponent } from '../menu/menu.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MenuComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  vehicles: Veiculo[] = [];
  selectedVehicle: Veiculo | null = null;
  carVin?: CarroVin | undefined;

  private subs = new Subscription();

  private vehicleVinMap: Record<string, string> = {
    '1': '2FRHDUYS2Y63NHD22454',
    '2': '2RFAASDY54E4HDU34874',
    '3': '2FRHDUYS2Y63NHD22455',
    '4': '2RFAASDY54E4HDU34875',
  };

  selectCarForms = new FormGroup({
    carId: new FormControl<string | null>(null),
  });

  vinForm = new FormGroup({
    vin: new FormControl<string | null>(null),
  });

  constructor(private dashboardservice: DashboardService) {}

  ngOnInit(): void {
    this.subs.add(
      this.dashboardservice.getVehicles().subscribe({
        next: (res) => {
          this.vehicles = res.vehicles ?? [];
        },
        error: (err) => {
          console.error('Erro ao carregar veículos', err);
          this.vehicles = [];
        }
      })
    );

    this.subs.add(
      this.selectCarForms.controls.carId.valueChanges.subscribe((id) => {
        if (!id) {
          this.selectedVehicle = null;
          this.carVin = undefined;
          return;
        }
        const found = this.vehicles.find(v => String(v.id) === String(id));
        this.selectedVehicle = found ?? null;

        const mappedVin = this.vehicleVinMap[String(id)];
        if (mappedVin) {
          const subVin = this.dashboardservice.buscarVin(mappedVin).subscribe({
            next: (res) => this.carVin = res,
            error: (err) => {
              console.error('Erro buscar VIN por seleção', err);
              this.carVin = undefined;
            }
          });
          this.subs.add(subVin);
        } else {
          this.carVin = undefined;
        }
      })
    );

    this.subs.add(
      this.vinForm.controls.vin.valueChanges.pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter((v): v is string => v !== null && String(v).trim().length > 0),
        switchMap((value) => this.dashboardservice.buscarVin(value.trim()))
      ).subscribe({
        next: (res) => { this.carVin = res; },
        error: (err) => {
          console.error('Erro buscar VIN via input', err);
          this.carVin = undefined;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
