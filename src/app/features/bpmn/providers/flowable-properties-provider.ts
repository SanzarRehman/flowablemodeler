import { is } from 'bpmn-js/lib/util/ModelUtil';
import { 
  FlowableProperties, 
  FlowableElementType, 
  ExecutionListener, 
  TaskListener, 
  InputOutput, 
  FormProperty, 
  FlowableField,
  FlowableScript,
  FormData,
  Connector,
  FlowableProperty
} from '../../properties/models/flowable-properties.interface';

/**
 * Flowable Properties Provider for bpmn-js
 * Extends bpmn-js with Flowable-specific properties and behaviors
 */
export class FlowablePropertiesProvider {
  
  constructor(private eventBus: any, private bpmnFactory: any, private elementRegistry: any, private modeling: any) {
    // Register provider with bpmn-js
    this.init();
  }

  private init(): void {
    // Listen for element updates to sync Flowable properties
    this.eventBus.on('element.changed', (event: any) => {
      this.handleElementChanged(event);
    });
  }

  /**
   * Get Flowable properties from a BPMN element
   */
  getFlowableProperties(element: any): FlowableProperties {
    const businessObject = element.businessObject;
    const properties: FlowableProperties = {
      id: businessObject.id,
      name: businessObject.name
    };

    // Extract AsyncCapable properties
    if (this.isAsyncCapable(element)) {
      properties.async = this.getBooleanExtensionProperty(businessObject, 'async');
      properties.asyncBefore = this.getBooleanExtensionProperty(businessObject, 'asyncBefore');
      properties.asyncAfter = this.getBooleanExtensionProperty(businessObject, 'asyncAfter');
      properties.exclusive = this.getBooleanExtensionProperty(businessObject, 'exclusive');
      properties.jobPriority = this.getExtensionProperty(businessObject, 'jobPriority');
    }

    // Extract ServiceTaskLike properties
    if (this.isServiceTaskLike(element)) {
      properties.class = this.getExtensionProperty(businessObject, 'class');
      properties.expression = this.getExtensionProperty(businessObject, 'expression');
      properties.delegateExpression = this.getExtensionProperty(businessObject, 'delegateExpression');
      properties.resultVariable = this.getExtensionProperty(businessObject, 'resultVariable');
      properties.skipExpression = this.getExtensionProperty(businessObject, 'skipExpression');
      properties.triggerable = this.getExtensionProperty(businessObject, 'triggerable');
      properties.useLocalScopeForResultVariable = this.getExtensionProperty(businessObject, 'useLocalScopeForResultVariable');
    }

    // Extract FormSupported properties
    if (this.isFormSupported(element)) {
      properties.formKey = this.getExtensionProperty(businessObject, 'formKey');
      properties.formFieldValidation = this.getBooleanExtensionProperty(businessObject, 'formFieldValidation');
      properties.formHandlerClass = this.getExtensionProperty(businessObject, 'formHandlerClass');
    }

    // Extract UserTask specific properties
    if (is(element, FlowableElementType.USER_TASK)) {
      properties.assignee = this.getExtensionProperty(businessObject, 'assignee');
      properties.candidateUsers = this.getExtensionProperty(businessObject, 'candidateUsers');
      properties.candidateGroups = this.getExtensionProperty(businessObject, 'candidateGroups');
      properties.dueDate = this.getExtensionProperty(businessObject, 'dueDate');
      properties.followUpDate = this.getExtensionProperty(businessObject, 'followUpDate');
      properties.priority = this.getExtensionProperty(businessObject, 'priority');
      properties.category = this.getExtensionProperty(businessObject, 'category');
    }

    // Extract Gateway properties
    if (this.isGateway(element)) {
      properties.defaultFlow = businessObject.default?.id;
    }

    // Extract Process properties
    if (is(element, FlowableElementType.PROCESS)) {
      properties.isExecutable = businessObject.isExecutable;
      properties.candidateStarterUsers = this.getExtensionProperty(businessObject, 'candidateStarterUsers');
      properties.candidateStarterGroups = this.getExtensionProperty(businessObject, 'candidateStarterGroups');
      properties.versionTag = this.getExtensionProperty(businessObject, 'versionTag');
      properties.historyLevel = this.getExtensionProperty(businessObject, 'historyLevel');
      properties.historyTimeToLive = this.getExtensionProperty(businessObject, 'historyTimeToLive');
    }

    // Extract BusinessRuleTask properties
    if (is(element, FlowableElementType.BUSINESS_RULE_TASK)) {
      properties.decisionRef = this.getExtensionProperty(businessObject, 'decisionRef');
      properties.decisionRefBinding = this.getExtensionProperty(businessObject, 'decisionRefBinding');
      properties.decisionRefVersion = this.getExtensionProperty(businessObject, 'decisionRefVersion');
      properties.decisionRefVersionTag = this.getExtensionProperty(businessObject, 'decisionRefVersionTag');
      properties.decisionRefTenantId = this.getExtensionProperty(businessObject, 'decisionRefTenantId');
      properties.mapDecisionResult = this.getExtensionProperty(businessObject, 'mapDecisionResult');
      properties.resultVariable = this.getExtensionProperty(businessObject, 'resultVariable');
    }

    // Extract ScriptTask properties
    if (is(element, FlowableElementType.SCRIPT_TASK)) {
      properties.scriptFormat = businessObject.scriptFormat;
      properties.scriptContent = businessObject.script;
      properties.resource = this.getExtensionProperty(businessObject, 'resource');
      properties.resultVariable = this.getExtensionProperty(businessObject, 'resultVariable');
    }

    // Extract CallActivity properties
    if (is(element, FlowableElementType.CALL_ACTIVITY)) {
      properties.calledElement = businessObject.calledElement;
      properties.calledElementBinding = this.getExtensionProperty(businessObject, 'calledElementBinding');
      properties.calledElementVersion = this.getExtensionProperty(businessObject, 'calledElementVersion');
      properties.calledElementVersionTag = this.getExtensionProperty(businessObject, 'calledElementVersionTag');
      properties.calledElementTenantId = this.getExtensionProperty(businessObject, 'calledElementTenantId');
      properties.caseRef = this.getExtensionProperty(businessObject, 'caseRef');
      properties.caseBinding = this.getExtensionProperty(businessObject, 'caseBinding');
      properties.caseVersion = this.getExtensionProperty(businessObject, 'caseVersion');
      properties.caseTenantId = this.getExtensionProperty(businessObject, 'caseTenantId');
      properties.variableMappingClass = this.getExtensionProperty(businessObject, 'variableMappingClass');
      properties.variableMappingDelegateExpression = this.getExtensionProperty(businessObject, 'variableMappingDelegateExpression');
    }

    // Extract External Task properties
    properties.type = this.getExtensionProperty(businessObject, 'type');
    properties.topic = this.getExtensionProperty(businessObject, 'topic');
    properties.taskPriority = this.getExtensionProperty(businessObject, 'taskPriority');

    // Extract Error Event properties
    properties.errorCodeVariable = this.getExtensionProperty(businessObject, 'errorCodeVariable');
    properties.errorMessageVariable = this.getExtensionProperty(businessObject, 'errorMessageVariable');
    properties.errorMessage = this.getExtensionProperty(businessObject, 'errorMessage');

    // Extract Escalation Event properties
    properties.escalationCodeVariable = this.getExtensionProperty(businessObject, 'escalationCodeVariable');

    // Extract Signal Event properties
    properties.signalAsync = this.getBooleanExtensionProperty(businessObject, 'async');

    // Extract Conditional Event properties
    properties.variableName = this.getExtensionProperty(businessObject, 'variableName');
    properties.variableEvent = this.getExtensionProperty(businessObject, 'variableEvent');

    // Extract Timer Event properties
    properties.timerEventDefinition = this.getExtensionProperty(businessObject, 'timerEventDefinition');

    // Extract Multi-instance properties
    properties.collection = this.getExtensionProperty(businessObject, 'collection');
    properties.elementVariable = this.getExtensionProperty(businessObject, 'elementVariable');
    properties.isSequential = this.getBooleanExtensionProperty(businessObject, 'isSequential');
    properties.loopCardinality = this.getExtensionProperty(businessObject, 'loopCardinality');
    properties.completionCondition = this.getExtensionProperty(businessObject, 'completionCondition');

    // Extract Template properties
    properties.modelerTemplate = this.getExtensionProperty(businessObject, 'modelerTemplate');

    // Extract Initiator properties
    if (is(element, FlowableElementType.START_EVENT)) {
      properties.initiator = this.getExtensionProperty(businessObject, 'initiator');
    }

    // Extract additional Process properties
    if (is(element, FlowableElementType.PROCESS)) {
      properties.isStartableInTasklist = this.getBooleanExtensionProperty(businessObject, 'isStartableInTasklist');
    }

    // Extract Failed Job Retry
    properties.failedJobRetryTimeCycle = this.getExtensionProperty(businessObject, 'failedJobRetryTimeCycle');

    // Extract ExecutionListeners
    properties.executionListeners = this.getExecutionListeners(businessObject);

    // Extract TaskListeners (for UserTasks)
    if (is(element, FlowableElementType.USER_TASK)) {
      properties.taskListeners = this.getTaskListeners(businessObject);
    }

    // Extract InputOutput parameters
    properties.inputOutput = this.getInputOutput(businessObject);

    // Extract FormProperties and FormData
    if (this.isFormSupported(element)) {
      properties.formProperties = this.getFormProperties(businessObject);
      properties.formData = this.getFormData(businessObject);
    }

    // Extract Fields
    properties.fields = this.getFields(businessObject);

    // Extract custom Properties
    properties.properties = this.getCustomProperties(businessObject);

    // Extract Connector
    properties.connector = this.getConnector(businessObject);

    return properties;
  }

