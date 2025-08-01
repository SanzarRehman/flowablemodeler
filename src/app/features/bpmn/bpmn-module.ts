import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BpmnRoutingModule } from './bpmn-routing-module';
import { BpmnModelerComponent } from './components/bpmn-modeler.component';
import { BpmnPropertiesPanelComponent } from './components/bpmn-properties-panel.component';
import { SharedModule } from '../../shared/shared-module';

@NgModule({
  declarations: [
    BpmnModelerComponent,
    BpmnPropertiesPanelComponent
  ],
  imports: [
    CommonModule,
    BpmnRoutingModule,
    SharedModule
  ]
})
export class BpmnModule { }
