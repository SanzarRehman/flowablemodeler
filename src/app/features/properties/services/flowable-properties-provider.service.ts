import { Injectable } from '@angular/core';
import { FlowablePropertiesService } from './flowable-properties.service';
import { FlowableProperties, PropertySchema } from '../models/flowable-properties.interface';

/**
 * Service that provides integration with @bpmn-io/properties-panel
 * This service acts as a bridge between the Flowable properties and the properties panel
 */
@Injectable({
  providedIn: 'root'
})
export class FlowablePropertiesProviderService {

  constructor(private flowablePropertiesService: FlowablePropertiesService) {}

  /**
   * Create a properties provider for bpmn-js properties panel
   * This method returns a provider function that can be used with the properties panel
   */
  createPropertiesProvider() {
    return {
      getGroups: (element: any) => this.getPropertyGroups(element),
      getEntries: (element: any, group: any) => this.getPropertyEntries(element, group),
      updateProperties: (element: any, properties: any) => this.updateElementProperties(element, properties)
    };
  }

  /**
   * Get property groups for an element
   * Groups organize properties in the properties panel
   */
  private getPropertyGroups(element: any): any[] {
    const elementType = element.type;
    const schema = this.flowablePropertiesService.getPropertiesSchema(elementType);
    
    // Group properties by their group field
    const groups = new Map<string, PropertySchema[]>();
    
    schema.forEach(prop => {
      const groupName = prop.group || 'General';
      if (!groups.has(groupName)) {
        groups.set(groupName, []);
      }
      groups.get(groupName)!.push(prop);
    });

    // Convert to properties panel group format
    return Array.from(groups.entries()).map(([groupName, properties]) => ({
      id: groupName.toLowerCase().replace(/\s+/g, '-'),
      label: groupName,
      entries: properties.map(prop => ({
        id: prop.key,
        label: prop.label,
        description: prop.description
      }))
    }));
  }

  /**
   * Get property entries for a specific group
   * This creates the actual form controls for the properties panel
   */
  private getPropertyEntries(element: any, group: any): any {
    const elementType = element.type;
    const schema = this.flowablePropertiesService.getPropertiesSchema(elementType);
    const entries: any = {};

    // Filter schema for this group
    const groupProperties = schema.filter(prop => 
      (prop.group || 'General').toLowerCase().replace(/\s+/g, '-') === group.id
    );

    groupProperties.forEach(prop => {
      entries[prop.key] = this.createPropertyEntry(element, prop);
    });

    return entries;
  }

  /**
   * Create a single property entry for the properties panel
   */
  private createPropertyEntry(element: any, schema: PropertySchema): any {
    const businessObject = element.businessObject;
    const currentValue = this.getPropertyValue(businessObject, schema.key);

    const entry: any = {
      id: schema.key,
      label: schema.label,
      description: schema.description,
      modelProperty: schema.key,
      get: () => ({ [schema.key]: currentValue }),
      set: (values: any) => this.setPropertyValue(element, schema.key, values[schema.key]),
      validate: (values: any) => this.validatePropertyValue(schema.key, values[schema.key], element.type)
    };

    // Configure entry based on property type
    switch (schema.type) {
      case 'boolean':
        entry.html = this.createCheckboxHtml(schema);
        break;
      case 'select':
        entry.html = this.createSelectHtml(schema);
        entry.selectOptions = schema.options || [];
        break;
      case 'textarea':
        entry.html = this.createTextareaHtml(schema);
        break;
      case 'number':
        entry.html = this.createNumberInputHtml(schema);
        break;
      default:
        entry.html = this.createTextInputHtml(schema);
    }

    return entry;
  }

  /**
   * Get property value from business object
   */
  private getPropertyValue(businessObject: any, propertyKey: string): any {
    // Check for Flowable extension elements first
    const extensionElements = businessObject.extensionElements;
    if (extensionElements && extensionElements.values) {
      for (const extension of extensionElements.values) {
        if (extension.$type === 'flowable:Properties') {
          const property = extension.properties?.find((p: any) => p.name === propertyKey);
          if (property) {
            return property.value;
          }
        }
      }
    }

    // Check direct properties
    return businessObject[propertyKey] || businessObject.get?.(propertyKey);
  }

  /**
   * Set property value on business object
   */
  private setPropertyValue(element: any, propertyKey: string, value: any): void {
    const businessObject = element.businessObject;
    
    // For Flowable-specific properties, store in extension elements
    if (this.isFlowableProperty(propertyKey)) {
      this.setFlowableExtensionProperty(businessObject, propertyKey, value);
    } else {
      // For standard BPMN properties, set directly
      businessObject[propertyKey] = value;
    }
  }

