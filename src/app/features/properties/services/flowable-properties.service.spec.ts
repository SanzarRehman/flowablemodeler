import { TestBed } from '@angular/core/testing';
import { FlowablePropertiesService } from './flowable-properties.service';
import { FlowableElementType, FlowableProperties } from '../models/flowable-properties.interface';

describe('FlowablePropertiesService', () => {
  let service: FlowablePropertiesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FlowablePropertiesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getPropertiesSchema', () => {
    it('should return base schema for unknown element type', () => {
      const schema = service.getPropertiesSchema('unknown');
      
      expect(schema.length).toBeGreaterThan(0);
      expect(schema.some(prop => prop.key === 'id')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'name')).toBeTruthy();
    });

    it('should return user task specific schema', () => {
      const schema = service.getPropertiesSchema(FlowableElementType.USER_TASK);
      
      expect(schema.some(prop => prop.key === 'assignee')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'candidateUsers')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'candidateGroups')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'formKey')).toBeTruthy();
    });

    it('should return service task specific schema', () => {
      const schema = service.getPropertiesSchema(FlowableElementType.SERVICE_TASK);
      
      expect(schema.some(prop => prop.key === 'class')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'expression')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'delegateExpression')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'type')).toBeTruthy();
    });

    it('should return business rule task specific schema', () => {
      const schema = service.getPropertiesSchema(FlowableElementType.BUSINESS_RULE_TASK);
      
      expect(schema.some(prop => prop.key === 'decisionRef')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'decisionRefBinding')).toBeTruthy();
      expect(schema.some(prop => prop.key === 'mapDecisionResult')).toBeTruthy();
    });
  });

  describe('getDefaultProperties', () => {
    it('should return default properties for user task', () => {
      const defaults = service.getDefaultProperties(FlowableElementType.USER_TASK);
      
      expect(defaults.async).toBe(false);
      expect(defaults.asyncBefore).toBe(false);
      expect(defaults.asyncAfter).toBe(false);
      expect(defaults.exclusive).toBe(true);
      expect(defaults.formFieldValidation).toBe(true);
    });

    it('should return default properties for service task', () => {
      const defaults = service.getDefaultProperties(FlowableElementType.SERVICE_TASK);
      
      expect(defaults.async).toBe(false);
      expect(defaults.type).toBe('java');
      expect(defaults.exclusive).toBe(true);
    });

    it('should return default properties for process', () => {
      const defaults = service.getDefaultProperties(FlowableElementType.PROCESS);
      
      expect(defaults.isExecutable).toBe(true);
      expect(defaults.historyLevel).toBe('audit');
    });

    it('should return default properties for business rule task', () => {
      const defaults = service.getDefaultProperties(FlowableElementType.BUSINESS_RULE_TASK);
      
      expect(defaults.decisionRefBinding).toBe('latest');
      expect(defaults.mapDecisionResult).toBe('singleEntry');
    });
  });

  describe('validateProperty', () => {
    it('should validate valid ID', () => {
      const result = service.validateProperty('id', 'validId123');
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject invalid ID', () => {
      const result = service.validateProperty('id', '123invalid');
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].code).toBe('INVALID_ID');
    });

    it('should validate valid UEL expression', () => {
      const result = service.validateProperty('expression', '${someVariable}');
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject invalid UEL expression', () => {
      const result = service.validateProperty('expression', '${incomplete');
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].code).toBe('INVALID_UEL_EXPRESSION');
    });

    it('should validate valid Java class name', () => {
      const result = service.validateProperty('class', 'com.example.MyClass');
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject invalid Java class name', () => {
      const result = service.validateProperty('class', '123.invalid.Class');
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].code).toBe('INVALID_JAVA_CLASS');
    });

    it('should validate valid candidate users list', () => {
      const result = service.validateProperty('candidateUsers', 'user1,user2,${dynamicUser}');
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should validate valid priority number', () => {
      const result = service.validateProperty('priority', '50');
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should validate valid priority expression', () => {
      const result = service.validateProperty('priority', '${priorityVariable}');
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject invalid priority', () => {
      const result = service.validateProperty('priority', 'invalid');
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].code).toBe('INVALID_PRIORITY');
    });
  });

  describe('validateAllProperties', () => {
    it('should validate service task with valid class implementation', () => {
      const properties: FlowableProperties = {
        id: 'serviceTask1',
        name: 'My Service Task',
        class: 'com.example.MyDelegate',
        async: false
      };

      const result = service.validateAllProperties(properties, FlowableElementType.SERVICE_TASK);
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject service task without implementation', () => {
      const properties: FlowableProperties = {
        id: 'serviceTask1',
        name: 'My Service Task',
        async: false
      };

      const result = service.validateAllProperties(properties, FlowableElementType.SERVICE_TASK);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'MISSING_IMPLEMENTATION')).toBe(true);
    });

    it('should reject service task with multiple implementations', () => {
      const properties: FlowableProperties = {
        id: 'serviceTask1',
        name: 'My Service Task',
        class: 'com.example.MyDelegate',
        expression: '${someExpression}',
        async: false
      };

      const result = service.validateAllProperties(properties, FlowableElementType.SERVICE_TASK);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'MULTIPLE_IMPLEMENTATIONS')).toBe(true);
    });

    it('should warn about user task without assignment', () => {
      const properties: FlowableProperties = {
        id: 'userTask1',
        name: 'My User Task'
      };

      const result = service.validateAllProperties(properties, FlowableElementType.USER_TASK);
      
      expect(result.warnings.some(w => w.code === 'NO_ASSIGNMENT')).toBe(true);
    });

    it('should validate user task with assignee', () => {
      const properties: FlowableProperties = {
        id: 'userTask1',
        name: 'My User Task',
        assignee: 'john'
      };

      const result = service.validateAllProperties(properties, FlowableElementType.USER_TASK);
      
      expect(result.warnings.some(w => w.code === 'NO_ASSIGNMENT')).toBe(false);
    });

    it('should reject business rule task without decision reference', () => {
      const properties: FlowableProperties = {
        id: 'businessRuleTask1',
        name: 'My Business Rule Task'
      };

      const result = service.validateAllProperties(properties, FlowableElementType.BUSINESS_RULE_TASK);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'MISSING_DECISION_REF')).toBe(true);
    });

    it('should validate business rule task with decision reference', () => {
      const properties: FlowableProperties = {
        id: 'businessRuleTask1',
        name: 'My Business Rule Task',
        decisionRef: 'myDecision'
      };

      const result = service.validateAllProperties(properties, FlowableElementType.BUSINESS_RULE_TASK);
      
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });
  });
});