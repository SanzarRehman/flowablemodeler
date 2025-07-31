import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DmnRoutingModule } from './dmn-routing-module';
import { DmnModelerComponent } from './components/dmn-modeler.component';

@NgModule({
  declarations: [
    DmnModelerComponent
  ],
  imports: [
    CommonModule,
    DmnRoutingModule
  ]
})
export class DmnModule { }
