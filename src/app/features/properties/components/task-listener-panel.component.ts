import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { TaskListener, FlowableField } from '../models/flowable-properties.interface';
import { TaskListenerService } from '../services/task-listener.service';

@Component({
  selector: 'app-task-listener-panel',
  standalone: false,
  templateUrl: './task-listener-panel.component.html',
  styleUrls: ['./task-listener-panel.component.scss']
})
export class TaskListenerPanelComponent implements OnInit, OnDestroy {
  @Input() element: any;
  @Input() listeners: TaskListener[] = [];
  @Output() listenersChange = new EventEmitter<TaskListener[]>();

  listenerForm!: FormGroup;
  selectedListenerIndex: number = -1;
  showListenerDialog: boolean = false;
  isEditMode: boolean = false;

  private destroy$ = new Subject<void>();

  eventTypes: Array<{ value: string; label: string; description: string }> = [];
  implementationTypes: Array<{ value: string; label: string }> = [];
  scriptFormats: Array<{ value: string; label: string }> = [];

  constructor(
    private fb: FormBuilder,
    private taskListenerService: TaskListenerService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    // Initialize dropdown options
    this.eventTypes = this.taskListenerService.getAvailableEventTypes();
    this.implementationTypes = this.taskListenerService.getAvailableImplementationTypes();
    this.scriptFormats = this.taskListenerService.getAvailableScriptFormats();
    
    this.loadListeners();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.listenerForm = this.fb.group({
      event: ['create', Validators.required],
      implementationType: ['class', Validators.required],
      implementation: ['', Validators.required],
      scriptFormat: ['javascript'],
      scriptContent: [''],
      scriptResource: [''],
      fields: this.fb.array([])
    });

    // Watch for implementation type changes
    this.listenerForm.get('implementationType')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(type => {
        this.onImplementationTypeChange(type);
      });
  }

  private loadListeners(): void {
    if (this.element) {
      this.listeners = this.taskListenerService.getTaskListeners(this.element);
      this.listenersChange.emit(this.listeners);
    }
  }

  get fieldsArray(): FormArray {
    return this.listenerForm.get('fields') as FormArray;
  }

  // Listener Management
  addListener(): void {
    this.selectedListenerIndex = -1;
    this.isEditMode = false;
    this.resetForm();
    this.showListenerDialog = true;
  }

  editListener(index: number): void {
    this.selectedListenerIndex = index;
    this.isEditMode = true;
    this.loadListenerToForm(this.listeners[index]);
    this.showListenerDialog = true;
  }

  deleteListener(index: number): void {
    if (confirm('Are you sure you want to delete this task listener?')) {
      try {
        if (this.element) {
          this.taskListenerService.removeTaskListener(this.element, index);
        }
        this.listeners.splice(index, 1);
        this.listenersChange.emit(this.listeners);
      } catch (error) {
        console.error('Error deleting task listener:', error);
        alert('Failed to delete task listener. Please try again.');
      }
    }
  }

  saveListener(): void {
    if (this.listenerForm.valid) {
      try {
        const formValue = this.listenerForm.value;
        const listener = this.buildListenerFromForm(formValue);
        
        // Validate the listener
        const validationResult = this.taskListenerService.validateTaskListener(listener);
        if (!validationResult.valid) {
          const errorMessages = validationResult.errors.map(e => e.message).join('\n');
          alert(`Validation failed:\n${errorMessages}`);
          return;
        }

        if (this.isEditMode && this.selectedListenerIndex >= 0) {
          // Update existing listener
          if (this.element) {
            this.taskListenerService.updateTaskListener(this.element, this.selectedListenerIndex, listener);
          }
          this.listeners[this.selectedListenerIndex] = listener;
        } else {
          // Add new listener
          if (this.element) {
            this.taskListenerService.addTaskListener(this.element, listener);
          }
          this.listeners.push(listener);
        }

        this.listenersChange.emit(this.listeners);
        this.closeListenerDialog();
      } catch (error) {
        console.error('Error saving task listener:', error);
        alert('Failed to save task listener. Please check your configuration.');
      }
    } else {
      this.markFormGroupTouched(this.listenerForm);
    }
  }

  closeListenerDialog(): void {
    this.showListenerDialog = false;
    this.selectedListenerIndex = -1;
    this.isEditMode = false;
  }

  // Field Management
  addField(): void {
    const fieldGroup = this.fb.group({
      name: ['', Validators.required],
      valueType: ['string', Validators.required],
      stringValue: [''],
      expression: ['']
    });

    this.fieldsArray.push(fieldGroup);
  }

  deleteField(index: number): void {
    if (confirm('Are you sure you want to delete this field?')) {
      this.fieldsArray.removeAt(index);
    }
  }

  getFieldFormGroup(index: number): FormGroup {
    return this.fieldsArray.at(index) as FormGroup;
  }

  // Form Helpers
  private loadListenerToForm(listener: TaskListener): void {
    // Clear fields array
    while (this.fieldsArray.length !== 0) {
      this.fieldsArray.removeAt(0);
    }

    // Determine implementation type and value
    let implementationType = 'class';
    let implementation = '';

    if (listener.class) {
      implementationType = 'class';
      implementation = listener.class;
    } else if (listener.expression) {
      implementationType = 'expression';
      implementation = listener.expression;
    } else if (listener.delegateExpression) {
      implementationType = 'delegateExpression';
      implementation = listener.delegateExpression;
    } else if (listener.script) {
      implementationType = 'script';
      implementation = listener.script.value || '';
    }

    this.listenerForm.patchValue({
      event: listener.event,
      implementationType,
      implementation,
      scriptFormat: listener.script?.scriptFormat || 'javascript',
      scriptContent: listener.script?.value || '',
      scriptResource: listener.script?.resource || ''
    });

    // Load fields
    if (listener.fields) {
      listener.fields.forEach(field => {
        const fieldGroup = this.fb.group({
          name: [field.name, Validators.required],
          valueType: [field.expression ? 'expression' : 'string', Validators.required],
          stringValue: [field.stringValue || ''],
          expression: [field.expression || '']
        });
        this.fieldsArray.push(fieldGroup);
      });
    }
  }

