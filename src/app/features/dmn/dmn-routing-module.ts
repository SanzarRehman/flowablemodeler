import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DmnModelerComponent } from './components/dmn-modeler.component';

const routes: Routes = [
  {
    path: '',
    component: DmnModelerComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DmnRoutingModule { }
