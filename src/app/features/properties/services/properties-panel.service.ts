import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { FlowableProperties, FlowableElementType } from '../models/flowable-properties.interface';
import { FlowablePropertiesService } from './flowable-properties.service';

export interface SelectedElementInfo {
  element: any;
  elementType: string;
  properties: FlowableProperties;
}

@Injectable({
  providedIn: 'root'
})
export class PropertiesPanelService {
  private selectedElementSubject = new BehaviorSubject<SelectedElementInfo | null>(null);
  public selectedElement$ = this.selectedElementSubject.asObservable();

  private modelerInstance: any = null;

  constructor(private flowablePropertiesService: FlowablePropertiesService) {}

  /**
   * Set the current modeler instance
   */
  setModelerInstance(modeler: any): void {
    this.modelerInstance = modeler;
  }

  /**
   * Update the selected element and its properties
   */
  updateSelectedElement(element: any): void {
    if (!element || !element.businessObject) {
      this.selectedElementSubject.next(null);
      return;
    }

    const elementType = this.getElementType(element);
    const properties = this.extractFlowableProperties(element);

    this.selectedElementSubject.next({
      element,
      elementType,
      properties
    });
  }

  /**
   * Update properties for the currently selected element
   */
  updateElementProperties(properties: FlowableProperties): void {
    const currentSelection = this.selectedElementSubject.value;
    if (!currentSelection || !this.modelerInstance) {
      return;
    }

    try {
      // Get the Flowable properties provider from bpmn-js
      const flowablePropertiesProvider = this.modelerInstance.get('flowablePropertiesProvider');
      
      // Update properties using the Flowable provider
      flowablePropertiesProvider.updateFlowableProperties(currentSelection.element, properties);

      // Update the selected element info
      const updatedInfo: SelectedElementInfo = {
        ...currentSelection,
        properties: { ...properties }
      };
      this.selectedElementSubject.next(updatedInfo);

    } catch (error) {
      console.error('Error updating element properties:', error);
    }
  }

  /**
   * Get the current selected element
   */
  getCurrentSelection(): SelectedElementInfo | null {
    return this.selectedElementSubject.value;
  }

  /**
   * Clear the current selection
   */
  clearSelection(): void {
    this.selectedElementSubject.next(null);
  }

  /**
   * Extract element type from bpmn-js element
   */
  private getElementType(element: any): string {
    if (!element.businessObject) {
      return '';
    }

    return element.businessObject.$type || element.type || '';
  }

  /**
   * Extract Flowable properties from element business object
   */
  private extractFlowableProperties(element: any): FlowableProperties {
    if (this.modelerInstance) {
      try {
        // Use the Flowable properties provider to extract properties
        const flowablePropertiesProvider = this.modelerInstance.get('flowablePropertiesProvider');
        return flowablePropertiesProvider.getFlowableProperties(element);
      } catch (error) {
        console.warn('Flowable properties provider not available, falling back to basic extraction:', error);
      }
    }

    // Fallback to basic property extraction
    const businessObject = element.businessObject;
    const properties: FlowableProperties = {
      id: businessObject.id || '',
      name: businessObject.name || ''
    };

    // Extract documentation
    if (businessObject.documentation && businessObject.documentation.length > 0) {
      properties.documentation = businessObject.documentation[0].text;
    }

    // Extract Flowable extension properties
    const extensionElements = businessObject.extensionElements;
    if (extensionElements && extensionElements.values) {
      extensionElements.values.forEach((extension: any) => {
        this.extractExtensionProperties(extension, properties);
      });
    }

    // Extract element-specific properties
    this.extractElementSpecificProperties(businessObject, properties);

    return properties;
  }

  /**
   * Extract properties from Flowable extension elements
   */
  private extractExtensionProperties(extension: any, properties: FlowableProperties): void {
    const extensionType = extension.$type;

    switch (extensionType) {
      case 'flowable:Properties':
        if (extension.values) {
          extension.values.forEach((prop: any) => {
            if (prop.name && prop.value) {
              (properties as any)[prop.name] = prop.value;
            }
          });
        }
        break;

      case 'flowable:ExecutionListener':
        if (!properties.executionListeners) {
          properties.executionListeners = [];
        }
        properties.executionListeners.push({
          event: extension.event,
          class: extension.class,
          expression: extension.expression,
          delegateExpression: extension.delegateExpression
        });
        break;

      case 'flowable:TaskListener':
        if (!properties.taskListeners) {
          properties.taskListeners = [];
        }
        properties.taskListeners.push({
          event: extension.event,
          class: extension.class,
          expression: extension.expression,
          delegateExpression: extension.delegateExpression
        });
        break;

      case 'flowable:InputOutput':
        properties.inputOutput = {
          inputParameters: extension.inputParameters?.map((param: any) => ({
            name: param.name,
            value: param.value,
            expression: param.expression
          })) || [],
          outputParameters: extension.outputParameters?.map((param: any) => ({
            name: param.name,
            value: param.value,
            expression: param.expression
          })) || []
        };
        break;
    }
  }

