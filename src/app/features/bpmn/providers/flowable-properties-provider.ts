import { 
  PropertiesProvider
} from 'bpmn-js-properties-panel';

import { 
  TextFieldEntry,
  isTextFieldEntryEdited,
  TextAreaEntry,
  isTextAreaEntryEdited,
  CheckboxEntry,
  isCheckboxEntryEdited,
  SelectEntry,
  isSelectEntryEdited,
  ListEntry,
  isListEntryEdited
} from '@bpmn-io/properties-panel';

import { is } from 'bpmn-js/lib/util/ModelUtil';

/**
 * Flowable Properties Provider for bpmn-js properties panel
 * Extends the standard BPMN properties with Flowable-specific attributes
 */
export default class FlowablePropertiesProvider {
  
  constructor(eventBus: any, bpmnFactory: any, elementRegistry: any, translate: any, modeling: any) {
    this._eventBus = eventBus;
    this._bpmnFactory = bpmnFactory;
    this._elementRegistry = elementRegistry;
    this._translate = translate;
    this._modeling = modeling;
  }

  private _eventBus: any;
  private _bpmnFactory: any;
  private _elementRegistry: any;
  private _translate: any;
  private _modeling: any;

  getGroups(element: any) {
    const groups = [];

    // Add Flowable-specific property groups
    if (this.canHaveFlowableProperties(element)) {
      groups.push(...this.createFlowableGroups(element));
    }

    return groups;
  }

  private canHaveFlowableProperties(element: any): boolean {
    return is(element, 'bpmn:Task') ||
           is(element, 'bpmn:ServiceTask') ||
           is(element, 'bpmn:UserTask') ||
           is(element, 'bpmn:ScriptTask') ||
           is(element, 'bpmn:BusinessRuleTask') ||
           is(element, 'bpmn:SendTask') ||
           is(element, 'bpmn:ReceiveTask') ||
           is(element, 'bpmn:ManualTask') ||
           is(element, 'bpmn:Process') ||
           is(element, 'bpmn:SequenceFlow') ||
           is(element, 'bpmn:Gateway');
  }

  private canHaveListeners(element: any): boolean {
    return is(element, 'bpmn:Task') ||
           is(element, 'bpmn:ServiceTask') ||
           is(element, 'bpmn:UserTask') ||
           is(element, 'bpmn:ScriptTask') ||
           is(element, 'bpmn:BusinessRuleTask') ||
           is(element, 'bpmn:SendTask') ||
           is(element, 'bpmn:ReceiveTask') ||
           is(element, 'bpmn:ManualTask') ||
           is(element, 'bpmn:Process') ||
           is(element, 'bpmn:SequenceFlow') ||
           is(element, 'bpmn:Gateway');
  }

  private createFlowableGroups(element: any) {
    const groups = [];

    // General Flowable Properties
    groups.push({
      id: 'flowable-general',
      label: this._translate('Flowable'),
      entries: this.createGeneralFlowableEntries(element)
    });

    // Task-specific properties
    if (is(element, 'bpmn:UserTask')) {
      groups.push({
        id: 'flowable-forms',
        label: this._translate('Forms'),
        entries: this.createFormEntries(element)
      });

      groups.push({
        id: 'flowable-assignment',
        label: this._translate('Assignment'),
        entries: this.createAssignmentEntries(element)
      });
    }

    // Service Task specific properties
    if (is(element, 'bpmn:ServiceTask')) {
      groups.push({
        id: 'flowable-implementation',
        label: this._translate('Implementation'),
        entries: this.createImplementationEntries(element)
      });
    }

    // Listeners
    if (this.canHaveListeners(element)) {
      groups.push({
        id: 'flowable-listeners',
        label: this._translate('Listeners'),
        entries: this.createListenerEntries(element)
      });
    }

    return groups;
  }

