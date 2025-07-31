import { Component, Input, OnInit, OnDestroy, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { is } from 'bpmn-js/lib/util/ModelUtil';

import { FlowablePropertiesService } from '../services/flowable-properties.service';
import {
    FlowableProperties,
    PropertySchema,
    ValidationResult,
    FlowableElementType,
    ExecutionListener,
    TaskListener
} from '../models/flowable-properties.interface';

@Component({
    selector: 'app-properties-panel',
    standalone: false,
    templateUrl: './properties-panel.component.html',
    styleUrls: ['./properties-panel.component.scss']
})
export class PropertiesPanelComponent implements OnInit, OnDestroy, OnChanges {
    @Input() selectedElement: any = null;
    @Input() elementType: string = '';
    @Input() properties: FlowableProperties = {};
    @Output() propertiesChange = new EventEmitter<FlowableProperties>();

    propertiesForm: FormGroup = new FormGroup({});
    propertySchemas: PropertySchema[] = [];
    validationResult: ValidationResult = { valid: true, errors: [], warnings: [] };
    propertyGroups: { [key: string]: PropertySchema[] } = {};
    expandedGroups: Set<string> = new Set(['General']);

    // Current properties state
    currentProperties: FlowableProperties = {};

    private destroy$ = new Subject<void>();
    private readonly DEBOUNCE_TIME = 300;

    constructor(
        private fb: FormBuilder,
        private flowablePropertiesService: FlowablePropertiesService
    ) { }

    ngOnInit(): void {
        this.initializeForm();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['selectedElement'] || changes['elementType'] || changes['properties']) {
            this.updatePropertiesPanel();
        }
    }

    private initializeForm(): void {
        this.propertiesForm = this.fb.group({});
        this.setupFormValueChanges();
    }

    private updatePropertiesPanel(): void {
        if (!this.selectedElement || !this.elementType) {
            this.clearPanel();
            return;
        }

        // Update current properties state
        this.currentProperties = { ...this.properties };

        // Get property schemas for the element type
        this.propertySchemas = this.flowablePropertiesService.getPropertiesSchema(this.elementType);

        // Group properties by category
        this.groupProperties();

        // Build reactive form
        this.buildForm();

        // Validate current properties
        this.validateProperties();
    }

    private clearPanel(): void {
        this.propertySchemas = [];
        this.propertyGroups = {};
        this.propertiesForm = this.fb.group({});
        this.validationResult = { valid: true, errors: [], warnings: [] };
    }

    private groupProperties(): void {
        this.propertyGroups = {};

        this.propertySchemas.forEach(schema => {
            const group = schema.group || 'General';
            if (!this.propertyGroups[group]) {
                this.propertyGroups[group] = [];
            }
            this.propertyGroups[group].push(schema);
        });
    }

    private buildForm(): void {
        const formControls: { [key: string]: FormControl } = {};

        this.propertySchemas.forEach(schema => {
            const value = this.properties[schema.key as keyof FlowableProperties] || '';
            const validators = this.buildValidators(schema);

            formControls[schema.key] = new FormControl(value, validators);
        });

        this.propertiesForm = this.fb.group(formControls);
        this.setupFormValueChanges();
    }

    private buildValidators(schema: PropertySchema): any[] {
        const validators: any[] = [];

        if (schema.required) {
            validators.push(Validators.required);
        }

        if (schema.validation) {
            const validation = schema.validation;

            if (validation.pattern) {
                validators.push(Validators.pattern(validation.pattern));
            }

            if (validation.minLength !== undefined) {
                validators.push(Validators.minLength(validation.minLength));
            }

            if (validation.maxLength !== undefined) {
                validators.push(Validators.maxLength(validation.maxLength));
            }

            if (validation.min !== undefined) {
                validators.push(Validators.min(validation.min));
            }

            if (validation.max !== undefined) {
                validators.push(Validators.max(validation.max));
            }
        }

        return validators;
    }

    private setupFormValueChanges(): void {
        this.propertiesForm.valueChanges
            .pipe(
                debounceTime(this.DEBOUNCE_TIME),
                distinctUntilChanged(),
                takeUntil(this.destroy$)
            )
            .subscribe(formValue => {
                this.onFormValueChange(formValue);
            });
    }

    private onFormValueChange(formValue: any): void {
        // Update properties object
        const updatedProperties: FlowableProperties = { ...this.properties };

        Object.keys(formValue).forEach(key => {
            const value = formValue[key];
            if (value !== null && value !== undefined && value !== '') {
                (updatedProperties as any)[key] = value;
            } else {
                delete (updatedProperties as any)[key];
            }
        });

        // Validate the updated properties
        this.validateProperties(updatedProperties);

        // Emit the changes
        this.propertiesChange.emit(updatedProperties);
    }

    private validateProperties(properties: FlowableProperties = this.properties): void {
        this.validationResult = this.flowablePropertiesService.validateAllProperties(
            properties,
            this.elementType
        );

        // Update form control errors
        this.updateFormControlErrors();
    }

    private updateFormControlErrors(): void {
        // Clear existing errors
        Object.keys(this.propertiesForm.controls).forEach(key => {
            const control = this.propertiesForm.get(key);
            if (control) {
                const currentErrors = control.errors || {};
                delete currentErrors['flowableValidation'];
                control.setErrors(Object.keys(currentErrors).length > 0 ? currentErrors : null);
            }
        });

        // Set new validation errors
        this.validationResult.errors.forEach(error => {
            const control = this.propertiesForm.get(error.property);
            if (control) {
                const currentErrors = control.errors || {};
                currentErrors['flowableValidation'] = {
                    message: error.message,
                    code: error.code
                };
                control.setErrors(currentErrors);
            }
        });
    }

    // Template helper methods
    getGroupNames(): string[] {
        return Object.keys(this.propertyGroups);
    }

    toggleGroup(groupName: string): void {
        if (this.expandedGroups.has(groupName)) {
            this.expandedGroups.delete(groupName);
        } else {
            this.expandedGroups.add(groupName);
        }
    }

    isGroupExpanded(groupName: string): boolean {
        return this.expandedGroups.has(groupName);
    }

    getControlError(controlName: string): string | null {
        const control = this.propertiesForm.get(controlName);
        if (!control || !control.errors) {
            return null;
        }

        // Check for Flowable validation errors first
        if (control.errors['flowableValidation']) {
            return control.errors['flowableValidation'].message;
        }

        // Check for standard validation errors
        if (control.errors['required']) {
            return 'This field is required';
        }

        if (control.errors['pattern']) {
            return 'Invalid format';
        }

        if (control.errors['minlength']) {
            return `Minimum length is ${control.errors['minlength'].requiredLength}`;
        }

        if (control.errors['maxlength']) {
            return `Maximum length is ${control.errors['maxlength'].requiredLength}`;
        }

        if (control.errors['min']) {
            return `Minimum value is ${control.errors['min'].min}`;
        }

        if (control.errors['max']) {
            return `Maximum value is ${control.errors['max'].max}`;
        }

        return 'Invalid value';
    }

    hasControlError(controlName: string): boolean {
        const control = this.propertiesForm.get(controlName);
        return !!(control && control.errors && (control.dirty || control.touched));
    }

    getControlWarning(controlName: string): string | null {
        const warning = this.validationResult.warnings.find(w => w.property === controlName);
        return warning ? warning.message : null;
    }

    hasControlWarning(controlName: string): boolean {
        return !!this.getControlWarning(controlName);
    }

    // Reset form to default values
    resetToDefaults(): void {
        const defaultProperties = this.flowablePropertiesService.getDefaultProperties(this.elementType);
        this.propertiesForm.patchValue(defaultProperties);
    }

    // Check if form has unsaved changes
    hasUnsavedChanges(): boolean {
        return this.propertiesForm.dirty;
    }

    // Listener Support Methods
    supportsExecutionListeners(): boolean {
        if (!this.selectedElement) {
            return false;
        }

        // Execution listeners are supported on activities, gateways, and events
        return is(this.selectedElement, 'bpmn:Activity') ||
               is(this.selectedElement, 'bpmn:Gateway') ||
               is(this.selectedElement, 'bpmn:Event') ||
               is(this.selectedElement, 'bpmn:Process');
    }

    supportsTaskListeners(): boolean {
        if (!this.selectedElement) {
            return false;
        }

        // Task listeners are only supported on User Tasks
        return is(this.selectedElement, 'bpmn:UserTask');
    }

    onExecutionListenersChange(listeners: ExecutionListener[]): void {
        this.currentProperties = {
            ...this.currentProperties,
            executionListeners: listeners
        };

        this.validateProperties(this.currentProperties);
        this.propertiesChange.emit(this.currentProperties);
    }

    onTaskListenersChange(listeners: TaskListener[]): void {
        this.currentProperties = {
            ...this.currentProperties,
            taskListeners: listeners
        };

        this.validateProperties(this.currentProperties);
        this.propertiesChange.emit(this.currentProperties);
    }
}