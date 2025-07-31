import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BpmnRoutingModule } from './bpmn-routing-module';
import { BpmnModelerComponent } from './components/bpmn-modeler.component';
import { PropertiesModule } from '../properties/properties-module';
import { SharedModule } from '../../shared/shared-module';

@NgModule({
  declarations: [
    BpmnModelerComponent
  ],
  imports: [
    CommonModule,
    BpmnRoutingModule,
    PropertiesModule,
    SharedModule
  ]
})
export class BpmnModule { }