  private createGeneralFlowableEntries(element: any) {
    return [
      // Asynchronous execution
      {
        id: 'flowable-async',
        element,
        component: CheckboxEntry,
        isEdited: isCheckboxEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'async') === 'true',
        setValue: (value: boolean) => this.setFlowableProperty(element, 'async', value ? 'true' : 'false'),
        label: this._translate('Asynchronous'),
        description: this._translate('Execute this activity asynchronously')
      },
      // Exclusive execution
      {
        id: 'flowable-exclusive',
        element,
        component: CheckboxEntry,
        isEdited: isCheckboxEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'exclusive') !== 'false',
        setValue: (value: boolean) => this.setFlowableProperty(element, 'exclusive', value ? 'true' : 'false'),
        label: this._translate('Exclusive'),
        description: this._translate('Execute this activity exclusively')
      }
    ];
  }

  private createFormEntries(element: any) {
    return [
      // Form Key
      {
        id: 'flowable-form-key',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'formKey') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'formKey', value),
        label: this._translate('Form Key'),
        description: this._translate('Key of the form to render for this user task')
      },
      // Form Field Validation
      {
        id: 'flowable-form-field-validation',
        element,
        component: CheckboxEntry,
        isEdited: isCheckboxEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'formFieldValidation') === 'true',
        setValue: (value: boolean) => this.setFlowableProperty(element, 'formFieldValidation', value ? 'true' : 'false'),
        label: this._translate('Form Field Validation'),
        description: this._translate('Enable form field validation')
      }
    ];
  }

  private createAssignmentEntries(element: any) {
    return [
      // Assignee
      {
        id: 'flowable-assignee',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'assignee') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'assignee', value),
        label: this._translate('Assignee'),
        description: this._translate('User assigned to this task')
      },
      // Candidate Users
      {
        id: 'flowable-candidate-users',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'candidateUsers') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'candidateUsers', value),
        label: this._translate('Candidate Users'),
        description: this._translate('Comma-separated list of candidate users')
      },
      // Candidate Groups
      {
        id: 'flowable-candidate-groups',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'candidateGroups') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'candidateGroups', value),
        label: this._translate('Candidate Groups'),
        description: this._translate('Comma-separated list of candidate groups')
      },
      // Due Date
      {
        id: 'flowable-due-date',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'dueDate') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'dueDate', value),
        label: this._translate('Due Date'),
        description: this._translate('Due date expression for this task')
      },
      // Priority
      {
        id: 'flowable-priority',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'priority') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'priority', value),
        label: this._translate('Priority'),
        description: this._translate('Priority of this task')
      }
    ];
  }

  private createImplementationEntries(element: any) {
    return [
      // Implementation Type
      {
        id: 'flowable-implementation-type',
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => this.getImplementationType(element),
        setValue: (value: string) => this.setImplementationType(element, value),
        label: this._translate('Implementation'),
        getOptions: () => [
          { value: '', label: this._translate('') },
          { value: 'class', label: this._translate('Java Class') },
          { value: 'expression', label: this._translate('Expression') },
          { value: 'delegateExpression', label: this._translate('Delegate Expression') }
        ]
      },
      // Implementation Value
      {
        id: 'flowable-implementation-value',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getImplementationValue(element),
        setValue: (value: string) => this.setImplementationValue(element, value),
        label: this._translate('Value'),
        description: this._translate('Implementation value')
      },
      // Result Variable
      {
        id: 'flowable-result-variable',
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getFlowableProperty(element, 'resultVariable') || '',
        setValue: (value: string) => this.setFlowableProperty(element, 'resultVariable', value),
        label: this._translate('Result Variable'),
        description: this._translate('Variable to store the result')
      }
    ];
  }

  private createListenerEntries(element: any) {
    const entries = [];
    
    // Show existing execution listeners first
    const executionListeners = this.getExecutionListeners(element);
    
    // Add button to create new execution listener
    entries.push({
      id: 'flowable-add-execution-listener-btn',
      element,
      component: CheckboxEntry,
      isEdited: () => false,
      getValue: () => false,
      setValue: (value: boolean) => {
        if (value) {
          this.addExecutionListener(element);
          // Reset the checkbox after adding
          setTimeout(() => {
            this._modeling.updateProperties(element, {});
          }, 100);
        }
      },
      label: this._translate('+ Add Execution Listener'),
      description: this._translate('Check to add a new execution listener')
    });

    // Show existing execution listeners
    executionListeners.forEach((listener, index) => {
      entries.push(...this.createExecutionListenerEntries(element, listener, index));
    });

    // Add Task Listener Button (for User Tasks)
    if (is(element, 'bpmn:UserTask')) {
      const taskListeners = this.getTaskListeners(element);
      
      entries.push({
        id: 'flowable-add-task-listener-btn',
        element,
        component: CheckboxEntry,
        isEdited: () => false,
        getValue: () => false,
        setValue: (value: boolean) => {
          if (value) {
            this.addTaskListener(element);
            // Reset the checkbox after adding
            setTimeout(() => {
              this._modeling.updateProperties(element, {});
            }, 100);
          }
        },
        label: this._translate('+ Add Task Listener'),
        description: this._translate('Check to add a new task listener')
      });

      // Show existing task listeners
      taskListeners.forEach((listener, index) => {
        entries.push(...this.createTaskListenerEntries(element, listener, index));
      });
    }

    return entries;
  }

  private createExecutionListenerEntries(element: any, listener: any, index: number): any[] {
    return [
      // Execution Listener Header with Remove Option
      {
        id: `execution-listener-header-${index}`,
        element,
        component: CheckboxEntry,
        isEdited: () => false,
        getValue: () => false,
        setValue: (value: boolean) => {
          if (value) {
            this.removeExecutionListener(element, index);
          }
        },
        label: this._translate(`🗑️ Remove Execution Listener ${index + 1}`),
        description: this._translate('Check to remove this execution listener')
      },
      // Event
      {
        id: `execution-listener-event-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => listener.get('event') || 'start',
        setValue: (value: string) => this.updateExecutionListenerProperty(element, index, 'event', value),
        label: this._translate(`Listener ${index + 1} - Event`),
        getOptions: () => [
          { value: 'start', label: this._translate('Start') },
          { value: 'end', label: this._translate('End') },
          { value: 'take', label: this._translate('Take') }
        ]
      },
      // Implementation Type
      {
        id: `execution-listener-type-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => this.getExecutionListenerImplementationType(listener),
        setValue: (value: string) => this.setExecutionListenerImplementationType(element, index, value),
        label: this._translate(`Listener ${index + 1} - Type`),
        getOptions: () => [
          { value: 'class', label: this._translate('Java Class') },
          { value: 'expression', label: this._translate('Expression') },
          { value: 'delegateExpression', label: this._translate('Delegate Expression') }
        ]
      },
      // Implementation Value
      {
        id: `execution-listener-value-${index}`,
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getExecutionListenerImplementationValue(listener),
        setValue: (value: string) => this.setExecutionListenerImplementationValue(element, index, value),
        label: this._translate(`Listener ${index + 1} - Value`),
        description: this._translate('Implementation value')
      }
    ];
  }

  private createTaskListenerEntries(element: any, listener: any, index: number): any[] {
    return [
      // Task Listener Header with Remove Option
      {
        id: `task-listener-header-${index}`,
        element,
        component: CheckboxEntry,
        isEdited: () => false,
        getValue: () => false,
        setValue: (value: boolean) => {
          if (value) {
            this.removeTaskListener(element, index);
          }
        },
        label: this._translate(`🗑️ Remove Task Listener ${index + 1}`),
        description: this._translate('Check to remove this task listener')
      },
      // Event
      {
        id: `task-listener-event-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => listener.get('event') || 'create',
        setValue: (value: string) => this.updateTaskListenerProperty(element, index, 'event', value),
        label: this._translate(`Task Listener ${index + 1} - Event`),
        getOptions: () => [
          { value: 'create', label: this._translate('Create') },
          { value: 'assignment', label: this._translate('Assignment') },
          { value: 'complete', label: this._translate('Complete') },
          { value: 'delete', label: this._translate('Delete') }
        ]
      },
      // Implementation Type
      {
        id: `task-listener-type-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => this.getTaskListenerImplementationType(listener),
        setValue: (value: string) => this.setTaskListenerImplementationType(element, index, value),
        label: this._translate(`Task Listener ${index + 1} - Type`),
        getOptions: () => [
          { value: 'class', label: this._translate('Java Class') },
          { value: 'expression', label: this._translate('Expression') },
          { value: 'delegateExpression', label: this._translate('Delegate Expression') }
        ]
      },
      // Implementation Value
      {
        id: `task-listener-value-${index}`,
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getTaskListenerImplementationValue(listener),
        setValue: (value: string) => this.setTaskListenerImplementationValue(element, index, value),
        label: this._translate(`Task Listener ${index + 1} - Value`),
        description: this._translate('Implementation value')
      }
    ];
  }

  // Execution Listener Management
  private getExecutionListeners(element: any): any[] {
    const businessObject = element.businessObject;
    const extensionElements = businessObject.get('extensionElements');
    
    if (!extensionElements) {
      return [];
    }
    
    const executionListeners = extensionElements.get('values').filter((el: any) => 
      el.$type === 'flowable:ExecutionListener'
    );
    
    return executionListeners || [];
  }

  private addExecutionListener(element: any): void {
    const businessObject = element.businessObject;
    
    // Create new execution listener
    const executionListener = this._bpmnFactory.create('flowable:ExecutionListener', {
      event: 'start',
      class: ''
    });
    
    // Get or create extension elements
    let extensionElements = businessObject.get('extensionElements');
    if (!extensionElements) {
      extensionElements = this._bpmnFactory.create('bpmn:ExtensionElements');
    }
    
    // Add listener to extension elements
    const values = extensionElements.get('values') || [];
    values.push(executionListener);
    extensionElements.set('values', values);
    
    // Update the element
    this._modeling.updateProperties(element, {
      extensionElements: extensionElements
    });
    
    console.log('Added execution listener:', executionListener);
  }

  private removeExecutionListener(element: any, index: number): void {
    const businessObject = element.businessObject;
    const extensionElements = businessObject.get('extensionElements');
    
    if (!extensionElements) {
      return;
    }
    
    const values = extensionElements.get('values') || [];
    const executionListeners = values.filter((el: any) => el.$type === 'flowable:ExecutionListener');
    
    if (index >= 0 && index < executionListeners.length) {
      // Remove the listener from values
      const listenerToRemove = executionListeners[index];
      const updatedValues = values.filter((el: any) => el !== listenerToRemove);
      
      extensionElements.set('values', updatedValues);
      
      // Update the element
      this._modeling.updateProperties(element, {
        extensionElements: updatedValues.length > 0 ? extensionElements : undefined
      });
      
      console.log('Removed execution listener at index:', index);
    }
  }

  private renderExecutionListenerItem(element: any, listener: any, index: number): any[] {
    return [
      // Event
      {
        id: `execution-listener-event-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => listener.get('event') || '',
        setValue: (value: string) => this.updateExecutionListenerProperty(element, index, 'event', value),
        label: this._translate('Event'),
        getOptions: () => [
          { value: 'start', label: this._translate('Start') },
          { value: 'end', label: this._translate('End') },
          { value: 'take', label: this._translate('Take') }
        ]
      },
      // Implementation Type
      {
        id: `execution-listener-type-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => this.getExecutionListenerImplementationType(listener),
        setValue: (value: string) => this.setExecutionListenerImplementationType(element, index, value),
        label: this._translate('Type'),
        getOptions: () => [
          { value: 'class', label: this._translate('Java Class') },
          { value: 'expression', label: this._translate('Expression') },
          { value: 'delegateExpression', label: this._translate('Delegate Expression') }
        ]
      },
      // Implementation Value
      {
        id: `execution-listener-value-${index}`,
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getExecutionListenerImplementationValue(listener),
        setValue: (value: string) => this.setExecutionListenerImplementationValue(element, index, value),
        label: this._translate('Value'),
        description: this._translate('Implementation value')
      }
    ];
  }

  // Task Listener Management
  private getTaskListeners(element: any): any[] {
    const businessObject = element.businessObject;
    const extensionElements = businessObject.get('extensionElements');
    
    if (!extensionElements) {
      return [];
    }
    
    const taskListeners = extensionElements.get('values').filter((el: any) => 
      el.$type === 'flowable:TaskListener'
    );
    
    return taskListeners || [];
  }

  private addTaskListener(element: any): void {
    const businessObject = element.businessObject;
    
    // Create new task listener
    const taskListener = this._bpmnFactory.create('flowable:TaskListener', {
      event: 'create',
      class: ''
    });
    
    // Get or create extension elements
    let extensionElements = businessObject.get('extensionElements');
    if (!extensionElements) {
      extensionElements = this._bpmnFactory.create('bpmn:ExtensionElements');
    }
    
    // Add listener to extension elements
    const values = extensionElements.get('values') || [];
    values.push(taskListener);
    extensionElements.set('values', values);
    
    // Update the element
    this._modeling.updateProperties(element, {
      extensionElements: extensionElements
    });
    
    console.log('Added task listener:', taskListener);
  }

  private removeTaskListener(element: any, index: number): void {
    const businessObject = element.businessObject;
    const extensionElements = businessObject.get('extensionElements');
    
    if (!extensionElements) {
      return;
    }
    
    const values = extensionElements.get('values') || [];
    const taskListeners = values.filter((el: any) => el.$type === 'flowable:TaskListener');
    
    if (index >= 0 && index < taskListeners.length) {
      // Remove the listener from values
      const listenerToRemove = taskListeners[index];
      const updatedValues = values.filter((el: any) => el !== listenerToRemove);
      
      extensionElements.set('values', updatedValues);
      
      // Update the element
      this._modeling.updateProperties(element, {
        extensionElements: updatedValues.length > 0 ? extensionElements : undefined
      });
      
      console.log('Removed task listener at index:', index);
    }
  }

  private renderTaskListenerItem(element: any, listener: any, index: number): any[] {
    return [
      // Event
      {
        id: `task-listener-event-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => listener.get('event') || '',
        setValue: (value: string) => this.updateTaskListenerProperty(element, index, 'event', value),
        label: this._translate('Event'),
        getOptions: () => [
          { value: 'create', label: this._translate('Create') },
          { value: 'assignment', label: this._translate('Assignment') },
          { value: 'complete', label: this._translate('Complete') },
          { value: 'delete', label: this._translate('Delete') }
        ]
      },
      // Implementation Type
      {
        id: `task-listener-type-${index}`,
        element,
        component: SelectEntry,
        isEdited: isSelectEntryEdited,
        getValue: () => this.getTaskListenerImplementationType(listener),
        setValue: (value: string) => this.setTaskListenerImplementationType(element, index, value),
        label: this._translate('Type'),
        getOptions: () => [
          { value: 'class', label: this._translate('Java Class') },
          { value: 'expression', label: this._translate('Expression') },
          { value: 'delegateExpression', label: this._translate('Delegate Expression') }
        ]
      },
      // Implementation Value
      {
        id: `task-listener-value-${index}`,
        element,
        component: TextFieldEntry,
        isEdited: isTextFieldEntryEdited,
        getValue: () => this.getTaskListenerImplementationValue(listener),
        setValue: (value: string) => this.setTaskListenerImplementationValue(element, index, value),
        label: this._translate('Value'),
        description: this._translate('Implementation value')
      }
    ];
  }

  // Helper methods for execution listeners
  private updateExecutionListenerProperty(element: any, index: number, property: string, value: string): void {
    const listeners = this.getExecutionListeners(element);
    if (index >= 0 && index < listeners.length) {
      listeners[index].set(property, value);
      this._modeling.updateProperties(element, {});
    }
  }

  private getExecutionListenerImplementationType(listener: any): string {
    if (listener.get('class')) return 'class';
    if (listener.get('expression')) return 'expression';
    if (listener.get('delegateExpression')) return 'delegateExpression';
    return 'class';
  }

  private setExecutionListenerImplementationType(element: any, index: number, type: string): void {
    const listeners = this.getExecutionListeners(element);
    if (index >= 0 && index < listeners.length) {
      const listener = listeners[index];
      
      // Clear all implementation properties
      listener.set('class', undefined);
      listener.set('expression', undefined);
      listener.set('delegateExpression', undefined);
      
      // Set the current implementation value to empty for the new type
      listener.set(type, '');
      
      this._modeling.updateProperties(element, {});
    }
  }

  private getExecutionListenerImplementationValue(listener: any): string {
    return listener.get('class') ||
           listener.get('expression') ||
           listener.get('delegateExpression') ||
           '';
  }

  private setExecutionListenerImplementationValue(element: any, index: number, value: string): void {
    const listeners = this.getExecutionListeners(element);
    if (index >= 0 && index < listeners.length) {
      const listener = listeners[index];
      const type = this.getExecutionListenerImplementationType(listener);
      listener.set(type, value);
      this._modeling.updateProperties(element, {});
    }
  }

  // Helper methods for task listeners
  private updateTaskListenerProperty(element: any, index: number, property: string, value: string): void {
    const listeners = this.getTaskListeners(element);
    if (index >= 0 && index < listeners.length) {
      listeners[index].set(property, value);
      this._modeling.updateProperties(element, {});
    }
  }

  private getTaskListenerImplementationType(listener: any): string {
    if (listener.get('class')) return 'class';
    if (listener.get('expression')) return 'expression';
    if (listener.get('delegateExpression')) return 'delegateExpression';
    return 'class';
  }

  private setTaskListenerImplementationType(element: any, index: number, type: string): void {
    const listeners = this.getTaskListeners(element);
    if (index >= 0 && index < listeners.length) {
      const listener = listeners[index];
      
      // Clear all implementation properties
      listener.set('class', undefined);
      listener.set('expression', undefined);
      listener.set('delegateExpression', undefined);
      
      // Set the current implementation value to empty for the new type
      listener.set(type, '');
      
      this._modeling.updateProperties(element, {});
    }
  }

  private getTaskListenerImplementationValue(listener: any): string {
    return listener.get('class') ||
           listener.get('expression') ||
           listener.get('delegateExpression') ||
           '';
  }

  private setTaskListenerImplementationValue(element: any, index: number, value: string): void {
    const listeners = this.getTaskListeners(element);
    if (index >= 0 && index < listeners.length) {
      const listener = listeners[index];
      const type = this.getTaskListenerImplementationType(listener);
      listener.set(type, value);
      this._modeling.updateProperties(element, {});
    }
  }

  // Helper methods for getting and setting Flowable properties
  private getFlowableProperty(element: any, propertyName: string): string | undefined {
    const businessObject = element.businessObject;
    return businessObject.get(`flowable:${propertyName}`);
  }

  private setFlowableProperty(element: any, propertyName: string, value: string | undefined): void {
    const properties: any = {};
    properties[`flowable:${propertyName}`] = value;
    this._modeling.updateProperties(element, properties);
  }

  private getImplementationType(element: any): string {
    const businessObject = element.businessObject;
    if (businessObject.get('flowable:class')) return 'class';
    if (businessObject.get('flowable:expression')) return 'expression';
    if (businessObject.get('flowable:delegateExpression')) return 'delegateExpression';
    return '';
  }

  private setImplementationType(element: any, type: string): void {
    const modeling = this._eventBus._modeler.get('modeling');
    const properties: any = {
      'flowable:class': undefined,
      'flowable:expression': undefined,
      'flowable:delegateExpression': undefined
    };
    
    // Clear all implementation properties first
    modeling.updateProperties(element, properties);
  }

  private getImplementationValue(element: any): string {
    const businessObject = element.businessObject;
    return businessObject.get('flowable:class') ||
           businessObject.get('flowable:expression') ||
           businessObject.get('flowable:delegateExpression') ||
           '';
  }

  private setImplementationValue(element: any, value: string): void {
    const type = this.getImplementationType(element);
    if (type) {
      this.setFlowableProperty(element, type, value);
    }
  }

  private getExecutionListenersSummary(element: any): string {
    const businessObject = element.businessObject;
    const listeners = businessObject.get('flowable:executionListener') || [];
    if (listeners.length === 0) {
      return 'No execution listeners configured';
    }
    return `${listeners.length} execution listener(s) configured`;
  }

  private getTaskListenersSummary(element: any): string {
    const businessObject = element.businessObject;
    const listeners = businessObject.get('flowable:taskListener') || [];
    if (listeners.length === 0) {
      return 'No task listeners configured';
    }
    return `${listeners.length} task listener(s) configured`;
  }
}

// Module export for integration with bpmn-js
export const flowablePropertiesProvider = {
  __init__: ['flowablePropertiesProvider'],
  flowablePropertiesProvider: ['type', FlowablePropertiesProvider, 'eventBus', 'bpmnFactory', 'elementRegistry', 'translate', 'modeling']
};