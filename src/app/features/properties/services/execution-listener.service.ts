import { Injectable } from '@angular/core';
import { 
  ExecutionListener, 
  FlowableField, 
  ValidationResult, 
  ValidationError,
  FlowableScript 
} from '../models/flowable-properties.interface';

/**
 * Service for managing execution listeners on BPMN elements
 * Provides CRUD operations, validation, and XML serialization/deserialization
 */
@Injectable({
  providedIn: 'root'
})
export class ExecutionListenerService {

  /**
   * Get execution listeners from a BPMN element
   */
  getExecutionListeners(element: any): ExecutionListener[] {
    if (!element || !element.businessObject) {
      return [];
    }

    const extensionElements = element.businessObject.extensionElements;
    if (!extensionElements || !extensionElements.values) {
      return [];
    }

    const listeners = extensionElements.values.filter((ext: any) => 
      ext.$type === 'flowable:ExecutionListener'
    );

    return listeners.map((listener: any) => this.mapXmlToExecutionListener(listener));
  }

  /**
   * Add a new execution listener to a BPMN element
   */
  addExecutionListener(element: any, listener: ExecutionListener): void {
    if (!element || !element.businessObject) {
      throw new Error('Invalid element provided');
    }

    const validationResult = this.validateExecutionListener(listener);
    if (!validationResult.valid) {
      throw new Error(`Invalid execution listener: ${validationResult.errors.map(e => e.message).join(', ')}`);
    }

    // Ensure extensionElements exist
    if (!element.businessObject.extensionElements) {
      element.businessObject.extensionElements = {
        $type: 'bpmn:ExtensionElements',
        values: []
      };
    }

    // Create XML representation of the listener
    const xmlListener = this.mapExecutionListenerToXml(listener);
    element.businessObject.extensionElements.values.push(xmlListener);
  }

  /**
   * Update an existing execution listener
   */
  updateExecutionListener(element: any, index: number, listener: ExecutionListener): void {
    if (!element || !element.businessObject) {
      throw new Error('Invalid element provided');
    }

    const validationResult = this.validateExecutionListener(listener);
    if (!validationResult.valid) {
      throw new Error(`Invalid execution listener: ${validationResult.errors.map(e => e.message).join(', ')}`);
    }

    const extensionElements = element.businessObject.extensionElements;
    if (!extensionElements || !extensionElements.values) {
      throw new Error('No extension elements found');
    }

    const listeners = extensionElements.values.filter((ext: any) => 
      ext.$type === 'flowable:ExecutionListener'
    );

    if (index < 0 || index >= listeners.length) {
      throw new Error('Invalid listener index');
    }

    // Find the actual index in the extensionElements.values array
    const actualIndex = extensionElements.values.indexOf(listeners[index]);
    
    // Replace with updated listener
    const xmlListener = this.mapExecutionListenerToXml(listener);
    extensionElements.values[actualIndex] = xmlListener;
  }

  /**
   * Remove an execution listener from a BPMN element
   */
  removeExecutionListener(element: any, index: number): void {
    if (!element || !element.businessObject) {
      throw new Error('Invalid element provided');
    }

    const extensionElements = element.businessObject.extensionElements;
    if (!extensionElements || !extensionElements.values) {
      throw new Error('No extension elements found');
    }

    const listeners = extensionElements.values.filter((ext: any) => 
      ext.$type === 'flowable:ExecutionListener'
    );

    if (index < 0 || index >= listeners.length) {
      throw new Error('Invalid listener index');
    }

    // Find the actual index in the extensionElements.values array
    const actualIndex = extensionElements.values.indexOf(listeners[index]);
    
    // Remove the listener
    extensionElements.values.splice(actualIndex, 1);

    // Clean up empty extensionElements
    if (extensionElements.values.length === 0) {
      delete element.businessObject.extensionElements;
    }
  }