  private resetForm(): void {
    this.listenerForm.reset({
      event: 'create',
      implementationType: 'class',
      implementation: '',
      scriptFormat: 'javascript',
      scriptContent: '',
      scriptResource: ''
    });

    // Clear fields array
    while (this.fieldsArray.length !== 0) {
      this.fieldsArray.removeAt(0);
    }
  }

  private buildListenerFromForm(formValue: any): TaskListener {
    const listener: TaskListener = {
      event: formValue.event
    };

    // Set implementation based on type
    switch (formValue.implementationType) {
      case 'class':
        listener.class = formValue.implementation;
        break;
      case 'expression':
        listener.expression = formValue.implementation;
        break;
      case 'delegateExpression':
        listener.delegateExpression = formValue.implementation;
        break;
      case 'script':
        listener.script = {
          scriptFormat: formValue.scriptFormat,
          value: formValue.scriptContent
        };
        if (formValue.scriptResource) {
          listener.script.resource = formValue.scriptResource;
        }
        break;
    }

    // Add fields
    if (formValue.fields && formValue.fields.length > 0) {
      listener.fields = formValue.fields.map((field: any) => {
        const flowableField: FlowableField = {
          name: field.name
        };

        if (field.valueType === 'expression') {
          flowableField.expression = field.expression;
        } else {
          flowableField.stringValue = field.stringValue;
        }

        return flowableField;
      });
    }

    return listener;
  }

  private onImplementationTypeChange(type: string): void {
    const implementationControl = this.listenerForm.get('implementation');
    const scriptContentControl = this.listenerForm.get('scriptContent');

    if (type === 'script') {
      implementationControl?.clearValidators();
      scriptContentControl?.setValidators([Validators.required]);
    } else {
      implementationControl?.setValidators([Validators.required]);
      scriptContentControl?.clearValidators();
    }

    implementationControl?.updateValueAndValidity();
    scriptContentControl?.updateValueAndValidity();
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else if (control instanceof FormArray) {
        control.controls.forEach(arrayControl => {
          if (arrayControl instanceof FormGroup) {
            this.markFormGroupTouched(arrayControl);
          }
        });
      }
    });
  }

  // UI Helper Methods
  getImplementationLabel(): string {
    const type = this.listenerForm.get('implementationType')?.value;
    switch (type) {
      case 'class': return 'Class Name';
      case 'expression': return 'Expression';
      case 'delegateExpression': return 'Delegate Expression';
      case 'script': return 'Script';
      default: return 'Implementation';
    }
  }

  getImplementationPlaceholder(): string {
    const type = this.listenerForm.get('implementationType')?.value;
    switch (type) {
      case 'class': return 'com.example.MyTaskListener';
      case 'expression': return '${myBean.execute(task)}';
      case 'delegateExpression': return '${myTaskListener}';
      case 'script': return 'Enter script content';
      default: return '';
    }
  }

  isScriptImplementation(): boolean {
    return this.listenerForm.get('implementationType')?.value === 'script';
  }

  hasFieldError(fieldIndex: number, controlName: string): boolean {
    const fieldGroup = this.fieldsArray.at(fieldIndex) as FormGroup;
    const control = fieldGroup.get(controlName);
    return !!(control && control.errors && control.touched);
  }

  getFieldError(fieldIndex: number, controlName: string): string | null {
    const fieldGroup = this.fieldsArray.at(fieldIndex) as FormGroup;
    const control = fieldGroup.get(controlName);
    
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return 'This field is required';
      }
    }
    return null;
  }

  isFieldValueRequired(fieldIndex: number): boolean {
    const fieldGroup = this.fieldsArray.at(fieldIndex) as FormGroup;
    const valueType = fieldGroup.get('valueType')?.value;
    const stringValue = fieldGroup.get('stringValue')?.value;
    const expression = fieldGroup.get('expression')?.value;

    if (valueType === 'string') {
      return !stringValue || stringValue.trim().length === 0;
    } else {
      return !expression || expression.trim().length === 0;
    }
  }

  getListenerSummary(listener: TaskListener): string {
    let summary = `${listener.event.toUpperCase()}`;
    
    if (listener.class) {
      summary += ` - Class: ${listener.class}`;
    } else if (listener.expression) {
      summary += ` - Expression: ${listener.expression}`;
    } else if (listener.delegateExpression) {
      summary += ` - Delegate: ${listener.delegateExpression}`;
    } else if (listener.script) {
      summary += ` - Script (${listener.script.scriptFormat})`;
    }

    if (listener.fields && listener.fields.length > 0) {
      summary += ` [${listener.fields.length} field${listener.fields.length !== 1 ? 's' : ''}]`;
    }

    return summary;
  }

  getEventDescription(eventType: string): string {
    const eventInfo = this.eventTypes.find(e => e.value === eventType);
    return eventInfo?.description || '';
  }
}