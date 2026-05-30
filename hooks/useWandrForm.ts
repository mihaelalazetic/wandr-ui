'use client';

import { Form, FormInstance } from 'antd';
import { useCallback } from 'react';

// Field configuration types
export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'textarea'
  | 'number'
  | 'select'
  | 'multiSelect'
  | 'date'
  | 'dateRange'
  | 'radio'
  | 'checkbox'
  | 'toggle';

export interface FieldOption {
  label: string;
  value: string | number;
}

export interface FieldConfig {
  name: string;
  label?: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  rules?: any[];
  options?: FieldOption[];
  rows?: number;
  multiple?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  helperText?: string;
  maxLength?: number;
  minLength?: number;
  pattern?: RegExp;
  initialValue?: any;
}

interface UseWandrFormConfig {
  fields: FieldConfig[];
  onSubmit: (values: any) => void | Promise<void>;
  initialValues?: Record<string, any>;
  layout?: 'vertical' | 'horizontal' | 'inline';
}

export const useWandrForm = ({
  fields,
  onSubmit,
  initialValues = {},
  layout = 'vertical',
}: UseWandrFormConfig) => {
  const [form] = Form.useForm();

  // Build validation rules from field config
  const buildRules = (field: FieldConfig): any[] => {
    const rules: any[] = [...(field.rules || [])];

    if (field.required) {
      rules.push({
        required: true,
        message: `${field.label || field.name} is required`,
      });
    }

    if (field.type === 'email') {
      rules.push({
        type: 'email',
        message: 'Please enter a valid email',
      });
    }

    if (field.minLength) {
      rules.push({
        min: field.minLength,
        message: `Minimum ${field.minLength} characters`,
      });
    }

    if (field.maxLength) {
      rules.push({
        max: field.maxLength,
        message: `Maximum ${field.maxLength} characters`,
      });
    }

    if (field.pattern) {
      rules.push({
        pattern: field.pattern,
        message: `Invalid format for ${field.label || field.name}`,
      });
    }

    return rules;
  };

  // Get field component config
  const getFieldProps = (field: FieldConfig) => {
    return {
      placeholder: field.placeholder,
      disabled: field.disabled,
      maxLength: field.maxLength,
    };
  };

  // Handle form submission
  const handleSubmit = useCallback(
    async (values: any) => {
      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      }
    },
    [onSubmit]
  );

  // Reset form to initial values
  const resetForm = useCallback(() => {
    form.resetFields();
    if (Object.keys(initialValues).length > 0) {
      form.setFieldsValue(initialValues);
    }
  }, [form, initialValues]);

  // Get form field value
  const getFieldValue = useCallback(
    (fieldName: string) => form.getFieldValue(fieldName),
    [form]
  );

  // Set form field value
  const setFieldValue = useCallback(
    (fieldName: string, value: any) => {
      form.setFieldsValue({ [fieldName]: value });
    },
    [form]
  );

  // Initialize form with default values
  if (Object.keys(initialValues).length > 0) {
    form.setFieldsValue(initialValues);
  }

  return {
    form,
    handleSubmit,
    resetForm,
    getFieldValue,
    setFieldValue,
    buildRules,
    getFieldProps,
    fields,
    layout,
  };
};