  /**
   * Validate an execution listener configuration
   */
  validateExecutionListener(listener: ExecutionListener): ValidationResult {
    const errors: ValidationError[] = [];

    // Validate event type
    if (!listener.event) {
      errors.push({
        property: 'event',
        message: 'Event type is required',
        code: 'REQUIRED_FIELD'
      });
    } else if (!['start', 'end', 'take'].includes(listener.event)) {
      errors.push({
        property: 'event',
        message: 'Event type must be one of: start, end, take',
        code: 'INVALID_VALUE'
      });
    }

    // Validate implementation (at least one must be provided)
    const hasClass = listener.class && listener.class.trim().length > 0;
    const hasExpression = listener.expression && listener.expression.trim().length > 0;
    const hasDelegateExpression = listener.delegateExpression && listener.delegateExpression.trim().length > 0;
    const hasScript = listener.script && listener.script.value && listener.script.value.trim().length > 0;

    if (!hasClass && !hasExpression && !hasDelegateExpression && !hasScript) {
      errors.push({
        property: 'implementation',
        message: 'At least one implementation type must be provided (class, expression, delegateExpression, or script)',
        code: 'REQUIRED_IMPLEMENTATION'
      });
    }

    // Validate that only one implementation type is provided
    const implementationCount = [hasClass, hasExpression, hasDelegateExpression, hasScript].filter(Boolean).length;
    if (implementationCount > 1) {
      errors.push({
        property: 'implementation',
        message: 'Only one implementation type should be provided',
        code: 'MULTIPLE_IMPLEMENTATIONS'
      });
    }

    // Validate class name format
    if (hasClass && listener.class) {
      if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*(\.[a-zA-Z_$][a-zA-Z0-9_$]*)*$/.test(listener.class)) {
        errors.push({
          property: 'class',
          message: 'Class name must be a valid Java class name',
          code: 'INVALID_CLASS_NAME'
        });
      }
    }

    // Validate expression format
    if (hasExpression && listener.expression) {
      if (!this.isValidExpression(listener.expression)) {
        errors.push({
          property: 'expression',
          message: 'Expression must be a valid UEL expression',
          code: 'INVALID_EXPRESSION'
        });
      }
    }

    // Validate delegate expression format
    if (hasDelegateExpression && listener.delegateExpression) {
      if (!this.isValidExpression(listener.delegateExpression)) {
        errors.push({
          property: 'delegateExpression',
          message: 'Delegate expression must be a valid UEL expression',
          code: 'INVALID_EXPRESSION'
        });
      }
    }

    // Validate script
    if (hasScript && listener.script) {
      if (!listener.script.scriptFormat || listener.script.scriptFormat.trim().length === 0) {
        errors.push({
          property: 'script.scriptFormat',
          message: 'Script format is required when using script implementation',
          code: 'REQUIRED_FIELD'
        });
      }
    }

