import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';

import { PropertiesPanelComponent } from './properties-panel.component';
import { FlowablePropertiesService } from '../services/flowable-properties.service';
import { FlowableElementType, FlowableProperties } from '../models/flowable-properties.interface';

describe('PropertiesPanelComponent Integration', () => {
  let component: PropertiesPanelComponent;
  let fixture: ComponentFixture<PropertiesPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PropertiesPanelComponent],
      imports: [ReactiveFormsModule],
      providers: [FlowablePropertiesService]
    }).compileComponents();

    fixture = TestBed.createComponent(PropertiesPanelComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty form', () => {
    fixture.detectChanges();
    expect(component.propertiesForm).toBeTruthy();
    expect(Object.keys(component.propertiesForm.controls).length).toBe(0);
  });

  it('should update properties panel when element is selected', () => {
    const mockElement = {
      id: 'UserTask_1',
      businessObject: {
        id: 'UserTask_1',
        name: 'Test User Task',
        $type: 'bpmn:UserTask'
      }
    };

    const mockProperties: FlowableProperties = {
      id: 'UserTask_1',
      name: 'Test User Task',
      assignee: 'testUser'
    };

    // Set inputs
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;

    // Trigger change detection
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });

    // Verify properties are set
    expect(component.propertySchemas.length).toBeGreaterThan(0);
    expect(Object.keys(component.propertyGroups).length).toBeGreaterThan(0);
    expect(Object.keys(component.propertiesForm.controls).length).toBeGreaterThan(0);
  });

  it('should emit property changes when form values change', (done) => {
    const mockElement = {
      id: 'UserTask_1',
      businessObject: {
        id: 'UserTask_1',
        name: 'Test User Task',
        $type: 'bpmn:UserTask'
      }
    };

    const mockProperties: FlowableProperties = {
      id: 'UserTask_1',
      name: 'Test User Task'
    };

    // Set inputs
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;

    // Trigger change detection
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });

    // Subscribe to property changes
    component.propertiesChange.subscribe((updatedProperties) => {
      expect(updatedProperties.name).toBe('Updated Task Name');
      done();
    });

    // Simulate form value change
    setTimeout(() => {
      const nameControl = component.propertiesForm.get('name');
      if (nameControl) {
        nameControl.setValue('Updated Task Name');
      }
    }, 100);
  });

  it('should validate properties correctly', () => {
    const mockElement = {
      id: 'ServiceTask_1',
      businessObject: {
        id: 'ServiceTask_1',
        name: 'Test Service Task',
        $type: 'bpmn:ServiceTask'
      }
    };

    const mockProperties: FlowableProperties = {
      id: 'ServiceTask_1',
      name: 'Test Service Task'
      // Missing required implementation (class, expression, or delegateExpression)
    };

    // Set inputs
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.SERVICE_TASK;
    component.properties = mockProperties;

    // Trigger change detection
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.SERVICE_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });

    // Check validation result
    expect(component.validationResult).toBeTruthy();
    expect(component.validationResult.errors.length).toBeGreaterThan(0);
    expect(component.validationResult.valid).toBeFalse();
  });

  it('should group properties by category', () => {
    const mockElement = {
      id: 'UserTask_1',
      businessObject: {
        id: 'UserTask_1',
        name: 'Test User Task',
        $type: 'bpmn:UserTask'
      }
    };

    const mockProperties: FlowableProperties = {
      id: 'UserTask_1',
      name: 'Test User Task'
    };

    // Set inputs
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;

    // Trigger change detection
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });

    // Check that properties are grouped
    expect(component.propertyGroups).toBeTruthy();
    expect(Object.keys(component.propertyGroups).length).toBeGreaterThan(0);
    expect(component.propertyGroups['General']).toBeTruthy();
  });

  it('should handle group expansion/collapse', () => {
    // Initially, General group should be expanded
    expect(component.isGroupExpanded('General')).toBeTrue();

    // Toggle group
    component.toggleGroup('General');
    expect(component.isGroupExpanded('General')).toBeFalse();

    // Toggle again
    component.toggleGroup('General');
    expect(component.isGroupExpanded('General')).toBeTrue();
  });
});