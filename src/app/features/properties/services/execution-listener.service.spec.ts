import { TestBed } from '@angular/core/testing';
import { ExecutionListenerService } from './execution-listener.service';
import { ExecutionListener, FlowableField } from '../models/flowable-properties.interface';

interface MockElement {
  businessObject?: {
    extensionElements?: {
      $type?: string;
      values?: any[];
    };
  };
}

describe('ExecutionListenerService', () => {
  let service: ExecutionListenerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExecutionListenerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getExecutionListeners', () => {
    it('should return empty array for null element', () => {
      const result = service.getExecutionListeners(null);
      expect(result).toEqual([]);
    });

    it('should return empty array for element without businessObject', () => {
      const element = {};
      const result = service.getExecutionListeners(element);
      expect(result).toEqual([]);
    });

    it('should return empty array for element without extensionElements', () => {
      const element: MockElement = {
        businessObject: {}
      };
      const result = service.getExecutionListeners(element);
      expect(result).toEqual([]);
    });

    it('should return execution listeners from element', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [
              {
                $type: 'flowable:ExecutionListener',
                event: 'start',
                class: 'com.example.MyListener'
              },
              {
                $type: 'flowable:ExecutionListener',
                event: 'end',
                expression: '${myExpression}'
              }
            ]
          }
        }
      };

      const result = service.getExecutionListeners(element);
      expect(result.length).toBe(2);
      expect(result[0].event).toBe('start');
      expect(result[0].class).toBe('com.example.MyListener');
      expect(result[1].event).toBe('end');
      expect(result[1].expression).toBe('${myExpression}');
    });
  });

  describe('addExecutionListener', () => {
    it('should throw error for invalid element', () => {
      const listener: ExecutionListener = { event: 'start', class: 'com.example.Test' };
      expect(() => service.addExecutionListener(null, listener)).toThrowError(/Invalid element provided/);
    });

    it('should throw error for invalid listener', () => {
      const element: MockElement = { businessObject: {} };
      const listener: ExecutionListener = { event: 'start' }; // Missing implementation
      expect(() => service.addExecutionListener(element, listener)).toThrowError(/Invalid execution listener/);
    });

    it('should add execution listener to element', () => {
      const element: MockElement = { businessObject: {} };
      const listener: ExecutionListener = { event: 'start', class: 'com.example.Test' };

      service.addExecutionListener(element, listener);

      expect(element.businessObject!.extensionElements).toBeDefined();
      expect(element.businessObject!.extensionElements!.values!.length).toBe(1);
      expect(element.businessObject!.extensionElements!.values![0].$type).toBe('flowable:ExecutionListener');
      expect(element.businessObject!.extensionElements!.values![0].event).toBe('start');
      expect(element.businessObject!.extensionElements!.values![0].class).toBe('com.example.Test');
    });

    it('should add execution listener to existing extensionElements', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            $type: 'bpmn:ExtensionElements',
            values: []
          }
        }
      };
      const listener: ExecutionListener = { event: 'end', expression: '${test}' };

      service.addExecutionListener(element, listener);

      expect(element.businessObject!.extensionElements!.values!.length).toBe(1);
      expect(element.businessObject!.extensionElements!.values![0].event).toBe('end');
      expect(element.businessObject!.extensionElements!.values![0].expression).toBe('${test}');
    });
  });

  describe('updateExecutionListener', () => {
    it('should throw error for invalid element', () => {
      const listener: ExecutionListener = { event: 'start', class: 'com.example.Test' };
      expect(() => service.updateExecutionListener(null, 0, listener)).toThrowError(/Invalid element provided/);
    });

    it('should throw error for invalid listener', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [{ $type: 'flowable:ExecutionListener', event: 'start', class: 'com.example.Old' }]
          }
        }
      };
      const listener: ExecutionListener = { event: 'start' }; // Missing implementation
      expect(() => service.updateExecutionListener(element, 0, listener)).toThrowError(/Invalid execution listener/);
    });

    it('should throw error for invalid index', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [{ $type: 'flowable:ExecutionListener', event: 'start', class: 'com.example.Old' }]
          }
        }
      };
      const listener: ExecutionListener = { event: 'start', class: 'com.example.New' };
      expect(() => service.updateExecutionListener(element, 1, listener)).toThrowError(/Invalid listener index/);
    });

    it('should update execution listener', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [{ $type: 'flowable:ExecutionListener', event: 'start', class: 'com.example.Old' }]
          }
        }
      };
      const listener: ExecutionListener = { event: 'end', class: 'com.example.New' };

      service.updateExecutionListener(element, 0, listener);

      expect(element.businessObject!.extensionElements!.values![0].event).toBe('end');
      expect(element.businessObject!.extensionElements!.values![0].class).toBe('com.example.New');
    });
  });

  describe('removeExecutionListener', () => {
    it('should throw error for invalid element', () => {
      expect(() => service.removeExecutionListener(null, 0)).toThrowError(/Invalid element provided/);
    });

    it('should throw error for invalid index', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [{ $type: 'flowable:ExecutionListener', event: 'start', class: 'com.example.Test' }]
          }
        }
      };
      expect(() => service.removeExecutionListener(element, 1)).toThrow('Invalid listener index');
    });

    it('should remove execution listener', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [
              { $type: 'flowable:ExecutionListener', event: 'start', class: 'com.example.Test1' },
              { $type: 'flowable:ExecutionListener', event: 'end', class: 'com.example.Test2' }
            ]
          }
        }
      };

      service.removeExecutionListener(element, 0);

      expect(element.businessObject!.extensionElements!.values!.length).toBe(1);
      expect(element.businessObject!.extensionElements!.values![0].class).toBe('com.example.Test2');
    });

    it('should clean up empty extensionElements', () => {
      const element: MockElement = {
        businessObject: {
          extensionElements: {
            values: [{ $type: 'flowable:ExecutionListener', event: 'start', class: 'com.example.Test' }]
          }
        }
      };

      service.removeExecutionListener(element, 0);

      expect(element.businessObject!.extensionElements).toBeUndefined();
    });
  });

  describe('validateExecutionListener', () => {
    it('should validate required event', () => {
      const listener: ExecutionListener = { event: undefined as any };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(2); // Missing event and implementation
      expect(result.errors[0].property).toBe('event');
      expect(result.errors[0].code).toBe('REQUIRED_FIELD');
    });

    it('should validate event type', () => {
      const listener: ExecutionListener = { event: 'invalid' as any, class: 'com.example.Test' };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('event');
      expect(result.errors[0].code).toBe('INVALID_VALUE');
    });

    it('should validate required implementation', () => {
      const listener: ExecutionListener = { event: 'start' };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('implementation');
      expect(result.errors[0].code).toBe('REQUIRED_IMPLEMENTATION');
    });

    it('should validate multiple implementations', () => {
      const listener: ExecutionListener = { 
        event: 'start', 
        class: 'com.example.Test',
        expression: '${test}'
      };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('implementation');
      expect(result.errors[0].code).toBe('MULTIPLE_IMPLEMENTATIONS');
    });

    it('should validate class name format', () => {
      const listener: ExecutionListener = { event: 'start', class: 'invalid-class-name' };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('class');
      expect(result.errors[0].code).toBe('INVALID_CLASS_NAME');
    });

    it('should validate expression format', () => {
      const listener: ExecutionListener = { event: 'start', expression: 'invalid expression' };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('expression');
      expect(result.errors[0].code).toBe('INVALID_EXPRESSION');
    });

    it('should validate delegate expression format', () => {
      const listener: ExecutionListener = { event: 'start', delegateExpression: 'invalid expression' };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('delegateExpression');
      expect(result.errors[0].code).toBe('INVALID_EXPRESSION');
    });

    it('should validate script format', () => {
      const listener: ExecutionListener = { 
        event: 'start', 
        script: { scriptFormat: '', value: 'console.log("test");' }
      };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].property).toBe('script.scriptFormat');
      expect(result.errors[0].code).toBe('REQUIRED_FIELD');
    });

    it('should validate fields', () => {
      const listener: ExecutionListener = { 
        event: 'start', 
        class: 'com.example.Test',
        fields: [
          { name: '', stringValue: 'test' }, // Missing name
          { name: 'field2' }, // Missing value
          { name: 'field3', stringValue: 'test', expression: '${test}' } // Multiple values
        ]
      };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(3);
      expect(result.errors[0].property).toBe('fields[0].name');
      expect(result.errors[1].property).toBe('fields[1].value');
      expect(result.errors[2].property).toBe('fields[2].value');
    });

    it('should validate valid listener', () => {
      const listener: ExecutionListener = { 
        event: 'start', 
        class: 'com.example.MyListener',
        fields: [
          { name: 'field1', stringValue: 'test' },
          { name: 'field2', expression: '${test}' }
        ]
      };
      const result = service.validateExecutionListener(listener);

      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });
  });

  describe('createEmptyExecutionListener', () => {
    it('should create empty execution listener with default values', () => {
      const listener = service.createEmptyExecutionListener();
      expect(listener.event).toBe('start');
      expect(listener.class).toBeUndefined();
      expect(listener.expression).toBeUndefined();
      expect(listener.delegateExpression).toBeUndefined();
    });
  });

  describe('createEmptyListenerField', () => {
    it('should create empty listener field', () => {
      const field = service.createEmptyListenerField();
      expect(field.name).toBe('');
      expect(field.stringValue).toBeUndefined();
      expect(field.expression).toBeUndefined();
    });
  });

  describe('getAvailableEventTypes', () => {
    it('should return available event types', () => {
      const eventTypes = service.getAvailableEventTypes();
      expect(eventTypes.length).toBe(3);
      expect(eventTypes[0]).toEqual({ value: 'start', label: 'Start' });
      expect(eventTypes[1]).toEqual({ value: 'end', label: 'End' });
      expect(eventTypes[2]).toEqual({ value: 'take', label: 'Take' });
    });
  });

  describe('getAvailableImplementationTypes', () => {
    it('should return available implementation types', () => {
      const implementationTypes = service.getAvailableImplementationTypes();
      expect(implementationTypes.length).toBe(4);
      expect(implementationTypes[0]).toEqual({ value: 'class', label: 'Java Class' });
      expect(implementationTypes[1]).toEqual({ value: 'expression', label: 'Expression' });
      expect(implementationTypes[2]).toEqual({ value: 'delegateExpression', label: 'Delegate Expression' });
      expect(implementationTypes[3]).toEqual({ value: 'script', label: 'Script' });
    });
  });

  describe('getAvailableScriptFormats', () => {
    it('should return available script formats', () => {
      const scriptFormats = service.getAvailableScriptFormats();
      expect(scriptFormats.length).toBe(3);
      expect(scriptFormats[0]).toEqual({ value: 'javascript', label: 'JavaScript' });
      expect(scriptFormats[1]).toEqual({ value: 'groovy', label: 'Groovy' });
      expect(scriptFormats[2]).toEqual({ value: 'juel', label: 'JUEL' });
    });
  });

  describe('serializeExecutionListenersToXml', () => {
    it('should return empty string for empty array', () => {
      const result = service.serializeExecutionListenersToXml([]);
      expect(result).toBe('');
    });

    it('should serialize execution listeners to XML', () => {
      const listeners: ExecutionListener[] = [
        { event: 'start', class: 'com.example.Test' },
        { event: 'end', expression: '${test}' }
      ];
      const result = service.serializeExecutionListenersToXml(listeners);
      
      expect(result).toContain('<flowable:executionListener event="start" class="com.example.Test" />');
      expect(result).toContain('<flowable:executionListener event="end" expression="${test}" />');
    });

    it('should serialize execution listener with script and fields', () => {
      const listeners: ExecutionListener[] = [
        {
          event: 'start',
          script: { scriptFormat: 'javascript', value: 'console.log("test");' },
          fields: [
            { name: 'field1', stringValue: 'value1' },
            { name: 'field2', expression: '${expr}' }
          ]
        }
      ];
      const result = service.serializeExecutionListenersToXml(listeners);
      
      expect(result).toContain('<flowable:executionListener event="start">');
      expect(result).toContain('<flowable:script scriptFormat="javascript">');
      expect(result).toContain('<![CDATA[console.log("test");]]>');
      expect(result).toContain('<flowable:field name="field1" stringValue="value1" />');
      expect(result).toContain('<flowable:field name="field2" expression="${expr}" />');
    });
  });

  describe('deserializeExecutionListenersFromXml', () => {
    it('should return empty array for empty XML', () => {
      const result = service.deserializeExecutionListenersFromXml('');
      expect(result).toEqual([]);
    });

    it('should deserialize execution listeners from XML', () => {
      const xml = `
        <flowable:executionListener event="start" class="com.example.Test" />
        <flowable:executionListener event="end" expression="\${test}" />
      `;
      const result = service.deserializeExecutionListenersFromXml(xml);
      
      expect(result.length).toBe(2);
      expect(result[0].event).toBe('start');
      expect(result[0].class).toBe('com.example.Test');
      expect(result[1].event).toBe('end');
      expect(result[1].expression).toBe('${test}');
    });

    it('should deserialize execution listener with script and fields', () => {
      const xml = `
        <flowable:executionListener event="start">
          <flowable:script scriptFormat="javascript"><![CDATA[console.log("test");]]></flowable:script>
          <flowable:field name="field1" stringValue="value1" />
          <flowable:field name="field2" expression="\${expr}" />
        </flowable:executionListener>
      `;
      const result = service.deserializeExecutionListenersFromXml(xml);
      
      expect(result.length).toBe(1);
      expect(result[0].event).toBe('start');
      expect(result[0].script?.scriptFormat).toBe('javascript');
      expect(result[0].script?.value).toBe('console.log("test");');
      expect(result[0].fields?.length).toBe(2);
      expect(result[0].fields![0].name).toBe('field1');
      expect(result[0].fields![0].stringValue).toBe('value1');
      expect(result[0].fields![1].name).toBe('field2');
      expect(result[0].fields![1].expression).toBe('${expr}');
    });
  });
});