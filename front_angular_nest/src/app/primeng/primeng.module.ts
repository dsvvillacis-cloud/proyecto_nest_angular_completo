import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// Módulos de PrimeNG centralizados
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { RippleModule } from 'primeng/ripple';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { RatingModule } from 'primeng/rating';
import { DropdownModule } from 'primeng/dropdown';

const PRIMENG_MODULES = [
  ButtonModule,
  PasswordModule,
  InputTextModule,
  CheckboxModule,
  RippleModule,
  TableModule,
  DialogModule,
  ToolbarModule,
  RatingModule,
  DropdownModule,
];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ...PRIMENG_MODULES,
  ],
  exports: [
    ...PRIMENG_MODULES,
  ],
})
export class PrimengModule {}