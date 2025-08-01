declare module 'bpmn-js-properties-panel' {
  export class PropertiesPanel {
    constructor(options: {
      parent: HTMLElement;
      feelTooltipContainer?: HTMLElement;
    });
    
    attachTo(modeler: any): void;
    destroy(): void;
  }

  export const BpmnPropertiesPanelModule: any;
  export const BpmnPropertiesProviderModule: any;
  
  export interface PropertiesProvider {
    getGroups(element: any): any[];
  }
}

declare module '@bpmn-io/properties-panel' {
  export const TextFieldEntry: any;
  export const isTextFieldEntryEdited: any;
  export const TextAreaEntry: any;
  export const isTextAreaEntryEdited: any;
  export const CheckboxEntry: any;
  export const isCheckboxEntryEdited: any;
  export const SelectEntry: any;
  export const isSelectEntryEdited: any;
  export const ListEntry: any;
  export const isListEntryEdited: any;
}