    // Validate fields
    if (listener.fields) {
      listener.fields.forEach((field, index) => {
        const fieldErrors = this.validateListenerField(field, index);
        errors.push(...fieldErrors);
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings: []
    };
  }

  /**
   * Validate a listener field
   */
  private validateListenerField(field: FlowableField, index: number): ValidationError[] {
    const errors: ValidationError[] = [];

    // Validate field name
    if (!field.name || field.name.trim().length === 0) {
      errors.push({
        property: `fields[${index}].name`,
        message: 'Field name is required',
        code: 'REQUIRED_FIELD'
      });
    }

    // Validate that either stringValue or expression is provided
    const hasStringValue = field.stringValue && field.stringValue.trim().length > 0;
    const hasExpression = field.expression && field.expression.trim().length > 0;

    if (!hasStringValue && !hasExpression) {
      errors.push({
        property: `fields[${index}].value`,
        message: 'Either string value or expression must be provided',
        code: 'REQUIRED_VALUE'
      });
    }

    // Validate that only one value type is provided
    if (hasStringValue && hasExpression) {
      errors.push({
        property: `fields[${index}].value`,
        message: 'Only one of string value or expression should be provided',
        code: 'MULTIPLE_VALUES'
      });
    }

    // Validate expression format
    if (hasExpression && field.expression) {
      if (!this.isValidExpression(field.expression)) {
        errors.push({
          property: `fields[${index}].expression`,
          message: 'Field expression must be a valid UEL expression',
          code: 'INVALID_EXPRESSION'
        });
      }
    }

    return errors;
  }

  /**
   * Check if an expression is valid UEL format
   */
  private isValidExpression(expression: string): boolean {
    if (!expression) return false;
    
    // Basic UEL expression validation
    // Should start with ${ or #{ and end with }
    const uelPattern = /^(\$\{.*\}|\#\{.*\})$/;
    return uelPattern.test(expression.trim());
  }

  /**
   * Map XML execution listener to ExecutionListener interface
   */
  private mapXmlToExecutionListener(xmlListener: any): ExecutionListener {
    const listener: ExecutionListener = {
      event: xmlListener.event as 'start' | 'end' | 'take'
    };

    if (xmlListener.class) {
      listener.class = xmlListener.class;
    }

    if (xmlListener.expression) {
      listener.expression = xmlListener.expression;
    }

    if (xmlListener.delegateExpression) {
      listener.delegateExpression = xmlListener.delegateExpression;
    }

    // Handle script
    if (xmlListener.script) {
      listener.script = {
        scriptFormat: xmlListener.script.scriptFormat,
        value: xmlListener.script.value || xmlListener.script.$body || ''
      };
      
      if (xmlListener.script.resource) {
        listener.script.resource = xmlListener.script.resource;
      }
    }

    // Handle fields
    if (xmlListener.fields && Array.isArray(xmlListener.fields)) {
      listener.fields = xmlListener.fields.map((field: any) => ({
        name: field.name,
        stringValue: field.stringValue,
        expression: field.expression
      }));
    }

    return listener;
  }

  /**
   * Map ExecutionListener interface to XML representation
   */
  private mapExecutionListenerToXml(listener: ExecutionListener): any {
    const xmlListener: any = {
      $type: 'flowable:ExecutionListener',
      event: listener.event
    };

    if (listener.class) {
      xmlListener.class = listener.class;
    }

    if (listener.expression) {
      xmlListener.expression = listener.expression;
    }

    if (listener.delegateExpression) {
      xmlListener.delegateExpression = listener.delegateExpression;
    }

    if (listener.script) {
      xmlListener.script = {
        $type: 'flowable:Script',
        scriptFormat: listener.script.scriptFormat,
        value: listener.script.value
      };

      if (listener.script.resource) {
        xmlListener.script.resource = listener.script.resource;
      }
    }

    if (listener.fields && listener.fields.length > 0) {
      xmlListener.fields = listener.fields.map(field => ({
        $type: 'flowable:Field',
        name: field.name,
        stringValue: field.stringValue,
        expression: field.expression
      }));
    }

    return xmlListener;
  }

  /**
   * Create a new empty execution listener with default values
   */
  createEmptyExecutionListener(): ExecutionListener {
    return {
      event: 'start'
    };
  }

  /**
   * Create a new empty listener field with default values
   */
  createEmptyListenerField(): FlowableField {
    return {
      name: ''
    };
  }

  /**
   * Get available event types for execution listeners
   */
  getAvailableEventTypes(): Array<{ value: string; label: string }> {
    return [
      { value: 'start', label: 'Start' },
      { value: 'end', label: 'End' },
      { value: 'take', label: 'Take' }
    ];
  }

  /**
   * Get available implementation types for execution listeners
   */
  getAvailableImplementationTypes(): Array<{ value: string; label: string }> {
    return [
      { value: 'class', label: 'Java Class' },
      { value: 'expression', label: 'Expression' },
      { value: 'delegateExpression', label: 'Delegate Expression' },
      { value: 'script', label: 'Script' }
    ];
  }

  /**
   * Get available script formats
   */
  getAvailableScriptFormats(): Array<{ value: string; label: string }> {
    return [
      { value: 'javascript', label: 'JavaScript' },
      { value: 'groovy', label: 'Groovy' },
      { value: 'juel', label: 'JUEL' }
    ];
  }

  /**
   * Serialize execution listeners to XML string for export
   */
  serializeExecutionListenersToXml(listeners: ExecutionListener[]): string {
    if (!listeners || listeners.length === 0) {
      return '';
    }

    let xml = '';
    listeners.forEach(listener => {
      xml += this.serializeExecutionListenerToXml(listener);
    });

    return xml;
  }

  /**
   * Serialize a single execution listener to XML string
   */
  private serializeExecutionListenerToXml(listener: ExecutionListener): string {
    let xml = `<flowable:executionListener event="${listener.event}"`;

    if (listener.class) {
      xml += ` class="${this.escapeXml(listener.class)}"`;
    }

    if (listener.expression) {
      xml += ` expression="${this.escapeXml(listener.expression)}"`;
    }

    if (listener.delegateExpression) {
      xml += ` delegateExpression="${this.escapeXml(listener.delegateExpression)}"`;
    }

    if (listener.script || (listener.fields && listener.fields.length > 0)) {
      xml += '>';

      // Add script
      if (listener.script) {
        xml += `<flowable:script scriptFormat="${this.escapeXml(listener.script.scriptFormat)}"`;
        if (listener.script.resource) {
          xml += ` resource="${this.escapeXml(listener.script.resource)}"`;
        }
        xml += `><![CDATA[${listener.script.value}]]></flowable:script>`;
      }

      // Add fields
      if (listener.fields && listener.fields.length > 0) {
        listener.fields.forEach(field => {
          xml += `<flowable:field name="${this.escapeXml(field.name)}"`;
          if (field.stringValue) {
            xml += ` stringValue="${this.escapeXml(field.stringValue)}"`;
          }
          if (field.expression) {
            xml += ` expression="${this.escapeXml(field.expression)}"`;
          }
          xml += ' />';
        });
      }

      xml += '</flowable:executionListener>';
    } else {
      xml += ' />';
    }

    return xml;
  }

  /**
   * Deserialize execution listeners from XML string
   */
  deserializeExecutionListenersFromXml(xmlString: string): ExecutionListener[] {
    // This is a simplified XML parsing - in a real implementation,
    // you would use a proper XML parser
    const listeners: ExecutionListener[] = [];
    
    // Basic regex to extract execution listener elements
    const listenerRegex = /<flowable:executionListener[^>]*>.*?<\/flowable:executionListener>|<flowable:executionListener[^>]*\/>/g;
    const matches = xmlString.match(listenerRegex);

    if (matches) {
      matches.forEach(match => {
        const listener = this.parseExecutionListenerXml(match);
        if (listener) {
          listeners.push(listener);
        }
      });
    }

    return listeners;
  }

  /**
   * Parse a single execution listener XML element
   */
  private parseExecutionListenerXml(xmlElement: string): ExecutionListener | null {
    try {
      const listener: ExecutionListener = {
        event: 'start' // default
      };

      // Extract event attribute
      const eventMatch = xmlElement.match(/event="([^"]*)"/);
      if (eventMatch) {
        listener.event = eventMatch[1] as 'start' | 'end' | 'take';
      }

      // Extract class attribute
      const classMatch = xmlElement.match(/class="([^"]*)"/);
      if (classMatch) {
        listener.class = this.unescapeXml(classMatch[1]);
      }

      // Extract expression attribute
      const expressionMatch = xmlElement.match(/expression="([^"]*)"/);
      if (expressionMatch) {
        listener.expression = this.unescapeXml(expressionMatch[1]);
      }

      // Extract delegateExpression attribute
      const delegateExpressionMatch = xmlElement.match(/delegateExpression="([^"]*)"/);
      if (delegateExpressionMatch) {
        listener.delegateExpression = this.unescapeXml(delegateExpressionMatch[1]);
      }