  /**
   * Update Flowable properties on a BPMN element
   */
  updateFlowableProperties(element: any, properties: FlowableProperties): void {
    const businessObject = element.businessObject;
    const updates: any = {};

    // Update basic properties
    if (properties.id !== undefined && properties.id !== businessObject.id) {
      updates.id = properties.id;
    }
    if (properties.name !== undefined && properties.name !== businessObject.name) {
      updates.name = properties.name;
    }

    // Update AsyncCapable properties
    if (this.isAsyncCapable(element)) {
      this.updateExtensionProperty(businessObject, 'async', properties.async);
      this.updateExtensionProperty(businessObject, 'asyncBefore', properties.asyncBefore);
      this.updateExtensionProperty(businessObject, 'asyncAfter', properties.asyncAfter);
      this.updateExtensionProperty(businessObject, 'exclusive', properties.exclusive);
      this.updateExtensionProperty(businessObject, 'jobPriority', properties.jobPriority);
    }

    // Update ServiceTaskLike properties
    if (this.isServiceTaskLike(element)) {
      this.updateExtensionProperty(businessObject, 'class', properties.class);
      this.updateExtensionProperty(businessObject, 'expression', properties.expression);
      this.updateExtensionProperty(businessObject, 'delegateExpression', properties.delegateExpression);
      this.updateExtensionProperty(businessObject, 'resultVariable', properties.resultVariable);
      this.updateExtensionProperty(businessObject, 'skipExpression', properties.skipExpression);
      this.updateExtensionProperty(businessObject, 'triggerable', properties.triggerable);
      this.updateExtensionProperty(businessObject, 'useLocalScopeForResultVariable', properties.useLocalScopeForResultVariable);
    }

    // Update FormSupported properties
    if (this.isFormSupported(element)) {
      this.updateExtensionProperty(businessObject, 'formKey', properties.formKey);
      this.updateExtensionProperty(businessObject, 'formFieldValidation', properties.formFieldValidation);
      this.updateExtensionProperty(businessObject, 'formHandlerClass', properties.formHandlerClass);
    }

    // Update UserTask specific properties
    if (is(element, FlowableElementType.USER_TASK)) {
      this.updateExtensionProperty(businessObject, 'assignee', properties.assignee);
      this.updateExtensionProperty(businessObject, 'candidateUsers', properties.candidateUsers);
      this.updateExtensionProperty(businessObject, 'candidateGroups', properties.candidateGroups);
      this.updateExtensionProperty(businessObject, 'dueDate', properties.dueDate);
      this.updateExtensionProperty(businessObject, 'followUpDate', properties.followUpDate);
      this.updateExtensionProperty(businessObject, 'priority', properties.priority);
      this.updateExtensionProperty(businessObject, 'category', properties.category);
    }

    // Update Process properties
    if (is(element, FlowableElementType.PROCESS)) {
      if (properties.isExecutable !== undefined) {
        updates.isExecutable = properties.isExecutable;
      }
      this.updateExtensionProperty(businessObject, 'candidateStarterUsers', properties.candidateStarterUsers);
      this.updateExtensionProperty(businessObject, 'candidateStarterGroups', properties.candidateStarterGroups);
      this.updateExtensionProperty(businessObject, 'versionTag', properties.versionTag);
      this.updateExtensionProperty(businessObject, 'historyLevel', properties.historyLevel);
      this.updateExtensionProperty(businessObject, 'historyTimeToLive', properties.historyTimeToLive);
    }

    // Update BusinessRuleTask properties
    if (is(element, FlowableElementType.BUSINESS_RULE_TASK)) {
      this.updateExtensionProperty(businessObject, 'decisionRef', properties.decisionRef);
      this.updateExtensionProperty(businessObject, 'decisionRefBinding', properties.decisionRefBinding);
      this.updateExtensionProperty(businessObject, 'decisionRefVersion', properties.decisionRefVersion);
      this.updateExtensionProperty(businessObject, 'decisionRefVersionTag', properties.decisionRefVersionTag);
      this.updateExtensionProperty(businessObject, 'decisionRefTenantId', properties.decisionRefTenantId);
      this.updateExtensionProperty(businessObject, 'mapDecisionResult', properties.mapDecisionResult);
      this.updateExtensionProperty(businessObject, 'resultVariable', properties.resultVariable);
    }

    // Apply updates using bpmn-js modeling API
    if (Object.keys(updates).length > 0) {
      this.modeling.updateProperties(element, updates);
    }
  }