  /**
   * Check if a property is Flowable-specific
   */
  private isFlowableProperty(propertyKey: string): boolean {
    const flowableProperties = [
      'async', 'asyncBefore', 'asyncAfter', 'exclusive', 'jobPriority',
      'assignee', 'candidateUsers', 'candidateGroups', 'dueDate', 'followUpDate',
      'priority', 'formKey', 'formFieldValidation', 'class', 'expression',
      'delegateExpression', 'resultVariable', 'decisionRef', 'decisionRefBinding',
      'mapDecisionResult', 'isExecutable', 'candidateStarterUsers', 'candidateStarterGroups'
    ];
    
    return flowableProperties.includes(propertyKey);
  }

  /**
   * Set Flowable extension property
   */
  private setFlowableExtensionProperty(businessObject: any, propertyKey: string, value: any): void {
    // This is a simplified implementation
    // In a real implementation, you would need to properly handle BPMN extension elements
    if (!businessObject.extensionElements) {
      businessObject.extensionElements = {
        $type: 'bpmn:ExtensionElements',
        values: []
      };
    }

    let flowableProperties = businessObject.extensionElements.values.find(
      (ext: any) => ext.$type === 'flowable:Properties'
    );

    if (!flowableProperties) {
      flowableProperties = {
        $type: 'flowable:Properties',
        properties: []
      };
      businessObject.extensionElements.values.push(flowableProperties);
    }

    // Find or create property
    let property = flowableProperties.properties.find((p: any) => p.name === propertyKey);
    if (!property) {
      property = {
        $type: 'flowable:Property',
        name: propertyKey
      };
      flowableProperties.properties.push(property);
    }

    property.value = value;
  }

  /**
   * Validate property value
   */
  private validatePropertyValue(propertyKey: string, value: any, elementType: string): any {
    const result = this.flowablePropertiesService.validateProperty(propertyKey, value, elementType);
    
    if (!result.valid) {
      return {
        [propertyKey]: result.errors[0]?.message || 'Invalid value'
      };
    }

    return null;
  }

  /**
   * Update element properties
   */
  private updateElementProperties(element: any, properties: FlowableProperties): void {
    Object.entries(properties).forEach(([key, value]) => {
      this.setPropertyValue(element, key, value);
    });
  }

  // HTML template creation methods for different input types
  private createTextInputHtml(schema: PropertySchema): string {
    return `
      <input id="flowable-${schema.key}" 
             type="text" 
             name="${schema.key}"
             ${schema.required ? 'required' : ''}
             ${schema.validation?.pattern ? `pattern="${schema.validation.pattern}"` : ''}
             ${schema.validation?.maxLength ? `maxlength="${schema.validation.maxLength}"` : ''}
             placeholder="${schema.description || ''}" />
    `;
  }

  private createTextareaHtml(schema: PropertySchema): string {
    return `
      <textarea id="flowable-${schema.key}" 
                name="${schema.key}"
                rows="3"
                ${schema.required ? 'required' : ''}
                ${schema.validation?.maxLength ? `maxlength="${schema.validation.maxLength}"` : ''}
                placeholder="${schema.description || ''}"></textarea>
    `;
  }

  private createCheckboxHtml(schema: PropertySchema): string {
    return `
      <input id="flowable-${schema.key}" 
             type="checkbox" 
             name="${schema.key}"
             ${schema.required ? 'required' : ''} />
      <label for="flowable-${schema.key}">${schema.label}</label>
    `;
  }

  private createSelectHtml(schema: PropertySchema): string {
    const options = schema.options?.map(opt => 
      `<option value="${opt.value}">${opt.label}</option>`
    ).join('') || '';

    return `
      <select id="flowable-${schema.key}" 
              name="${schema.key}"
              ${schema.required ? 'required' : ''}>
        <option value="">Select ${schema.label}</option>
        ${options}
      </select>
    `;
  }

  private createNumberInputHtml(schema: PropertySchema): string {
    return `
      <input id="flowable-${schema.key}" 
             type="number" 
             name="${schema.key}"
             ${schema.required ? 'required' : ''}
             ${schema.validation?.min !== undefined ? `min="${schema.validation.min}"` : ''}
             ${schema.validation?.max !== undefined ? `max="${schema.validation.max}"` : ''}
             placeholder="${schema.description || ''}" />
    `;
  }
}