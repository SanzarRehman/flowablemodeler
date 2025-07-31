/**
 * Flowable-specific property interfaces based on Flowable JSON schema
 * These interfaces define the structure for Flowable BPMN and DMN extensions
 */

// Base interface for all Flowable elements
export interface FlowableElement {
  id?: string;
  name?: string;
}

// AsyncCapable interface for elements that support async execution
export interface AsyncCapable {
  async?: boolean;
  asyncBefore?: boolean;
  asyncAfter?: boolean;
  exclusive?: boolean;
  jobPriority?: string;
}

// ServiceTaskLike interface for service task properties
export interface ServiceTaskLike {
  expression?: string;
  class?: string;
  delegateExpression?: string;
  resultVariable?: string;
  skipExpression?: string;
  triggerable?: boolean;
  useLocalScopeForResultVariable?: boolean;
}

// FormSupported interface for elements with form support
export interface FormSupported {
  formKey?: string;
  formFieldValidation?: boolean;
  formHandlerClass?: string;
}

// UserTask specific properties
export interface UserTaskProperties extends AsyncCapable, FormSupported {
  assignee?: string;
  candidateUsers?: string;
  candidateGroups?: string;
  dueDate?: string;
  followUpDate?: string;
  priority?: string;
  category?: string;
  skipExpression?: string;
}

// ServiceTask specific properties
export interface ServiceTaskProperties extends AsyncCapable, ServiceTaskLike {
  type?: 'java' | 'expression' | 'delegate' | 'external' | 'shell' | 'mail' | 'http';
}

// Gateway properties
export interface GatewayProperties extends AsyncCapable {
  defaultFlow?: string;
}

// Process properties
export interface ProcessProperties {
  isExecutable?: boolean;
  candidateStarterUsers?: string;
  candidateStarterGroups?: string;
  versionTag?: string;
  historyLevel?: string;
  historyTimeToLive?: string;
}

// Input/Output parameter mapping
export interface InputOutputParameter {
  name: string;
  value?: string;
  expression?: string;
  stringValue?: string;
  script?: {
    scriptFormat: string;
    value: string;
  };
}

export interface InputOutput {
  inputParameters?: InputOutputParameter[];
  outputParameters?: InputOutputParameter[];
}

// DMN Decision properties
export interface DmnDecisionProperties {
  decisionRef?: string;
  decisionRefBinding?: 'latest' | 'deployment' | 'version';
  decisionRefVersion?: string;
  decisionRefVersionTag?: string;
  decisionRefTenantId?: string;
  mapDecisionResult?: 'singleEntry' | 'singleResult' | 'collectEntries' | 'resultList';
  resultVariable?: string;
}

// Complete Flowable properties interface
export interface FlowableProperties extends 
  FlowableElement,
  Partial<AsyncCapable>,
  Partial<ServiceTaskLike>,
  Partial<FormSupported>,
  Partial<UserTaskProperties>,
  Partial<ServiceTaskProperties>,
  Partial<GatewayProperties>,
  Partial<ProcessProperties>,
  Partial<DmnDecisionProperties> {
  
  // Additional common properties
  documentation?: string;
  inputOutput?: InputOutput;
  executionListeners?: ExecutionListener[];
  taskListeners?: TaskListener[];
}

// Execution and Task Listeners
export interface ExecutionListener {
  event: 'start' | 'end' | 'take';
  class?: string;
  expression?: string;
  delegateExpression?: string;
  script?: {
    scriptFormat: string;
    value: string;
  };
}

export interface TaskListener {
  event: 'create' | 'assignment' | 'complete' | 'delete' | 'update' | 'timeout';
  class?: string;
  expression?: string;
  delegateExpression?: string;
  script?: {
    scriptFormat: string;
    value: string;
  };
}

// Property schema definition for dynamic form generation
export interface PropertySchema {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'boolean' | 'select' | 'number';
  required?: boolean;
  options?: { value: string; label: string }[];
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
  description?: string;
  group?: string;
}

// Validation result interface
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  property: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  property: string;
  message: string;
  code: string;
}

// Element type enumeration
export enum FlowableElementType {
  PROCESS = 'bpmn:Process',
  START_EVENT = 'bpmn:StartEvent',
  END_EVENT = 'bpmn:EndEvent',
  USER_TASK = 'bpmn:UserTask',
  SERVICE_TASK = 'bpmn:ServiceTask',
  SCRIPT_TASK = 'bpmn:ScriptTask',
  BUSINESS_RULE_TASK = 'bpmn:BusinessRuleTask',
  MANUAL_TASK = 'bpmn:ManualTask',
  RECEIVE_TASK = 'bpmn:ReceiveTask',
  SEND_TASK = 'bpmn:SendTask',
  CALL_ACTIVITY = 'bpmn:CallActivity',
  SUB_PROCESS = 'bpmn:SubProcess',
  EXCLUSIVE_GATEWAY = 'bpmn:ExclusiveGateway',
  PARALLEL_GATEWAY = 'bpmn:ParallelGateway',
  INCLUSIVE_GATEWAY = 'bpmn:InclusiveGateway',
  EVENT_GATEWAY = 'bpmn:EventBasedGateway',
  SEQUENCE_FLOW = 'bpmn:SequenceFlow',
  MESSAGE_FLOW = 'bpmn:MessageFlow',
  INTERMEDIATE_CATCH_EVENT = 'bpmn:IntermediateCatchEvent',
  INTERMEDIATE_THROW_EVENT = 'bpmn:IntermediateThrowEvent',
  BOUNDARY_EVENT = 'bpmn:BoundaryEvent'
}