  /**
   * Extract element-specific properties based on element type
   */
  private extractElementSpecificProperties(businessObject: any, properties: FlowableProperties): void {
    const elementType = businessObject.$type;

    // Common async properties
    if (this.isAsyncCapable(elementType)) {
      properties.async = businessObject.async;
      properties.asyncBefore = businessObject.asyncBefore;
      properties.asyncAfter = businessObject.asyncAfter;
      properties.exclusive = businessObject.exclusive;
      properties.jobPriority = businessObject.jobPriority;
    }

    // Element-specific properties
    switch (elementType) {
      case FlowableElementType.USER_TASK:
        properties.assignee = businessObject.assignee;
        properties.candidateUsers = businessObject.candidateUsers;
        properties.candidateGroups = businessObject.candidateGroups;
        properties.dueDate = businessObject.dueDate;
        properties.followUpDate = businessObject.followUpDate;
        properties.priority = businessObject.priority;
        properties.formKey = businessObject.formKey;
        properties.formFieldValidation = businessObject.formFieldValidation;
        break;

      case FlowableElementType.SERVICE_TASK:
        properties.class = businessObject.class;
        properties.expression = businessObject.expression;
        properties.delegateExpression = businessObject.delegateExpression;
        properties.resultVariable = businessObject.resultVariable;
        properties.type = this.determineServiceTaskType(businessObject) as any;
        break;

      case FlowableElementType.BUSINESS_RULE_TASK:
        properties.decisionRef = businessObject.decisionRef;
        properties.decisionRefBinding = businessObject.decisionRefBinding;
        properties.decisionRefVersion = businessObject.decisionRefVersion;
        properties.mapDecisionResult = businessObject.mapDecisionResult;
        properties.resultVariable = businessObject.resultVariable;
        break;

      case FlowableElementType.PROCESS:
        properties.isExecutable = businessObject.isExecutable;
        properties.candidateStarterUsers = businessObject.candidateStarterUsers;
        properties.candidateStarterGroups = businessObject.candidateStarterGroups;
        properties.versionTag = businessObject.versionTag;
        properties.historyLevel = businessObject.historyLevel;
        break;

      case FlowableElementType.EXCLUSIVE_GATEWAY:
      case FlowableElementType.PARALLEL_GATEWAY:
      case FlowableElementType.INCLUSIVE_GATEWAY:
        properties.defaultFlow = businessObject.default?.id;
        break;
    }
  }

  /**
   * Update Flowable extension elements in business object
   */
  private updateFlowableExtensions(businessObject: any, properties: FlowableProperties): void {
    // This is a simplified version - in a real implementation, you would need
    // to properly handle the BPMN XML structure and Flowable extensions
    
    // Update basic properties
    Object.keys(properties).forEach(key => {
      const value = (properties as any)[key];
      if (value !== undefined && value !== null && value !== '') {
        if (this.isFlowableProperty(key)) {
          (businessObject as any)[key] = value;
        }
      } else {
        // Remove property if empty
        delete (businessObject as any)[key];
      }
    });
  }

  /**
   * Check if element type supports async capabilities
   */
  private isAsyncCapable(elementType: string): boolean {
    const asyncCapableTypes = [
      FlowableElementType.USER_TASK,
      FlowableElementType.SERVICE_TASK,
      FlowableElementType.SCRIPT_TASK,
      FlowableElementType.BUSINESS_RULE_TASK,
      FlowableElementType.SEND_TASK,
      FlowableElementType.RECEIVE_TASK,
      FlowableElementType.MANUAL_TASK,
      FlowableElementType.CALL_ACTIVITY,
      FlowableElementType.SUB_PROCESS,
      FlowableElementType.EXCLUSIVE_GATEWAY,
      FlowableElementType.PARALLEL_GATEWAY,
      FlowableElementType.INCLUSIVE_GATEWAY
    ];

    return asyncCapableTypes.includes(elementType as FlowableElementType);
  }

  /**
   * Determine service task implementation type
   */
  private determineServiceTaskType(businessObject: any): string {
    if (businessObject.class) return 'java';
    if (businessObject.expression) return 'expression';
    if (businessObject.delegateExpression) return 'delegate';
    return 'java';
  }

  /**
   * Check if a property is a Flowable-specific property
   */
  private isFlowableProperty(propertyName: string): boolean {
    const flowableProperties = [
      'async', 'asyncBefore', 'asyncAfter', 'exclusive', 'jobPriority',
      'assignee', 'candidateUsers', 'candidateGroups', 'dueDate', 'followUpDate',
      'priority', 'formKey', 'formFieldValidation', 'class', 'expression',
      'delegateExpression', 'resultVariable', 'decisionRef', 'decisionRefBinding',
      'decisionRefVersion', 'mapDecisionResult', 'isExecutable',
      'candidateStarterUsers', 'candidateStarterGroups', 'versionTag',
      'historyLevel', 'skipExpression', 'triggerable'
    ];

    return flowableProperties.includes(propertyName);
  }
}