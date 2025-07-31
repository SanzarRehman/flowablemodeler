import { is } from 'bpmn-js/lib/util/ModelUtil';
import { FlowableProperties, FlowableElementType } from '../../properties/models/flowable-properties.interface';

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
}

// Factory function for bpmn-js module system
export default {
  __init__: ['flowablePropertiesProvider'],
  flowablePropertiesProvider: ['type', FlowablePropertiesProvider]
};