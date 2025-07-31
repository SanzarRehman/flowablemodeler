import { Component, ElementRef, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import BpmnModeler from 'bpmn-js/lib/Modeler';
import { PropertiesPanelService, SelectedElementInfo } from '../../properties/services/properties-panel.service';
import { FlowableProperties } from '../../properties/models/flowable-properties.interface';
import flowableModdleExtension from '../providers/flowable-moddle-extension';
import flowablePropertiesProviderModule from '../providers/flowable-properties-provider';

@Component({
    selector: 'app-bpmn-modeler',
    standalone: false,
    template: `
    <app-layout style="
    height: -webkit-fill-available" [showHeader]="true" [showSidebar]="true">
      <div slot="header" class="modeler-header">
        <div class="header-info">
          <h2>BPMN Modeler</h2>
          <p>Business Process Model and Notation Designer</p>
        </div>
        <div class="modeler-controls">
          <button class="control-btn" (click)="zoomIn()" title="Zoom In">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              <path d="M12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z"/>
            </svg>
          </button>
          <button class="control-btn" (click)="zoomOut()" title="Zoom Out">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              <path d="M7 9h5v1H7z"/>
            </svg>
          </button>
          <button class="control-btn" (click)="zoomToFit()" title="Zoom to Fit">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 9H7v2h2V9zm4 0h-2v2h2V9zm4 0h-2v2h2V9zM7 13h2v2H7v-2zm8 0h2v2h-2v-2zm-4 0h2v2h-2v-2z"/>
            </svg>
          </button>
          <button class="control-btn" (click)="resetZoom()" title="Reset Zoom">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div class="modeler-canvas" #bpmnContainer></div>
      
      <div slot="sidebar">
        <app-properties-panel
          [selectedElement]="selectedElementInfo?.element"
          [elementType]="selectedElementInfo?.elementType || ''"
          [properties]="selectedElementInfo?.properties || {}"
          (propertiesChange)="onPropertiesChange($event)">
        </app-properties-panel>
      </div>
    </app-layout>
  `,
    styles: [`
    :host {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .modeler-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 100%;
      background-color: #ffffff;
    }

    .modeler-header {
      flex-shrink: 0;
      padding: 1.5rem 2rem;
      background-color: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      min-height: auto;
    }

    .modeler-header .header-info {
      display: flex;
      flex-direction: column;
    }

    .modeler-header h2 {
      margin: 0 0 0.25rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #212529;
    }

    .modeler-header p {
      margin: 0;
      font-size: 0.875rem;
      color: #6c757d;
    }

    .modeler-controls {
      display: flex;
      gap: 0.5rem;
    }

    .control-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      height: 2.5rem;
      border: 1px solid #dee2e6;
      background-color: white;
      border-radius: 0.375rem;
      cursor: pointer;
      transition: all 0.2s ease;
      color: #6c757d;
    }

    .control-btn:hover {
      background-color: #f8f9fa;
      border-color: #adb5bd;
      color: #495057;
    }

    .control-btn:active {
      background-color: #e9ecef;
      transform: translateY(1px);
    }

    .control-btn svg {
      width: 1.25rem;
      height: 1.25rem;
    }

    .modeler-canvas {
      flex: 1;
      position: relative;
      background-color: #ffffff;
      height: 100%;
    }

    .modeler-canvas :global(.djs-container) {
      width: 100% !important;
      height: 100% !important;
    }

    .modeler-canvas :global(.djs-palette) {
      left: 20px;
      top: 20px;
      z-index: 100;
    }

    .modeler-canvas :global(.djs-palette .djs-palette-entries) {
      background-color: white;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .modeler-canvas :global(.djs-palette .entry) {
      cursor: pointer;
    }

    .modeler-canvas :global(.djs-palette .entry:hover) {
      background-color: #f0f0f0;
    }

    .modeler-canvas :global(.bjs-powered-by) {
      display: none;
    }

    @media (max-width: 768px) {
      .modeler-header {
        padding: 1rem;
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .modeler-controls {
        align-self: stretch;
        justify-content: center;
      }
    }
  `]
})
export class BpmnModelerComponent implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('bpmnContainer', { static: true }) bpmnContainer!: ElementRef;

    private bpmnModeler!: BpmnModeler;
    selectedElementInfo: SelectedElementInfo | null = null;

    private readonly initialDiagram = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:flowable="http://flowable.org/bpmn" id="Definitions_1" targetNamespace="http://bpmn.io/schema/bpmn" exporter="Flowable Modeler" exporterVersion="1.0.0">
  <bpmn:process id="Process_1" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" />
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">
      <bpmndi:BPMNShape id="_BPMNShape_StartEvent_2" bpmnElement="StartEvent_1">
        <dc:Bounds x="179" y="99" width="36" height="36" />
      </bpmndi:BPMNShape>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`;

    constructor(private propertiesPanelService: PropertiesPanelService) { }

    ngOnInit(): void {
        // Subscribe to selected element changes from properties panel service
        this.propertiesPanelService.selectedElement$.subscribe(elementInfo => {
            this.selectedElementInfo = elementInfo;
        });
    }

    ngAfterViewInit(): void {
        this.initializeBpmnModeler();
    }

    ngOnDestroy(): void {
        if (this.bpmnModeler) {
            this.bpmnModeler.destroy();
        }
    }

    private async initializeBpmnModeler(): Promise<void> {
        try {
            // Initialize BPMN modeler with Flowable extensions and drag-and-drop capabilities
            this.bpmnModeler = new BpmnModeler({
                container: this.bpmnContainer.nativeElement,
                moddleExtensions: {
                    flowable: flowableModdleExtension
                },
                additionalModules: [
                    flowablePropertiesProviderModule
                ]
            });

            // Set the modeler instance in the properties panel service
            this.propertiesPanelService.setModelerInstance(this.bpmnModeler);

            // Import initial diagram
            await this.bpmnModeler.importXML(this.initialDiagram);

            // Set up event listeners for interactions
            this.setupEventListeners();

            // Ensure palette is visible
            this.ensurePaletteVisibility();

            // Zoom to fit the initial diagram
            this.zoomToFit();

        } catch (error) {
            console.error('Error initializing BPMN modeler:', error);
        }
    }

    private ensurePaletteVisibility(): void {
        try {
            const palette = this.bpmnModeler.get('palette') as any;
            if (palette) {
                // Force palette to be open/visible
                palette.open();
                console.log('Palette is available and opened');
            } else {
                console.warn('Palette service not available');
            }
        } catch (error) {
            console.warn('Could not access palette service:', error);
        }
    }

    private setupEventListeners(): void {
        const eventBus = this.bpmnModeler.get('eventBus') as any;

        // Listen for element selection changes
        eventBus.on('selection.changed', (event: any) => {
            const selectedElements = event.newSelection;
            if (selectedElements && selectedElements.length === 1) {
                // Single element selected - update properties panel
                this.propertiesPanelService.updateSelectedElement(selectedElements[0]);
            } else {
                // No selection or multiple selection - clear properties panel
                this.propertiesPanelService.clearSelection();
            }
        });

        // Listen for element modifications
        eventBus.on('element.changed', (event: any) => {
            // Update properties panel if the changed element is currently selected
            const currentSelection = this.propertiesPanelService.getCurrentSelection();
            if (currentSelection && currentSelection.element.id === event.element.id) {
                this.propertiesPanelService.updateSelectedElement(event.element);
            }
        });

        // Listen for shape creation (drag-and-drop result)
        eventBus.on('shape.added', (event: any) => {
            console.log('Shape added:', event.element);
        });

        // Listen for connection creation
        eventBus.on('connection.added', (event: any) => {
            console.log('Connection added:', event.element);
        });
    }

    // Zoom control methods
    zoomIn(): void {
        if (this.bpmnModeler) {
            const zoomScroll = this.bpmnModeler.get('zoomScroll') as any;
            zoomScroll.stepZoom(1);
        }
    }

    zoomOut(): void {
        if (this.bpmnModeler) {
            const zoomScroll = this.bpmnModeler.get('zoomScroll') as any;
            zoomScroll.stepZoom(-1);
        }
    }

    zoomToFit(): void {
        if (this.bpmnModeler) {
            const canvas = this.bpmnModeler.get('canvas') as any;
            canvas.zoom('fit-viewport');
        }
    }

    resetZoom(): void {
        if (this.bpmnModeler) {
            const canvas = this.bpmnModeler.get('canvas') as any;
            canvas.zoom(1.0);
            canvas.viewbox({ x: 0, y: 0, width: 1000, height: 1000 });
        }
    }

    // Public methods for external access
    async importDiagram(xml: string): Promise<void> {
        if (this.bpmnModeler) {
            try {
                await this.bpmnModeler.importXML(xml);
                this.zoomToFit();
            } catch (error) {
                console.error('Error importing diagram:', error);
                throw error;
            }
        }
    }

    async exportDiagram(): Promise<string> {
        if (this.bpmnModeler) {
            try {
                const result = await this.bpmnModeler.saveXML({ format: true });
                return result.xml || '';
            } catch (error) {
                console.error('Error exporting diagram:', error);
                throw error;
            }
        }
        return '';
    }

    getModeler(): BpmnModeler | null {
        return this.bpmnModeler || null;
    }

    // Handle property changes from the properties panel
    onPropertiesChange(properties: FlowableProperties): void {
        this.propertiesPanelService.updateElementProperties(properties);
    }
}