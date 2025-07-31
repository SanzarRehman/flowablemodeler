import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { FlowablePropertiesService } from './services/flowable-properties.service';
import { FlowablePropertiesProviderService } from './services/flowable-properties-provider.service';
import { PropertiesPanelService } from './services/properties-panel.service';
import { ExecutionListenerService } from './services/execution-listener.service';
import { TaskListenerService } from './services/task-listener.service';

import { PropertiesPanelComponent } from './components/properties-panel.component';
import { ExecutionListenerPanelComponent } from './components/execution-listener-panel.component';
import { TaskListenerPanelComponent } from './components/task-listener-panel.component';

@NgModule({
  declarations: [
    PropertiesPanelComponent,
    ExecutionListenerPanelComponent,
    TaskListenerPanelComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [
    FlowablePropertiesService,
    FlowablePropertiesProviderService,
    PropertiesPanelService,
    ExecutionListenerService,
    TaskListenerService
  ],
  exports: [
    PropertiesPanelComponent
  ]
})
export class PropertiesModule { }
