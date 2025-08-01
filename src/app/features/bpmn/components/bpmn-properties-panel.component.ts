import { Component, ElementRef, OnInit, OnDestroy, ViewChild, Input } from '@angular/core';
import { PropertiesPanel } from 'bpmn-js-properties-panel';
import { 
  BpmnPropertiesPanelModule,
  BpmnPropertiesProviderModule 
} from 'bpmn-js-properties-panel';

@Component({
  selector: 'app-bpmn-properties-panel',
  standalone: false,
  template: `
    <div class="properties-panel-container">
      <div class="properties-panel-header">
        <h3>Properties</h3>
      </div>
      <div class="properties-panel-content" #propertiesPanelContainer></div>
    </div>
  `,
  styles: [`
    .properties-panel-container {
      height: 100%;
      display: flex;
      flex-direction: column;
      background-color: #ffffff;
      border-left: 1px solid #e9ecef;
    }

    .properties-panel-header {
      flex-shrink: 0;
      padding: 1rem;
      border-bottom: 1px solid #e9ecef;
      background-color: #f8f9fa;
    }

    .properties-panel-header h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #212529;
    }

    .properties-panel-content {
      flex: 1;
      overflow-y: auto;
      min-height: 0;
    }

    .properties-panel-content :global(.bio-properties-panel) {
      height: 100%;
    }

    .properties-panel-content :global(.bio-properties-panel-header) {
      padding: 0.75rem 1rem;
      background-color: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .properties-panel-content :global(.bio-properties-panel-group) {
      border-bottom: 1px solid #e9ecef;
    }

    .properties-panel-content :global(.bio-properties-panel-group-header) {
      padding: 0.75rem 1rem;
      background-color: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
      font-weight: 500;
      font-size: 0.875rem;
      cursor: pointer;
    }

    .properties-panel-content :global(.bio-properties-panel-group-header:hover) {
      background-color: #e9ecef;
    }

    .properties-panel-content :global(.bio-properties-panel-group-entries) {
      padding: 0;
    }

    .properties-panel-content :global(.bio-properties-panel-entry) {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #f8f9fa;
    }

    .properties-panel-content :global(.bio-properties-panel-entry:last-child) {
      border-bottom: none;
    }

    .properties-panel-content :global(.bio-properties-panel-label) {
      display: block;
      margin-bottom: 0.25rem;
      font-weight: 500;
      font-size: 0.8125rem;
      color: #495057;
    }

    .properties-panel-content :global(.bio-properties-panel-input) {
      width: 100%;
      padding: 0.375rem 0.5rem;
      border: 1px solid #ced4da;
      border-radius: 0.25rem;
      font-size: 0.8125rem;
      line-height: 1.5;
      color: #495057;
      background-color: #fff;
      background-clip: padding-box;
    }

    .properties-panel-content :global(.bio-properties-panel-input:focus) {
      border-color: #80bdff;
      outline: 0;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }

    .properties-panel-content :global(.bio-properties-panel-input:disabled) {
      background-color: #e9ecef;
      opacity: 1;
    }

    .properties-panel-content :global(.bio-properties-panel-checkbox) {
      margin-right: 0.5rem;
    }

    .properties-panel-content :global(.bio-properties-panel-select) {
      width: 100%;
      padding: 0.375rem 1.75rem 0.375rem 0.5rem;
      border: 1px solid #ced4da;
      border-radius: 0.25rem;
      font-size: 0.8125rem;
      line-height: 1.5;
      color: #495057;
      background-color: #fff;
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 0.5rem center;
      background-size: 16px 12px;
      appearance: none;
    }

    .properties-panel-content :global(.bio-properties-panel-select:focus) {
      border-color: #80bdff;
      outline: 0;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }

    .properties-panel-content :global(.bio-properties-panel-textarea) {
      width: 100%;
      padding: 0.375rem 0.5rem;
      border: 1px solid #ced4da;
      border-radius: 0.25rem;
      font-size: 0.8125rem;
      line-height: 1.5;
      color: #495057;
      background-color: #fff;
      background-clip: padding-box;
      resize: vertical;
      min-height: 2.5rem;
    }

    .properties-panel-content :global(.bio-properties-panel-textarea:focus) {
      border-color: #80bdff;
      outline: 0;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }

    .properties-panel-content :global(.bio-properties-panel-description) {
      font-size: 0.75rem;
      color: #6c757d;
      margin-top: 0.25rem;
    }

    .properties-panel-content :global(.bio-properties-panel-error) {
      color: #dc3545;
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }

    /* Empty state */
    .properties-panel-content :global(.bio-properties-panel-placeholder) {
      padding: 2rem 1rem;
      text-align: center;
      color: #6c757d;
      font-style: italic;
    }
  `]
})
export class BpmnPropertiesPanelComponent implements OnInit, OnDestroy {
  @ViewChild('propertiesPanelContainer', { static: true }) 
  propertiesPanelContainer!: ElementRef;

  @Input() modeler: any = null;

  private propertiesPanel: PropertiesPanel | null = null;

  ngOnInit(): void {
    // Properties panel will be initialized when modeler is set
  }

  ngOnDestroy(): void {
    this.destroyPropertiesPanel();
  }

  setModeler(modeler: any): void {
    this.modeler = modeler;
    this.initializePropertiesPanel();
  }

  private initializePropertiesPanel(): void {
    if (!this.modeler || !this.propertiesPanelContainer) {
      return;
    }

    try {
      // Destroy existing panel if any
      this.destroyPropertiesPanel();

      // Create new properties panel
      this.propertiesPanel = new PropertiesPanel({
        parent: this.propertiesPanelContainer.nativeElement,
        feelTooltipContainer: this.propertiesPanelContainer.nativeElement
      });

      // Attach the properties panel to the modeler
      this.propertiesPanel.attachTo(this.modeler);

      console.log('BPMN Properties Panel initialized successfully');
    } catch (error) {
      console.error('Error initializing BPMN Properties Panel:', error);
    }
  }

  private destroyPropertiesPanel(): void {
    if (this.propertiesPanel) {
      try {
        this.propertiesPanel.destroy();
        this.propertiesPanel = null;
      } catch (error) {
        console.warn('Error destroying properties panel:', error);
      }
    }
  }
}