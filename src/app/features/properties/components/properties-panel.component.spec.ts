import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { PropertiesPanelComponent } from './properties-panel.component';
import { FlowablePropertiesService } from '../services/flowable-properties.service';
import { FlowableElementType, FlowableProperties } from '../models/flowable-properties.interface';

describe('PropertiesPanelComponent', () => {
  let component: PropertiesPanelComponent;
  let fixture: ComponentFixture<PropertiesPanelComponent>;
  let flowablePropertiesService: jasmine.SpyObj<FlowablePropertiesService>;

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
    assignee: 'testUser',
    async: false
  };

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('FlowablePropertiesService', [
      'getPropertiesSchema',
      'getDefaultProperties',
      'validateAllProperties',
      'validateProperty'
    ]);

    await TestBed.configureTestingModule({
      declarations: [PropertiesPanelComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: FlowablePropertiesService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PropertiesPanelComponent);
    component = fixture.componentInstance;
    flowablePropertiesService = TestBed.inject(FlowablePropertiesService) as jasmine.SpyObj<FlowablePropertiesService>;

    // Setup default spy returns
    flowablePropertiesService.getPropertiesSchema.and.returnValue([
      {
        key: 'id',
        label: 'ID',
        type: 'text',
        required: true,
        group: 'General'
      },
      {
        key: 'name',
        label: 'Name',
        type: 'text',
        group: 'General'
      },
      {
        key: 'assignee',
        label: 'Assignee',
        type: 'text',
        group: 'Assignment'
      }
    ]);

    flowablePropertiesService.getDefaultProperties.and.returnValue({
      id: '',
      name: '',
      async: false
    });

    flowablePropertiesService.validateAllProperties.and.returnValue({
      valid: true,
      errors: [],
      warnings: []
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display no selection message when no element is selected', () => {
    fixture.detectChanges();
    
    const noSelectionElement = fixture.debugElement.query(By.css('.no-selection'));
    expect(noSelectionElement).toBeTruthy();
    
    const messageElement = noSelectionElement.query(By.css('h3'));
    expect(messageElement.nativeElement.textContent).toContain('No Element Selected');
  });

  it('should display properties panel when element is selected', () => {
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    const propertiesPanel = fixture.debugElement.query(By.css('.properties-panel'));
    expect(propertiesPanel).toBeTruthy();
    
    const elementTitle = fixture.debugElement.query(By.css('.element-title'));
    expect(elementTitle.nativeElement.textContent).toContain('Test User Task');
  });

  it('should group properties correctly', () => {
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    expect(component.propertyGroups['General']).toBeDefined();
    expect(component.propertyGroups['Assignment']).toBeDefined();
    expect(component.propertyGroups['General'].length).toBe(2);
    expect(component.propertyGroups['Assignment'].length).toBe(1);
  });

  it('should create form controls for all properties', () => {
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    expect(component.propertiesForm.get('id')).toBeTruthy();
    expect(component.propertiesForm.get('name')).toBeTruthy();
    expect(component.propertiesForm.get('assignee')).toBeTruthy();
    
    expect(component.propertiesForm.get('id')?.value).toBe('UserTask_1');
    expect(component.propertiesForm.get('name')?.value).toBe('Test User Task');
    expect(component.propertiesForm.get('assignee')?.value).toBe('testUser');
  });

  it('should emit property changes when form values change', (done) => {
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    component.propertiesChange.subscribe((updatedProperties) => {
      expect(updatedProperties.name).toBe('Updated Task Name');
      done();
    });
    
    // Simulate form value change
    component.propertiesForm.get('name')?.setValue('Updated Task Name');
  });

  it('should validate properties and display errors', () => {
    flowablePropertiesService.validateAllProperties.and.returnValue({
      valid: false,
      errors: [
        {
          property: 'id',
          message: 'ID is required',
          code: 'REQUIRED'
        }
      ],
      warnings: []
    });

    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = { ...mockProperties, id: '' };
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: { ...mockProperties, id: '' }, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    expect(component.validationResult.valid).toBeFalse();
    expect(component.validationResult.errors.length).toBe(1);
    
    const validationSummary = fixture.debugElement.query(By.css('.validation-summary'));
    expect(validationSummary).toBeTruthy();
  });

  it('should toggle property groups', () => {
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;
    
    fixture.detectChanges();
    
    expect(component.isGroupExpanded('General')).toBeTrue();
    
    component.toggleGroup('General');
    expect(component.isGroupExpanded('General')).toBeFalse();
    
    component.toggleGroup('General');
    expect(component.isGroupExpanded('General')).toBeTrue();
  });

  it('should reset form to default values', () => {
    const defaultProperties = {
      id: 'DefaultId',
      name: 'Default Name',
      async: false
    };
    
    flowablePropertiesService.getDefaultProperties.and.returnValue(defaultProperties);
    
    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.USER_TASK;
    component.properties = mockProperties;
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.USER_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: mockProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    // Change form values
    component.propertiesForm.get('name')?.setValue('Changed Name');
    
    // Reset to defaults
    component.resetToDefaults();
    
    expect(component.propertiesForm.get('id')?.value).toBe('DefaultId');
    expect(component.propertiesForm.get('name')?.value).toBe('Default Name');
  });

  it('should handle different input types correctly', () => {
    flowablePropertiesService.getPropertiesSchema.and.returnValue([
      {
        key: 'name',
        label: 'Name',
        type: 'text',
        group: 'General'
      },
      {
        key: 'documentation',
        label: 'Documentation',
        type: 'textarea',
        group: 'General'
      },
      {
        key: 'async',
        label: 'Asynchronous',
        type: 'boolean',
        group: 'Execution'
      },
      {
        key: 'priority',
        label: 'Priority',
        type: 'number',
        group: 'General'
      },
      {
        key: 'type',
        label: 'Type',
        type: 'select',
        options: [
          { value: 'java', label: 'Java Class' },
          { value: 'expression', label: 'Expression' }
        ],
        group: 'Implementation'
      }
    ]);

    const testProperties: FlowableProperties = {
      name: 'Test',
      documentation: 'Test docs',
      async: true,
      priority: '50',
      type: 'java' as any
    };

    component.selectedElement = mockElement;
    component.elementType = FlowableElementType.SERVICE_TASK;
    component.properties = testProperties;
    
    // Trigger ngOnChanges manually
    component.ngOnChanges({
      selectedElement: { currentValue: mockElement, previousValue: null, firstChange: true, isFirstChange: () => true },
      elementType: { currentValue: FlowableElementType.SERVICE_TASK, previousValue: '', firstChange: true, isFirstChange: () => true },
      properties: { currentValue: testProperties, previousValue: {}, firstChange: true, isFirstChange: () => true }
    });
    
    fixture.detectChanges();
    
    // Check that different input types are rendered
    const textInput = fixture.debugElement.query(By.css('input[type="text"]'));
    const textarea = fixture.debugElement.query(By.css('textarea'));
    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    const numberInput = fixture.debugElement.query(By.css('input[type="number"]'));
    const select = fixture.debugElement.query(By.css('select'));
    
    expect(textInput).toBeTruthy();
    expect(textarea).toBeTruthy();
    expect(checkbox).toBeTruthy();
    expect(numberInput).toBeTruthy();
    expect(select).toBeTruthy();
  });
});