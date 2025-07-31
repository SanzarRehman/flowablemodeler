import { FlowablePropertiesProvider } from './flowable-properties-provider';
import { FlowableElementType } from '../../properties/models/flowable-properties.interface';

describe('FlowablePropertiesProvider', () => {
    let provider: FlowablePropertiesProvider;
    let mockEventBus: any;
    let mockBpmnFactory: any;
    let mockElementRegistry: any;
    let mockModeling: any;

    beforeEach(() => {
        mockEventBus = {
            on: jasmine.createSpy('on')
        };

        mockBpmnFactory = {
            create: jasmine.createSpy('create')
        };

        mockElementRegistry = {};

        mockModeling = {
            updateProperties: jasmine.createSpy('updateProperties')
        };

        provider = new FlowablePropertiesProvider(
            mockEventBus,
            mockBpmnFactory,
            mockElementRegistry,
            mockModeling
        );
    });

    describe('getFlowableProperties', () => {
        it('should extract basic properties from element', () => {
            const mockElement = {
                businessObject: {
                    id: 'Task_1',
                    name: 'Test Task',
                    $type: FlowableElementType.USER_TASK
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.id).toBe('Task_1');
            expect(properties.name).toBe('Test Task');
        });

        it('should extract AsyncCapable properties for user task', () => {
            const mockElement = {
                businessObject: {
                    id: 'Task_1',
                    name: 'Test Task',
                    $type: FlowableElementType.USER_TASK,
                    extensionElements: {
                        values: [{
                            $type: 'flowable:Properties',
                            values: [
                                { name: 'async', value: 'true' },
                                { name: 'asyncBefore', value: 'false' },
                                { name: 'exclusive', value: 'true' }
                            ]
                        }]
                    }
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.async).toBe(true);
            expect(properties.asyncBefore).toBe(false);
            expect(properties.exclusive).toBe(true);
        });

        it('should extract ServiceTaskLike properties for service task', () => {
            const mockElement = {
                businessObject: {
                    id: 'ServiceTask_1',
                    name: 'Test Service Task',
                    $type: FlowableElementType.SERVICE_TASK,
                    extensionElements: {
                        values: [{
                            $type: 'flowable:Properties',
                            values: [
                                { name: 'class', value: 'com.example.MyDelegate' },
                                { name: 'expression', value: '${myBean.execute()}' },
                                { name: 'resultVariable', value: 'result' }
                            ]
                        }]
                    }
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.class).toBe('com.example.MyDelegate');
            expect(properties.expression).toBe('${myBean.execute()}');
            expect(properties.resultVariable).toBe('result');
        });

        it('should extract FormSupported properties for user task', () => {
            const mockElement = {
                businessObject: {
                    id: 'UserTask_1',
                    name: 'Test User Task',
                    $type: FlowableElementType.USER_TASK,
                    extensionElements: {
                        values: [{
                            $type: 'flowable:Properties',
                            values: [
                                { name: 'formKey', value: 'myForm.html' },
                                { name: 'formFieldValidation', value: 'true' }
                            ]
                        }]
                    }
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.formKey).toBe('myForm.html');
            expect(properties.formFieldValidation).toBe(true);
        });

        it('should extract UserTask specific properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'UserTask_1',
                    name: 'Test User Task',
                    $type: FlowableElementType.USER_TASK,
                    extensionElements: {
                        values: [{
                            $type: 'flowable:Properties',
                            values: [
                                { name: 'assignee', value: 'john' },
                                { name: 'candidateUsers', value: 'john,mary' },
                                { name: 'candidateGroups', value: 'managers,developers' },
                                { name: 'dueDate', value: '${now().plusDays(3)}' },
                                { name: 'priority', value: '50' }
                            ]
                        }]
                    }
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.assignee).toBe('john');
            expect(properties.candidateUsers).toBe('john,mary');
            expect(properties.candidateGroups).toBe('managers,developers');
            expect(properties.dueDate).toBe('${now().plusDays(3)}');
            expect(properties.priority).toBe('50');
        });

        it('should extract Process properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'Process_1',
                    name: 'Test Process',
                    $type: FlowableElementType.PROCESS,
                    isExecutable: true,
                    extensionElements: {
                        values: [{
                            $type: 'flowable:Properties',
                            values: [
                                { name: 'candidateStarterUsers', value: 'admin,manager' },
                                { name: 'versionTag', value: 'v1.0' },
                                { name: 'historyLevel', value: 'audit' }
                            ]
                        }]
                    }
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.isExecutable).toBe(true);
            expect(properties.candidateStarterUsers).toBe('admin,manager');
            expect(properties.versionTag).toBe('v1.0');
            expect(properties.historyLevel).toBe('audit');
        });

        it('should extract BusinessRuleTask properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'BusinessRuleTask_1',
                    name: 'Test Business Rule Task',
                    $type: FlowableElementType.BUSINESS_RULE_TASK,
                    extensionElements: {
                        values: [{
                            $type: 'flowable:Properties',
                            values: [
                                { name: 'decisionRef', value: 'myDecision' },
                                { name: 'decisionRefBinding', value: 'latest' },
                                { name: 'mapDecisionResult', value: 'singleEntry' },
                                { name: 'resultVariable', value: 'decisionResult' }
                            ]
                        }]
                    }
                }
            };

            const properties = provider.getFlowableProperties(mockElement);

            expect(properties.decisionRef).toBe('myDecision');
            expect(properties.decisionRefBinding).toBe('latest');
            expect(properties.mapDecisionResult).toBe('singleEntry');
            expect(properties.resultVariable).toBe('decisionResult');
        });
    });

    describe('updateFlowableProperties', () => {
        beforeEach(() => {
            mockBpmnFactory.create.and.returnValue({
                $type: 'flowable:Property',
                name: '',
                value: ''
            });
        });

        it('should update basic properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'Task_1',
                    name: 'Old Name',
                    $type: FlowableElementType.USER_TASK
                }
            };

            const properties = {
                id: 'Task_2',
                name: 'New Name'
            };

            provider.updateFlowableProperties(mockElement, properties);

            expect(mockModeling.updateProperties).toHaveBeenCalledWith(mockElement, {
                id: 'Task_2',
                name: 'New Name'
            });
        });

        it('should update AsyncCapable properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'Task_1',
                    name: 'Test Task',
                    $type: FlowableElementType.USER_TASK,
                    extensionElements: {
                        values: []
                    }
                }
            };

            const properties = {
                id: 'Task_1',
                name: 'Test Task',
                async: true,
                asyncBefore: false,
                exclusive: true,
                jobPriority: '100'
            };

            provider.updateFlowableProperties(mockElement, properties);

            // Verify that extension elements were created
            expect(mockBpmnFactory.create).toHaveBeenCalledWith('flowable:Properties');
            expect(mockBpmnFactory.create).toHaveBeenCalledWith('flowable:Property', {
                name: 'async',
                value: 'true'
            });
        });

        it('should update ServiceTaskLike properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'ServiceTask_1',
                    name: 'Test Service Task',
                    $type: FlowableElementType.SERVICE_TASK,
                    extensionElements: {
                        values: []
                    }
                }
            };

            const properties = {
                id: 'ServiceTask_1',
                name: 'Test Service Task',
                class: 'com.example.MyDelegate',
                expression: '${myBean.execute()}',
                resultVariable: 'result'
            };

            provider.updateFlowableProperties(mockElement, properties);

            expect(mockBpmnFactory.create).toHaveBeenCalledWith('flowable:Property', {
                name: 'class',
                value: 'com.example.MyDelegate'
            });
            expect(mockBpmnFactory.create).toHaveBeenCalledWith('flowable:Property', {
                name: 'expression',
                value: '${myBean.execute()}'
            });
        });

        it('should update FormSupported properties', () => {
            const mockElement = {
                businessObject: {
                    id: 'UserTask_1',
                    name: 'Test User Task',
                    $type: FlowableElementType.USER_TASK,
                    extensionElements: {
                        values: []
                    }
                }
            };

            const properties = {
                id: 'UserTask_1',
                name: 'Test User Task',
                formKey: 'myForm.html',
                formFieldValidation: true
            };

            provider.updateFlowableProperties(mockElement, properties);

            expect(mockBpmnFactory.create).toHaveBeenCalledWith('flowable:Property', {
                name: 'formKey',
                value: 'myForm.html'
            });
            expect(mockBpmnFactory.create).toHaveBeenCalledWith('flowable:Property', {
                name: 'formFieldValidation',
                value: 'true'
            });
        });

        it('should remove properties when value is empty', () => {
            const mockProperties = {
                values: [
                    { name: 'async', value: 'true' },
                    { name: 'assignee', value: 'john' }
                ]
            };

            const mockElement = {
                businessObject: {
                    id: 'Task_1',
                    name: 'Test Task',
                    $type: FlowableElementType.USER_TASK,
                    extensionElements: {
                        values: [mockProperties]
                    }
                }
            };

            const properties = {
                id: 'Task_1',
                name: 'Test Task',
                async: undefined, // This should remove the property
                assignee: '' // This should also remove the property
            };

            provider.updateFlowableProperties(mockElement, properties);

            // Properties should be removed from the array
            expect(mockProperties.values.length).toBe(0);
        });
    });

    describe('element type checking', () => {
        it('should correctly identify AsyncCapable elements', () => {
            const userTaskElement = {
                businessObject: { $type: FlowableElementType.USER_TASK }
            };
            const serviceTaskElement = {
                businessObject: { $type: FlowableElementType.SERVICE_TASK }
            };
            const gatewayElement = {
                businessObject: { $type: FlowableElementType.EXCLUSIVE_GATEWAY }
            };

            // These should all be AsyncCapable
            expect(provider['isAsyncCapable'](userTaskElement)).toBe(true);
            expect(provider['isAsyncCapable'](serviceTaskElement)).toBe(true);
            expect(provider['isAsyncCapable'](gatewayElement)).toBe(true);
        });

        it('should correctly identify ServiceTaskLike elements', () => {
            const serviceTaskElement = {
                businessObject: { $type: FlowableElementType.SERVICE_TASK }
            };
            const businessRuleTaskElement = {
                businessObject: { $type: FlowableElementType.BUSINESS_RULE_TASK }
            };
            const userTaskElement = {
                businessObject: { $type: FlowableElementType.USER_TASK }
            };

            expect(provider['isServiceTaskLike'](serviceTaskElement)).toBe(true);
            expect(provider['isServiceTaskLike'](businessRuleTaskElement)).toBe(true);
            expect(provider['isServiceTaskLike'](userTaskElement)).toBe(false);
        });

        it('should correctly identify FormSupported elements', () => {
            const userTaskElement = {
                businessObject: { $type: FlowableElementType.USER_TASK }
            };
            const startEventElement = {
                businessObject: { $type: FlowableElementType.START_EVENT }
            };
            const serviceTaskElement = {
                businessObject: { $type: FlowableElementType.SERVICE_TASK }
            };

            expect(provider['isFormSupported'](userTaskElement)).toBe(true);
            expect(provider['isFormSupported'](startEventElement)).toBe(true);
            expect(provider['isFormSupported'](serviceTaskElement)).toBe(false);
        });
    });
});