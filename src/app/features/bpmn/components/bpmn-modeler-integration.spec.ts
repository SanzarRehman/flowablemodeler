import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BpmnModelerComponent } from './bpmn-modeler.component';
import { PropertiesPanelService } from '../../properties/services/properties-panel.service';
import { FlowablePropertiesService } from '../../properties/services/flowable-properties.service';
import { SharedModule } from '../../../shared/shared-module';
import { PropertiesModule } from '../../properties/properties-module';

describe('BpmnModelerComponent - Flowable Integration', () => {
  let component: BpmnModelerComponent;
  let fixture: ComponentFixture<BpmnModelerComponent>;
  let propertiesPanelService: PropertiesPanelService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BpmnModelerComponent],
      imports: [SharedModule, PropertiesModule],
      providers: [
        PropertiesPanelService,
        FlowablePropertiesService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BpmnModelerComponent);
    component = fixture.componentInstance;
    propertiesPanelService = TestBed.inject(PropertiesPanelService);
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize BPMN modeler with Flowable extensions', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const modeler = component.getModeler();
    expect(modeler).toBeTruthy();

    // Verify that the modeler has the Flowable extensions loaded
    const moddleExtensions = (modeler as any)._moddleExtensions;
    expect(moddleExtensions).toBeTruthy();
    expect(moddleExtensions.flowable).toBeTruthy();
  });

  it('should have Flowable properties provider available', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const modeler = component.getModeler();
    expect(modeler).toBeTruthy();

    // Try to get the Flowable properties provider
    try {
      const flowablePropertiesProvider = modeler!.get('flowablePropertiesProvider');
      expect(flowablePropertiesProvider).toBeTruthy();
    } catch (error) {
      // If the provider is not available, the test should fail
      fail('Flowable properties provider should be available');
    }
  });

  it('should import BPMN with Flowable namespace', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const modeler = component.getModeler();
    expect(modeler).toBeTruthy();

    const flowableBpmn = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" 
                  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" 
                  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" 
                  xmlns:di="http://www.omg.org/spec/DD/20100524/DI" 
                  xmlns:flowable="http://flowable.org/bpmn" 
                  id="Definitions_1" 
                  targetNamespace="http://bpmn.io/schema/bpmn">
  <bpmn:process id="Process_1" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" />
    <bpmn:userTask id="UserTask_1" name="Test User Task">
      <bpmn:extensionElements>
        <flowable:properties>
          <flowable:property name="assignee" value="john" />
          <flowable:property name="async" value="true" />
        </flowable:properties>
      </bpmn:extensionElements>
    </bpmn:userTask>
    <bpmn:endEvent id="EndEvent_1" />
    <bpmn:sequenceFlow id="Flow_1" sourceRef="StartEvent_1" targetRef="UserTask_1" />
    <bpmn:sequenceFlow id="Flow_2" sourceRef="UserTask_1" targetRef="EndEvent_1" />
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">
      <bpmndi:BPMNShape id="_BPMNShape_StartEvent_2" bpmnElement="StartEvent_1">
        <dc:Bounds x="179" y="99" width="36" height="36" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Activity_1" bpmnElement="UserTask_1">
        <dc:Bounds x="270" y="77" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Event_1" bpmnElement="EndEvent_1">
        <dc:Bounds x="432" y="99" width="36" height="36" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="Flow_1_di" bpmnElement="Flow_1">
        <di:waypoint x="215" y="117" />
        <di:waypoint x="270" y="117" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_2_di" bpmnElement="Flow_2">
        <di:waypoint x="370" y="117" />
        <di:waypoint x="432" y="117" />
      </bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`;

    try {
      await component.importDiagram(flowableBpmn);
      
      // If we get here, the import was successful
      expect(true).toBe(true);
      
      // Verify that we can export the diagram with Flowable extensions
      const exportedXml = await component.exportDiagram();
      expect(exportedXml).toContain('xmlns:flowable="http://flowable.org/bpmn"');
      expect(exportedXml).toContain('flowable:properties');
      
    } catch (error) {
      fail(`Failed to import BPMN with Flowable extensions: ${error}`);
    }
  });

  it('should handle element selection and extract Flowable properties', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    const modeler = component.getModeler();
    expect(modeler).toBeTruthy();

    // Import a diagram with Flowable properties
    const flowableBpmn = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" 
                  xmlns:flowable="http://flowable.org/bpmn" 
                  id="Definitions_1">
  <bpmn:process id="Process_1" isExecutable="true">
    <bpmn:userTask id="UserTask_1" name="Test User Task">
      <bpmn:extensionElements>
        <flowable:properties>
          <flowable:property name="assignee" value="john" />
          <flowable:property name="async" value="true" />
        </flowable:properties>
      </bpmn:extensionElements>
    </bpmn:userTask>
  </bpmn:process>
</bpmn:definitions>`;

    await component.importDiagram(flowableBpmn);

    // Get the element registry and select the user task
    const elementRegistry = modeler!.get('elementRegistry') as any;
    const userTask = elementRegistry.get('UserTask_1');
    
    expect(userTask).toBeTruthy();
    expect(userTask.businessObject.name).toBe('Test User Task');

    // Simulate element selection
    propertiesPanelService.updateSelectedElement(userTask);

    // Verify that the properties panel service received the element
    const selectedElement = propertiesPanelService.getCurrentSelection();
    expect(selectedElement).toBeTruthy();
    expect(selectedElement!.element.id).toBe('UserTask_1');
  });
});