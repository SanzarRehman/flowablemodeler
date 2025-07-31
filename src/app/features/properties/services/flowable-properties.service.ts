import { Injectable } from '@angular/core';
import {
  FlowableProperties,
  PropertySchema,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  FlowableElementType,
  UserTaskProperties,
  ServiceTaskProperties,
  GatewayProperties,
  ProcessProperties,
  DmnDecisionProperties
} from '../models/flowable-properties.interface';

@Injectable({
  providedIn: 'root'
})
export class FlowablePropertiesService {

  /**
   * Get property schema for a specific element type
   * @param elementType The BPMN element type
   * @returns Array of property schemas for dynamic form generation
   */
  getPropertiesSchema(elementType: string): PropertySchema[] {
    const baseSchema = this.getBaseSchema();
    const specificSchema = this.getElementSpecificSchema(elementType);

    return [...baseSchema, ...specificSchema];
  }

  /**
   * Get default properties for a specific element type
   * @param elementType The BPMN element type
   * @returns Default FlowableProperties object
   */
  getDefaultProperties(elementType: string): FlowableProperties {
    const defaults: FlowableProperties = {
      id: '',
      name: ''
    };

    switch (elementType) {
      case FlowableElementType.USER_TASK:
        return {
          ...defaults,
          async: false,
          asyncBefore: false,
          asyncAfter: false,
          exclusive: true,
          formFieldValidation: true
        };

      case FlowableElementType.SERVICE_TASK:
        return {
          ...defaults,
          async: false,
          asyncBefore: false,
          asyncAfter: false,
          exclusive: true,
          type: 'java'
        };

      case FlowableElementType.PROCESS:
        return {
          ...defaults,
          isExecutable: true,
          historyLevel: 'audit'
        };

      case FlowableElementType.BUSINESS_RULE_TASK:
        return {
          ...defaults,
          async: false,
          asyncBefore: false,
          asyncAfter: false,
          exclusive: true,
          decisionRefBinding: 'latest',
          mapDecisionResult: 'singleEntry'
        };

      default:
        return defaults;
    }
  }

