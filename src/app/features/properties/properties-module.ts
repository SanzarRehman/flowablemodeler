import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { FlowablePropertiesService } from './services/flowable-properties.service';
import { FlowablePropertiesProviderService } from './services/flowable-properties-provider.service';
import { PropertiesPanelService } from './services/properties-panel.service';
import { PropertiesPanelComponent } from './components/properties-panel.component';

@NgModule({
  declarations: [
    PropertiesPanelComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  providers: [
    FlowablePropertiesService,
    FlowablePropertiesProviderService,
    PropertiesPanelService
  ],
  exports: [
    PropertiesPanelComponent
  ]
})
export class PropertiesModule { }