  /**
   * Check if element supports AsyncCapable properties
   */
  public isAsyncCapable(element: any): boolean {
    return is(element, 'bpmn:Activity') || 
           is(element, 'bpmn:Gateway') ||
           is(element, 'bpmn:Event');
  }

  /**
   * Check if element supports ServiceTaskLike properties
   */
  public isServiceTaskLike(element: any): boolean {
    return is(element, FlowableElementType.SERVICE_TASK) ||
           is(element, FlowableElementType.BUSINESS_RULE_TASK) ||
           is(element, FlowableElementType.SEND_TASK) ||
           is(element, FlowableElementType.SCRIPT_TASK);
  }

  /**
   * Check if element supports FormSupported properties
   */
  public isFormSupported(element: any): boolean {
    return is(element, FlowableElementType.USER_TASK) ||
           is(element, FlowableElementType.START_EVENT);
  }

  /**
   * Check if element is a gateway
   */
  private isGateway(element: any): boolean {
    return is(element, 'bpmn:Gateway');
  }

  /**
   * Get extension property value from business object
   */
  private getExtensionProperty(businessObject: any, propertyName: string): any {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return undefined;
    }

    const properties = extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:Properties'
    );

    if (!properties) {
      return undefined;
    }

    const property = properties.values?.find((prop: any) => 
      prop.name === propertyName
    );

    return property?.value;
  }

  /**
   * Get boolean extension property value from business object
   */
  private getBooleanExtensionProperty(businessObject: any, propertyName: string): boolean | undefined {
    const value = this.getExtensionProperty(businessObject, propertyName);
    if (value === undefined || value === null) {
      return undefined;
    }
    return value === 'true' || value === true;
  }

  /**
   * Update extension property on business object
   */
  private updateExtensionProperty(businessObject: any, propertyName: string, value: any): void {
    if (value === undefined || value === null || value === '') {
      this.removeExtensionProperty(businessObject, propertyName);
      return;
    }

    // Ensure extension elements exist
    if (!businessObject.extensionElements) {
      businessObject.extensionElements = this.bpmnFactory.create('bpmn:ExtensionElements');
    }

    // Find or create flowable:Properties
    let properties = businessObject.extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:Properties'
    );

    if (!properties) {
      properties = this.bpmnFactory.create('flowable:Properties');
      if (!businessObject.extensionElements.values) {
        businessObject.extensionElements.values = [];
      }
      businessObject.extensionElements.values.push(properties);
    }

    // Find or create the specific property
    if (!properties.values) {
      properties.values = [];
    }

    let property = properties.values.find((prop: any) => prop.name === propertyName);
    if (!property) {
      property = this.bpmnFactory.create('flowable:Property', {
        name: propertyName,
        value: String(value)
      });
      properties.values.push(property);
    } else {
      property.value = String(value);
    }
  }

  /**
   * Remove extension property from business object
   */
  private removeExtensionProperty(businessObject: any, propertyName: string): void {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return;
    }

    const properties = extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:Properties'
    );

    if (!properties || !properties.values) {
      return;
    }

    const propertyIndex = properties.values.findIndex((prop: any) => 
      prop.name === propertyName
    );

    if (propertyIndex >= 0) {
      properties.values.splice(propertyIndex, 1);
    }

    // Clean up empty properties container
    if (properties.values.length === 0) {
      const propertiesIndex = extensionElements.values.findIndex((element: any) => 
        element.$type === 'flowable:Properties'
      );
      if (propertiesIndex >= 0) {
        extensionElements.values.splice(propertiesIndex, 1);
      }
    }

    // Clean up empty extension elements
    if (extensionElements.values.length === 0) {
      delete businessObject.extensionElements;
    }
  }

  /**
   * Handle element changed events
   */
  private handleElementChanged(event: any): void {
    // This can be used to react to element changes and update Flowable properties accordingly
    // For now, we'll just log the event for debugging
    console.log('Element changed:', event.element.id, event.element.type);
  }

  /**
   * Get ExecutionListeners from business object
   */
  private getExecutionListeners(businessObject: any): ExecutionListener[] {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return [];
    }

    const listeners = extensionElements.values?.filter((element: any) => 
      element.$type === 'flowable:ExecutionListener'
    ) || [];

    return listeners.map((listener: any) => ({
      event: listener.event,
      class: listener.class,
      expression: listener.expression,
      delegateExpression: listener.delegateExpression,
      script: listener.script ? {
        scriptFormat: listener.script.scriptFormat,
        resource: listener.script.resource,
        value: listener.script.value
      } : undefined,
      fields: this.getListenerFields(listener)
    }));
  }

  /**
   * Get TaskListeners from business object
   */
  private getTaskListeners(businessObject: any): TaskListener[] {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return [];
    }

    const listeners = extensionElements.values?.filter((element: any) => 
      element.$type === 'flowable:TaskListener'
    ) || [];

    return listeners.map((listener: any) => ({
      event: listener.event,
      class: listener.class,
      expression: listener.expression,
      delegateExpression: listener.delegateExpression,
      script: listener.script ? {
        scriptFormat: listener.script.scriptFormat,
        resource: listener.script.resource,
        value: listener.script.value
      } : undefined,
      fields: this.getListenerFields(listener)
    }));
  }

  /**
   * Get InputOutput parameters from business object
   */
  private getInputOutput(businessObject: any): InputOutput | undefined {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return undefined;
    }

    const inputOutput = extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:InputOutput'
    );

    if (!inputOutput) {
      return undefined;
    }

    return {
      inputParameters: inputOutput.inputParameters?.map((param: any) => ({
        name: param.name,
        value: param.value,
        expression: param.expression,
        stringValue: param.stringValue,
        script: param.script ? {
          scriptFormat: param.script.scriptFormat,
          value: param.script.value
        } : undefined
      })) || [],
      outputParameters: inputOutput.outputParameters?.map((param: any) => ({
        name: param.name,
        value: param.value,
        expression: param.expression,
        stringValue: param.stringValue,
        script: param.script ? {
          scriptFormat: param.script.scriptFormat,
          value: param.script.value
        } : undefined
      })) || []
    };
  }

  /**
   * Get FormProperties from business object
   */
  private getFormProperties(businessObject: any): FormProperty[] {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return [];
    }

    const formProperties = extensionElements.values?.filter((element: any) => 
      element.$type === 'flowable:FormProperty'
    ) || [];

    return formProperties.map((prop: any) => ({
      id: prop.id,
      name: prop.name,
      type: prop.type,
      required: prop.required,
      readable: prop.readable,
      writable: prop.writable,
      variable: prop.variable,
      expression: prop.expression,
      datePattern: prop.datePattern,
      default: prop.default
    }));
  }

  /**
   * Get FormData from business object
   */
  private getFormData(businessObject: any): FormData | undefined {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return undefined;
    }

    const formData = extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:FormData'
    );

    if (!formData) {
      return undefined;
    }

    return {
      businessKey: formData.businessKey,
      fields: formData.fields?.map((field: any) => ({
        id: field.id,
        label: field.label,
        type: field.type,
        datePattern: field.datePattern,
        defaultValue: field.defaultValue,
        properties: field.properties,
        validation: field.validation ? {
          constraints: field.validation.constraints?.map((constraint: any) => ({
            name: constraint.name,
            config: constraint.config
          })) || []
        } : undefined
      })) || []
    };
  }

  /**
   * Get Fields from business object
   */
  private getFields(businessObject: any): FlowableField[] {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return [];
    }

    const fields = extensionElements.values?.filter((element: any) => 
      element.$type === 'flowable:Field'
    ) || [];

    return fields.map((field: any) => ({
      name: field.name,
      expression: field.expression,
      stringValue: field.stringValue
    }));
  }

  /**
   * Get Fields from listener
   */
  private getListenerFields(listener: any): FlowableField[] {
    if (!listener.fields) {
      return [];
    }

    return listener.fields.map((field: any) => ({
      name: field.name,
      expression: field.expression,
      stringValue: field.stringValue
    }));
  }

  /**
   * Get custom Properties from business object
   */
  private getCustomProperties(businessObject: any): FlowableProperty[] {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return [];
    }

    const properties = extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:Properties'
    );

    if (!properties || !properties.values) {
      return [];
    }

    return properties.values.map((prop: any) => ({
      id: prop.id,
      name: prop.name,
      value: prop.value
    }));
  }

  /**
   * Get Connector from business object
   */
  private getConnector(businessObject: any): Connector | undefined {
    const extensionElements = businessObject.extensionElements;
    if (!extensionElements) {
      return undefined;
    }

    const connector = extensionElements.values?.find((element: any) => 
      element.$type === 'flowable:Connector'
    );

    if (!connector) {
      return undefined;
    }

    return {
      connectorId: connector.connectorId,
      inputOutput: connector.inputOutput ? {
        inputParameters: connector.inputOutput.inputParameters?.map((param: any) => ({
          name: param.name,
          value: param.value,
          expression: param.expression,
          stringValue: param.stringValue
        })) || [],
        outputParameters: connector.inputOutput.outputParameters?.map((param: any) => ({
          name: param.name,
          value: param.value,
          expression: param.expression,
          stringValue: param.stringValue
        })) || []
      } : undefined
    };
  }
}

// Factory function for bpmn-js module system
export default {
  __init__: ['flowablePropertiesProvider'],
  flowablePropertiesProvider: ['type', FlowablePropertiesProvider]
};