  /**
   * Validate a property value according to Flowable schema
   * @param property Property name
   * @param value Property value
   * @param elementType Element type for context-specific validation
   * @returns ValidationResult with errors and warnings
   */
  validateProperty(property: string, value: any, elementType?: string): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Basic validation rules
    switch (property) {
      case 'id':
        if (!this.isValidId(value)) {
          errors.push({
            property,
            message: 'ID must be a valid identifier (alphanumeric, underscore, hyphen)',
            code: 'INVALID_ID'
          });
        }
        break;

      case 'assignee':
        if (value && !this.isValidExpression(value)) {
          warnings.push({
            property,
            message: 'Assignee should be a valid user ID or expression',
            code: 'ASSIGNEE_FORMAT'
          });
        }
        break;

      case 'candidateUsers':
      case 'candidateGroups':
        if (value && !this.isValidCandidateList(value)) {
          errors.push({
            property,
            message: 'Must be a comma-separated list of identifiers or expressions',
            code: 'INVALID_CANDIDATE_LIST'
          });
        }
        break;

      case 'expression':
        if (value && !this.isValidUELExpression(value)) {
          errors.push({
            property,
            message: 'Invalid UEL expression syntax',
            code: 'INVALID_UEL_EXPRESSION'
          });
        }
        break;

      case 'class':
        if (value && !this.isValidJavaClass(value)) {
          errors.push({
            property,
            message: 'Must be a valid Java class name',
            code: 'INVALID_JAVA_CLASS'
          });
        }
        break;

      case 'delegateExpression':
        if (value && !this.isValidDelegateExpression(value)) {
          errors.push({
            property,
            message: 'Must be a valid delegate expression (${...})',
            code: 'INVALID_DELEGATE_EXPRESSION'
          });
        }
        break;

      case 'dueDate':
      case 'followUpDate':
        if (value && !this.isValidDateExpression(value)) {
          warnings.push({
            property,
            message: 'Should be a valid date expression or ISO date string',
            code: 'DATE_FORMAT'
          });
        }
        break;

      case 'priority':
        if (value && !this.isValidPriority(value)) {
          errors.push({
            property,
            message: 'Priority must be a number or valid expression',
            code: 'INVALID_PRIORITY'
          });
        }
        break;

      case 'decisionRef':
        if (value && !this.isValidDecisionRef(value)) {
          errors.push({
            property,
            message: 'Must be a valid decision reference',
            code: 'INVALID_DECISION_REF'
          });
        }
        break;
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate all properties of an element
   * @param properties FlowableProperties object
   * @param elementType Element type for context-specific validation
   * @returns ValidationResult with all errors and warnings
   */
  validateAllProperties(properties: FlowableProperties, elementType: string): ValidationResult {
    const allErrors: ValidationError[] = [];
    const allWarnings: ValidationWarning[] = [];

    // Validate each property
    Object.entries(properties).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        const result = this.validateProperty(key, value, elementType);
        allErrors.push(...result.errors);
        allWarnings.push(...result.warnings);
      }
    });

    // Element-specific validation
    this.validateElementSpecificRules(properties, elementType, allErrors, allWarnings);

    return {
      valid: allErrors.length === 0,
      errors: allErrors,
      warnings: allWarnings
    };
  }

  /**
   * Get base schema properties common to all elements
   */
  private getBaseSchema(): PropertySchema[] {
    return [
      {
        key: 'id',
        label: 'ID',
        type: 'text',
        required: true,
        validation: {
          pattern: '^[a-zA-Z_][a-zA-Z0-9_-]*$'
        

        },
  description: 'Unique identifier for the element',
  group: 'General'
},
{
  key: 'name',
    label: 'Name',
      type: 'text',
        description: 'Human-readable name for the element',
          group: 'General'
},
{
  key: 'documentation',
    label: 'Documentation',
      type: 'textarea',
        description: 'Documentation for the element',
          group: 'General'
}
    ];
  }

  /**
   * Get element-specific schema properties
   */
  private getElementSpecificSchema(elementType: string): PropertySchema[] {
  switch (elementType) {
    case FlowableElementType.USER_TASK:
      return this.getUserTaskSchema();
    case FlowableElementType.SERVICE_TASK:
      return this.getServiceTaskSchema();
    case FlowableElementType.BUSINESS_RULE_TASK:
      return this.getBusinessRuleTaskSchema();
    case FlowableElementType.PROCESS:
      return this.getProcessSchema();
    case FlowableElementType.EXCLUSIVE_GATEWAY:
    case FlowableElementType.PARALLEL_GATEWAY:
    case FlowableElementType.INCLUSIVE_GATEWAY:
      return this.getGatewaySchema();
    default:
      return this.getAsyncCapableSchema();
  }
}

  private getUserTaskSchema(): PropertySchema[] {
  return [
    ...this.getAsyncCapableSchema(),
    ...this.getFormSupportedSchema(),
    {
      key: 'assignee',
      label: 'Assignee',
      type: 'text',
      description: 'User assigned to this task',
      group: 'Assignment'
    },
    {
      key: 'candidateUsers',
      label: 'Candidate Users',
      type: 'text',
      description: 'Comma-separated list of candidate users',
      group: 'Assignment'
    },
    {
      key: 'candidateGroups',
      label: 'Candidate Groups',
      type: 'text',
      description: 'Comma-separated list of candidate groups',
      group: 'Assignment'
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      type: 'text',
      description: 'Due date expression or ISO date',
      group: 'Timing'
    },
    {
      key: 'followUpDate',
      label: 'Follow Up Date',
      type: 'text',
      description: 'Follow up date expression or ISO date',
      group: 'Timing'
    },
    {
      key: 'priority',
      label: 'Priority',
      type: 'text',
      description: 'Task priority (number or expression)',
      group: 'General'
    },
    ...this.getListenersSchema(),
    ...this.getFormPropertiesSchema()
  ];
}

  private getServiceTaskSchema(): PropertySchema[] {
  return [
    ...this.getAsyncCapableSchema(),
    {
      key: 'type',
      label: 'Implementation Type',
      type: 'select',
      options: [
        { value: 'java', label: 'Java Class' },
        { value: 'expression', label: 'Expression' },
        { value: 'delegate', label: 'Delegate Expression' },
        { value: 'external', label: 'External' },
        { value: 'shell', label: 'Shell' },
        { value: 'mail', label: 'Mail' },
        { value: 'http', label: 'HTTP' }
      ],
      description: 'Type of service task implementation',
      group: 'Implementation'
    },
    {
      key: 'class',
      label: 'Java Class',
      type: 'text',
      description: 'Fully qualified Java class name',
      group: 'Implementation'
    },
    {
      key: 'expression',
      label: 'Expression',
      type: 'text',
      description: 'UEL expression to execute',
      group: 'Implementation'
    },
    {
      key: 'delegateExpression',
      label: 'Delegate Expression',
      type: 'text',
      description: 'Expression resolving to a delegate',
      group: 'Implementation'
    },
    {
      key: 'resultVariable',
      label: 'Result Variable',
      type: 'text',
      description: 'Variable to store the result',
      group: 'Implementation'
    }
  ];
}

  private getBusinessRuleTaskSchema(): PropertySchema[] {
  return [
    ...this.getAsyncCapableSchema(),
    {
      key: 'decisionRef',
      label: 'Decision Reference',
      type: 'text',
      description: 'Reference to DMN decision',
      group: 'Decision'
    },
    {
      key: 'decisionRefBinding',
      label: 'Decision Binding',
      type: 'select',
      options: [
        { value: 'latest', label: 'Latest' },
        { value: 'deployment', label: 'Deployment' },
        { value: 'version', label: 'Version' }
      ],
      description: 'How to bind to the decision',
      group: 'Decision'
    },
    {
      key: 'mapDecisionResult',
      label: 'Map Decision Result',
      type: 'select',
      options: [
        { value: 'singleEntry', label: 'Single Entry' },
        { value: 'singleResult', label: 'Single Result' },
        { value: 'collectEntries', label: 'Collect Entries' },
        { value: 'resultList', label: 'Result List' }
      ],
      description: 'How to map the decision result',
      group: 'Decision'
    },
    {
      key: 'resultVariable',
      label: 'Result Variable',
      type: 'text',
      description: 'Variable to store the decision result',
      group: 'Decision'
    }
  ];
}

  private getProcessSchema(): PropertySchema[] {
  return [
    {
      key: 'isExecutable',
      label: 'Executable',
      type: 'boolean',
      description: 'Whether the process is executable',
      group: 'General'
    },
    {
      key: 'candidateStarterUsers',
      label: 'Candidate Starter Users',
      type: 'text',
      description: 'Users who can start this process',
      group: 'Authorization'
    },
    {
      key: 'candidateStarterGroups',
      label: 'Candidate Starter Groups',
      type: 'text',
      description: 'Groups who can start this process',
      group: 'Authorization'
    },
    {
      key: 'versionTag',
      label: 'Version Tag',
      type: 'text',
      description: 'Version tag for the process',
      group: 'Versioning'
    },
    {
      key: 'historyLevel',
      label: 'History Level',
      type: 'select',
      options: [
        { value: 'none', label: 'None' },
        { value: 'activity', label: 'Activity' },
        { value: 'audit', label: 'Audit' },
        { value: 'full', label: 'Full' }
      ],
      description: 'History level for the process',
      group: 'History'
    }
  ];
}

  private getGatewaySchema(): PropertySchema[] {
  return [
    ...this.getAsyncCapableSchema(),
    {
      key: 'defaultFlow',
      label: 'Default Flow',
      type: 'text',
      description: 'ID of the default sequence flow',
      group: 'Flow'
    }
  ];
}

  private getAsyncCapableSchema(): PropertySchema[] {
  return [
    {
      key: 'async',
      label: 'Asynchronous',
      type: 'boolean',
      description: 'Execute asynchronously',
      group: 'Execution'
    },
    {
      key: 'asyncBefore',
      label: 'Asynchronous Before',
      type: 'boolean',
      description: 'Execute before activity asynchronously',
      group: 'Execution'
    },
    {
      key: 'asyncAfter',
      label: 'Asynchronous After',
      type: 'boolean',
      description: 'Execute after activity asynchronously',
      group: 'Execution'
    },
    {
      key: 'exclusive',
      label: 'Exclusive',
      type: 'boolean',
      description: 'Exclusive job execution',
      group: 'Execution'
    },
    {
      key: 'jobPriority',
      label: 'Job Priority',
      type: 'text',
      description: 'Priority for async jobs',
      group: 'Execution'
    }
  ];
}

  private getFormSupportedSchema(): PropertySchema[] {
  return [
    {
      key: 'formKey',
      label: 'Form Key',
      type: 'text',
      description: 'Key of the form to display',
      group: 'Forms'
    },
    {
      key: 'formFieldValidation',
      label: 'Form Field Validation',
      type: 'boolean',
      description: 'Enable form field validation',
      group: 'Forms'
    }
  ];
}

  private getListenersSchema(): PropertySchema[] {
  return [
    {
      key: 'executionListeners',
      label: 'Execution Listeners',
      type: 'textarea',
      description: 'JSON array of execution listeners (e.g., [{"event": "start", "class": "com.example.MyListener"}])',
      group: 'Listeners'
    },
    {
      key: 'taskListeners',
      label: 'Task Listeners',
      type: 'textarea',
      description: 'JSON array of task listeners (e.g., [{"event": "create", "class": "com.example.MyTaskListener"}])',
      group: 'Listeners'
    }
  ];
}

  private getFormPropertiesSchema(): PropertySchema[] {
  return [
    {
      key: 'formProperties',
      label: 'Form Properties',
      type: 'textarea',
      description: 'JSON array of form properties (e.g., [{"id": "name", "name": "Name", "type": "string", "required": "true"}])',
      group: 'Forms'
    },
    {
      key: 'formHandlerClass',
      label: 'Form Handler Class',
      type: 'text',
      description: 'Custom form handler class',
      group: 'Forms'
    }
  ];
}

  private getInputOutputSchema(): PropertySchema[] {
  return [
    {
      key: 'inputParameters',
      label: 'Input Parameters',
      type: 'textarea',
      description: 'JSON array of input parameters (e.g., [{"name": "param1", "value": "value1"}])',
      group: 'Input/Output'
    },
    {
      key: 'outputParameters',
      label: 'Output Parameters',
      type: 'textarea',
      description: 'JSON array of output parameters (e.g., [{"name": "result", "value": "${result}"}])',
      group: 'Input/Output'
    }
  ];
}

  // Validation helper methods
  private isValidId(value: string): boolean {
  return /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(value);
}

  private isValidExpression(value: string): boolean {
  // Basic check for UEL expressions or simple identifiers
  return /^(\$\{.*\}|[a-zA-Z_][a-zA-Z0-9_.-]*)$/.test(value);
}

  private isValidCandidateList(value: string): boolean {
  // Check comma-separated list of identifiers or expressions
  const items = value.split(',').map(item => item.trim());
  return items.every(item => this.isValidExpression(item));
}

  private isValidUELExpression(value: string): boolean {
  // Basic UEL expression validation
  return /^\$\{.*\}$/.test(value) && value.length > 3;
}

  private isValidJavaClass(value: string): boolean {
  // Basic Java class name validation
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*(\.[a-zA-Z_$][a-zA-Z0-9_$]*)*$/.test(value);
}

  private isValidDelegateExpression(value: string): boolean {
  // Delegate expressions should be UEL expressions
  return this.isValidUELExpression(value);
}

  private isValidDateExpression(value: string): boolean {
  // Check for ISO date or UEL expression
  const isoDatePattern = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;
  return isoDatePattern.test(value) || this.isValidUELExpression(value);
}

  private isValidPriority(value: string): boolean {
  // Priority can be a number or expression
  return /^\d+$/.test(value) || this.isValidUELExpression(value);
}

  private isValidDecisionRef(value: string): boolean {
  // Decision reference should be a valid identifier
  return /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(value);
}

  private validateElementSpecificRules(
  properties: FlowableProperties,
  elementType: string,
  errors: ValidationError[],
  warnings: ValidationWarning[]
): void {
  switch(elementType) {
      case FlowableElementType.SERVICE_TASK:
  this.validateServiceTaskRules(properties, errors, warnings);
  break;
  case FlowableElementType.USER_TASK:
  this.validateUserTaskRules(properties, errors, warnings);
  break;
  case FlowableElementType.BUSINESS_RULE_TASK:
  this.validateBusinessRuleTaskRules(properties, errors, warnings);
  break;
}
  }

  private validateServiceTaskRules(
  properties: FlowableProperties,
  errors: ValidationError[],
  warnings: ValidationWarning[]
): void {
  const hasClass = properties.class;
  const hasExpression = properties.expression;
  const hasDelegateExpression = properties.delegateExpression;

  const implementationCount = [hasClass, hasExpression, hasDelegateExpression].filter(Boolean).length;

  if(implementationCount === 0) {
  errors.push({
    property: 'implementation',
    message: 'Service task must have either class, expression, or delegateExpression',
    code: 'MISSING_IMPLEMENTATION'
  });
} else if (implementationCount > 1) {
  errors.push({
    property: 'implementation',
    message: 'Service task can only have one implementation type',
    code: 'MULTIPLE_IMPLEMENTATIONS'
  });
}
  }

  private validateUserTaskRules(
  properties: FlowableProperties,
  errors: ValidationError[],
  warnings: ValidationWarning[]
): void {
  const hasAssignee = properties.assignee;
  const hasCandidateUsers = properties.candidateUsers;
  const hasCandidateGroups = properties.candidateGroups;

  if(!hasAssignee && !hasCandidateUsers && !hasCandidateGroups) {
  warnings.push({
    property: 'assignment',
    message: 'User task should have assignee or candidate users/groups',
    code: 'NO_ASSIGNMENT'
  });
}
  }

  private validateBusinessRuleTaskRules(
  properties: FlowableProperties,
  errors: ValidationError[],
  warnings: ValidationWarning[]
): void {
  if(!properties.decisionRef) {
  errors.push({
    property: 'decisionRef',
    message: 'Business rule task must have a decision reference',
    code: 'MISSING_DECISION_REF'
  });
}
  }
}
