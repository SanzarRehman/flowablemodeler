import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BpmnModelerComponent } from './components/bpmn-modeler.component';

const routes: Routes = [
  {
    path: '',
    component: BpmnModelerComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BpmnRoutingModule { }
