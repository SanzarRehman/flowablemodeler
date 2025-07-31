import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BpmnModelerComponent } from './bpmn-modeler.component';

describe('BpmnModelerComponent', () => {
  let component: BpmnModelerComponent;
  let fixture: ComponentFixture<BpmnModelerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BpmnModelerComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BpmnModelerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have zoom control methods', () => {
    expect(component.zoomIn).toBeDefined();
    expect(component.zoomOut).toBeDefined();
    expect(component.zoomToFit).toBeDefined();
    expect(component.resetZoom).toBeDefined();
  });

  it('should have import and export methods', () => {
    expect(component.importDiagram).toBeDefined();
    expect(component.exportDiagram).toBeDefined();
    expect(component.getModeler).toBeDefined();
  });

  it('should initialize with null modeler before view init', () => {
    expect(component.getModeler()).toBeNull();
  });
});