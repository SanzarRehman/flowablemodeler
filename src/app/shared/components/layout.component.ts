import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-layout',
  standalone: false,
  template: `
    <div class="layout-container">
      <div class="layout-header" *ngIf="showHeader">
        <ng-content select="[slot=header]"></ng-content>
      </div>
      <div class="layout-content">
        <ng-content></ng-content>
      </div>
      <div class="layout-sidebar" *ngIf="showSidebar">
        <ng-content select="[slot=sidebar]"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .layout-container {
      display: grid;
      height: 100%;
      grid-template-areas: 
        "header header"
        "content sidebar";
      grid-template-rows: auto 1fr;
      grid-template-columns: 1fr 350px;
      gap: 0;
    }

    .layout-container.no-sidebar {
      grid-template-areas: 
        "header"
        "content";
      grid-template-columns: 1fr;
    }

    .layout-container.no-header {
      grid-template-areas: 
        "content sidebar";
      grid-template-rows: 1fr;
    }

    .layout-container.no-header.no-sidebar {
      grid-template-areas: "content";
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
    }

    .layout-header {
      grid-area: header;
      background-color: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
    }

    .layout-content {
      grid-area: content;
      overflow: hidden;
      background-color: #ffffff;
    }

    .layout-sidebar {
      grid-area: sidebar;
      width: 350px;
      background-color: #f8f9fa;
      border-left: 1px solid #e9ecef;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    @media (max-width: 768px) {
      .layout-container {
        grid-template-areas: 
          "header"
          "content";
        grid-template-columns: 1fr;
      }

      .layout-sidebar {
        display: none;
      }
    }
  `]
})
export class LayoutComponent {
  @Input() showHeader: boolean = true;
  @Input() showSidebar: boolean = false;
}