      // Extract script (simplified)
      const scriptMatch = xmlElement.match(/<flowable:script[^>]*>(.*?)<\/flowable:script>/s);
      if (scriptMatch) {
        const scriptFormatMatch = xmlElement.match(/scriptFormat="([^"]*)"/);
        if (scriptFormatMatch) {
          listener.script = {
            scriptFormat: scriptFormatMatch[1],
            value: scriptMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/s, '$1')
          };
        }
      }

      // Extract fields (simplified)
      const fieldMatches = xmlElement.match(/<flowable:field[^>]*\/>/g);
      if (fieldMatches) {
        listener.fields = [];
        fieldMatches.forEach(fieldMatch => {
          const nameMatch = fieldMatch.match(/name="([^"]*)"/);
          const stringValueMatch = fieldMatch.match(/stringValue="([^"]*)"/);
          const fieldExpressionMatch = fieldMatch.match(/expression="([^"]*)"/);

          if (nameMatch) {
            const field: FlowableField = {
              name: this.unescapeXml(nameMatch[1])
            };

            if (stringValueMatch) {
              field.stringValue = this.unescapeXml(stringValueMatch[1]);
            }

            if (fieldExpressionMatch) {
              field.expression = this.unescapeXml(fieldExpressionMatch[1]);
            }

            listener.fields!.push(field);
          }
        });
      }

      return listener;
    } catch (error) {
      console.error('Error parsing execution listener XML:', error);
      return null;
    }
  }

  /**
   * Escape XML special characters
   */
  private escapeXml(text: string): string {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Unescape XML special characters
   */
  private unescapeXml(text: string): string {
    if (!text) return '';
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }
}