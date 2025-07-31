/**
 * Flowable BPMN Extension Descriptor
 * Defines the Flowable namespace and extension elements for bpmn-js
 */

export const FLOWABLE_NAMESPACE = 'http://flowable.org/bpmn';

export const flowableDescriptor = {
  name: 'Flowable',
  uri: FLOWABLE_NAMESPACE,
  prefix: 'flowable',
  xml: {
    tagAlias: 'lowerCase'
  },
  types: [
    {
      name: 'Properties',
      superClass: ['Element'],
      meta: {
        allowedIn: ['bpmn:ExtensionElements']
      },
      properties: [
        {
          name: 'values',
          type: 'Property',
          isMany: true
        }
      ]
    },
    {
      name: 'Property',
      superClass: ['Element'],
      properties: [
        {
          name: 'name',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'value',
          isAttr: true,
          type: 'String'
        }
      ]
    },
    {
      name: 'InputOutput',
      superClass: ['Element'],
      meta: {
        allowedIn: ['bpmn:ExtensionElements']
      },
      properties: [
        {
          name: 'inputParameters',
          type: 'InputParameter',
          isMany: true
        },
        {
          name: 'outputParameters',
          type: 'OutputParameter',
          isMany: true
        }
      ]
    },
    {
      name: 'InputParameter',
      superClass: ['Element'],
      properties: [
        {
          name: 'name',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'value',
          isBody: true,
          type: 'String'
        }
      ]
    },
    {
      name: 'OutputParameter',
      superClass: ['Element'],
      properties: [
        {
          name: 'name',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'value',
          isBody: true,
          type: 'String'
        }
      ]
    },
    {
      name: 'ExecutionListener',
      superClass: ['Element'],
      meta: {
        allowedIn: ['bpmn:ExtensionElements']
      },
      properties: [
        {
          name: 'event',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'class',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'expression',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'delegateExpression',
          isAttr: true,
          type: 'String'
        }
      ]
    },
    {
      name: 'TaskListener',
      superClass: ['Element'],
      meta: {
        allowedIn: ['bpmn:ExtensionElements']
      },
      properties: [
        {
          name: 'event',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'class',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'expression',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'delegateExpression',
          isAttr: true,
          type: 'String'
        }
      ]
    },
    {
      name: 'FormProperty',
      superClass: ['Element'],
      properties: [
        {
          name: 'id',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'name',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'type',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'required',
          isAttr: true,
          type: 'Boolean'
        },
        {
          name: 'readable',
          isAttr: true,
          type: 'Boolean'
        },
        {
          name: 'writable',
          isAttr: true,
          type: 'Boolean'
        },
        {
          name: 'variable',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'expression',
          isAttr: true,
          type: 'String'
        },
        {
          name: 'defaultExpression',
          isAttr: true,
          type: 'String'
        }
      ]
    },
    {
      name: 'FormData',
      superClass: ['Element'],
      meta: {
        allowedIn: ['bpmn:ExtensionElements']
      },
      properties: [
        {
          name: 'formProperties',
          type: 'FormProperty',
          isMany: true
        }
      ]
    }
  ],
  associations: [],
  emumerations: []
};

export default flowableDescriptor;