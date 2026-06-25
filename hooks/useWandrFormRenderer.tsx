'use client';

import React, {
  CSSProperties,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Segmented,
  Select,
  Switch,
} from 'antd';
import type { FormInstance, FormProps } from 'antd';
import styles from './useWandrFormRenderer.module.css';

const { TextArea } = Input;
type FormItemRule = NonNullable<React.ComponentProps<typeof Form.Item>['rules']>[number];

const cx = (...classes: Array<string | undefined | false>) =>
  classes.filter(Boolean).join(' ');

export type WandrFieldType =
  | 'text'
  | 'input'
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
  | 'toggle'
  | 'switch'
  | 'segmented'
  | 'custom';

export type WandrFieldOption = {
  label: ReactNode;
  value: string | number | boolean;
  disabled?: boolean;
};

export type WandrFieldTheme = {
  labelClassName?: string;
  labelStyle?: CSSProperties;
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
  controlClassName?: string;
  controlStyle?: CSSProperties;
  helpClassName?: string;
  helpStyle?: CSSProperties;
};

export type WandrFieldConfig<TValues extends object = Record<string, unknown>> = {
  name: keyof TValues & string;
  label?: ReactNode;
  type: WandrFieldType;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  helperText?: ReactNode;
  options?: WandrFieldOption[];
  rows?: number;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  prefix?: ReactNode;
  suffix?: ReactNode;
  allowClear?: boolean;
  initialValue?: unknown;
  rules?: FormItemRule[];
  colSpan?: number;
  className?: string;
  style?: CSSProperties;
  formItemProps?: Record<string, unknown>;
  componentProps?: Record<string, unknown>;
  theme?: WandrFieldTheme;
  render?: (context: {
    field: WandrFieldConfig<TValues>;
    form: FormInstance<TValues>;
    disabled: boolean;
  }) => ReactNode;
};

type SubmitButtonConfig = {
  label?: ReactNode;
  show?: boolean;
  block?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  props?: Record<string, unknown>;
};

type UseWandrFormConfig<TValues extends object = Record<string, unknown>> = {
  fields: WandrFieldConfig<TValues>[];
  onSubmit: (values: TValues) => void | Promise<void>;
  initialValues?: Partial<TValues>;
  layout?: 'vertical' | 'horizontal' | 'inline';
  disabled?: boolean;
  columns?: number;
  gap?: number | [number, number];
  formClassName?: string;
  formStyle?: CSSProperties;
  fieldTheme?: WandrFieldTheme;
  submitButton?: SubmitButtonConfig;
  formProps?: Record<string, unknown>;
  onValuesChange?: (changedValues: Partial<TValues>, values: TValues) => void;
};

type PopupClassNames = {
  popup?: {
    root?: string;
  };
} & Record<string, unknown>;

type SelectShowSearch = NonNullable<
  React.ComponentProps<typeof Select>['showSearch']
>;

const defaultSubmitButton: SubmitButtonConfig = {
  label: 'Submit',
  show: true,
  block: false,
};

const controlClassByType: Record<WandrFieldType, string | undefined> = {
  text: styles.text,
  input: styles.input,
  email: styles.email,
  password: styles.password,
  textarea: styles.textarea,
  number: styles.number,
  select: styles.select,
  multiSelect: styles.multiSelect,
  date: styles.date,
  dateRange: styles.dateRange,
  radio: styles.radio,
  checkbox: styles.checkbox,
  toggle: styles.switch,
  switch: styles.switch,
  segmented: styles.segmented,
  custom: styles.custom,
};

const getPickerClassNames = (classNames: unknown): PopupClassNames => {
  const pickerClassNames = classNames as PopupClassNames | undefined;

  return {
    ...pickerClassNames,
    popup: {
      ...pickerClassNames?.popup,
      root: cx(
        styles.pickerDropdown,
        'wandr-picker-dropdown',
        pickerClassNames?.popup?.root
      ),
    },
  };
};

const getSelectShowSearch = (showSearch: unknown): SelectShowSearch => {
  const defaultShowSearch = {
    filterOption: true,
    optionFilterProp: 'label',
  };

  if (showSearch === false) {
    return false;
  }

  if (showSearch && typeof showSearch === 'object') {
    return {
      ...defaultShowSearch,
      ...showSearch,
    };
  }

  return defaultShowSearch;
};

export const useWandrForm = <TValues extends object = Record<string, unknown>>({
  fields,
  onSubmit,
  initialValues,
  layout = 'vertical',
  disabled = false,
  columns = 1,
  gap = 16,
  formClassName,
  formStyle,
  fieldTheme,
  submitButton,
  formProps,
  onValuesChange,
}: UseWandrFormConfig<TValues>) => {
  const [form] = Form.useForm<TValues>();

  const mergedSubmitButton = useMemo(
    () => ({ ...defaultSubmitButton, ...submitButton }),
    [submitButton]
  );

  const mergedInitialValues = useMemo(() => {
    const fieldInitialValues = fields.reduce<Record<string, unknown>>((values, field) => {
      if (field.initialValue !== undefined) {
        values[field.name] = field.initialValue;
      }

      return values;
    }, {});

    return {
      ...fieldInitialValues,
      ...initialValues,
    } as Partial<TValues>;
  }, [fields, initialValues]);

  useEffect(() => {
    if (Object.keys(mergedInitialValues).length > 0) {
      form.setFieldsValue(
        mergedInitialValues as Parameters<typeof form.setFieldsValue>[0]
      );
    }
  }, [form, mergedInitialValues]);

  const buildRules = useCallback((field: WandrFieldConfig<TValues>) => {
    const rules: FormItemRule[] = [...(field.rules || [])];
    const fieldLabel = typeof field.label === 'string' ? field.label : field.name;

    if (field.required) {
      rules.push({
        required: true,
        message: `${fieldLabel} is required`,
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
        message: `Invalid format for ${fieldLabel}`,
      });
    }

    return rules;
  }, []);

  const getControlProps = useCallback(
    (field: WandrFieldConfig<TValues>, isDisabled: boolean) => {
      const componentStyle = field.componentProps?.style as CSSProperties | undefined;
      const componentClassName = field.componentProps?.className as string | undefined;
      const controlTypeClassName =
        field.type === 'dateRange' ? 'wandr-date-range' : `wandr-${field.type}`;

      return {
        ...field.componentProps,
        placeholder: field.placeholder,
        disabled: isDisabled,
        className: cx(
          styles.control,
          'wandr-control',
          controlClassByType[field.type],
          controlTypeClassName,
          field.theme?.controlClassName ?? fieldTheme?.controlClassName,
          componentClassName
        ),
        style: {
          ...fieldTheme?.controlStyle,
          ...field.theme?.controlStyle,
          ...componentStyle,
        },
      };
    },
    [fieldTheme]
  );

  const renderControl = useCallback(
    (field: WandrFieldConfig<TValues>) => {
      const isDisabled = disabled || Boolean(field.disabled);

      if (field.render) {
        return field.render({ field, form, disabled: isDisabled });
      }

      const commonProps = getControlProps(field, isDisabled);

      switch (field.type) {
        case 'text':
        case 'input':
        case 'email':
          return (
            <Input
              {...commonProps}
              type={field.type === 'email' ? 'email' : undefined}
              prefix={field.prefix}
              suffix={field.suffix}
              allowClear={field.allowClear}
              maxLength={field.maxLength}
            />
          );

        case 'password':
          return (
            <Input.Password
              {...commonProps}
              prefix={field.prefix}
              allowClear={field.allowClear}
              maxLength={field.maxLength}
            />
          );

        case 'textarea':
          return (
            <TextArea
              {...commonProps}
              rows={field.rows ?? 4}
              allowClear={field.allowClear}
              maxLength={field.maxLength}
            />
          );

        case 'number':
          return (
            <InputNumber
              {...commonProps}
              min={field.min}
              max={field.max}
              style={{ width: '100%', ...commonProps.style }}
            />
          );

        case 'select':
        case 'multiSelect':
          {
            const {
              popupClassName,
              classNames,
              showSearch,
              ...selectProps
            } = commonProps as typeof commonProps & {
              popupClassName?: string;
              classNames?: {
                popup?: {
                  root?: string;
                };
              };
              showSearch?: SelectShowSearch;
            };

            return (
              <Select
                {...selectProps}
                mode={field.type === 'multiSelect' ? 'multiple' : undefined}
                options={field.options}
                showSearch={getSelectShowSearch(showSearch)}
                allowClear={field.allowClear ?? true}
                suffixIcon={field.suffix}
                classNames={{
                  ...classNames,
                  popup: {
                    ...classNames?.popup,
                    root: cx(
                      styles.selectDropdown,
                      'wandr-select-dropdown',
                      popupClassName,
                      classNames?.popup?.root
                    ),
                  },
                }}
                style={{ width: '100%', ...selectProps.style }}
              />
            );
          }

        case 'date':
          return (
            <DatePicker
              {...commonProps}
              suffixIcon={field.suffix}
              classNames={getPickerClassNames(
                (commonProps as { classNames?: unknown }).classNames
              )}
              style={{ width: '100%', ...commonProps.style }}
            />
          );

        case 'dateRange':
          {
            const { placeholder, ...rangeProps } = commonProps;
            void placeholder;

            return (
              <DatePicker.RangePicker
                {...rangeProps}
                placeholder={field.componentProps?.placeholder as [string, string] | undefined}
                suffixIcon={field.suffix}
                classNames={getPickerClassNames(
                  (rangeProps as { classNames?: unknown }).classNames
                )}
                style={{ width: '100%', ...commonProps.style }}
              />
            );
          }

        case 'radio':
          return (
            <Radio.Group {...commonProps} options={field.options} />
          );

        case 'checkbox':
          return <Checkbox {...commonProps}>{field.placeholder}</Checkbox>;

        case 'toggle':
        case 'switch':
          return <Switch {...commonProps} />;

        case 'segmented':
          return (
            <Segmented
              {...commonProps}
              options={field.options || []}
              block={(field.componentProps?.block as boolean | undefined) ?? true}
            />
          );

        case 'custom':
        default:
          return null;
      }
    },
    [disabled, form, getControlProps]
  );

  const renderField = useCallback(
    (field: WandrFieldConfig<TValues>) => {
      if (field.hidden) return null;

      const theme = { ...fieldTheme, ...field.theme };
      const valuePropName =
        (field.formItemProps?.valuePropName as string | undefined) ??
        (field.type === 'checkbox' || field.type === 'toggle' || field.type === 'switch'
          ? 'checked'
          : undefined);

      return (
        <div
          key={field.name}
          className={cx(styles.field, 'wandr-field', theme.wrapperClassName)}
          style={{ ...theme.wrapperStyle, ...field.style }}
        >
          {field.label && (
            <label
              className={cx(styles.fieldLabel, 'wandr-field-label', theme.labelClassName)}
              style={theme.labelStyle}
            >
              {field.label}
            </label>
          )}

          <Form.Item
            name={field.name as never}
            rules={buildRules(field)}
            valuePropName={valuePropName}
            help={field.helperText}
            className={field.className}
            {...field.formItemProps}
            label={field.formItemProps?.label as ReactNode}
          >
            {renderControl(field)}
          </Form.Item>
        </div>
      );
    },
    [buildRules, fieldTheme, renderControl]
  );

  const handleSubmit = useCallback(
    async (values: TValues) => {
      await onSubmit(values);
    },
    [onSubmit]
  );

  const resetForm = useCallback(() => {
    form.resetFields();
    if (Object.keys(mergedInitialValues).length > 0) {
      form.setFieldsValue(
        mergedInitialValues as Parameters<typeof form.setFieldsValue>[0]
      );
    }
  }, [form, mergedInitialValues]);

  const setFieldValue = useCallback(
    (fieldName: keyof TValues & string, value: unknown) => {
      form.setFieldsValue(
        { [fieldName]: value } as Parameters<typeof form.setFieldsValue>[0]
      );
    },
    [form]
  );

  const getFieldValue = useCallback(
    (fieldName: keyof TValues & string) => form.getFieldValue(fieldName as never),
    [form]
  );

  const GeneratedForm = useCallback(() => {
    const visibleFields = fields.filter((field) => !field.hidden);
    const baseSpan = Math.max(1, Math.floor(24 / Math.max(1, columns)));

    return (
      <Form<TValues>
        form={form}
        layout={layout}
        disabled={disabled}
        onFinish={handleSubmit}
        initialValues={mergedInitialValues}
        className={cx(styles.generatedForm, 'wandr-generated-form', formClassName)}
        style={formStyle}
        onValuesChange={onValuesChange as FormProps<TValues>['onValuesChange']}
        requiredMark={false}
        {...formProps}
      >
        <Row gutter={Array.isArray(gap) ? gap : [gap, gap]}>
          {visibleFields.map((field) => (
            <Col key={field.name} span={field.colSpan ?? baseSpan}>
              {renderField(field)}
            </Col>
          ))}
        </Row>

        {mergedSubmitButton.show && (
          <Form.Item
            className={cx(styles.submitItem, 'wandr-submit-item')}
          >
            <Button
              type="primary"
              htmlType="submit"
              block={mergedSubmitButton.block}
              disabled={disabled || mergedSubmitButton.disabled}
              className={cx(
                styles.submitButton,
                'wandr-submit-button',
                mergedSubmitButton.className
              )}
              style={mergedSubmitButton.style}
              {...mergedSubmitButton.props}
            >
              {mergedSubmitButton.label}
            </Button>
          </Form.Item>
        )}

      </Form>
    );
  }, [
    columns,
    disabled,
    fields,
    form,
    formClassName,
    formProps,
    formStyle,
    gap,
    handleSubmit,
    layout,
    mergedInitialValues,
    mergedSubmitButton,
    onValuesChange,
    renderField,
  ]);

  return {
    form,
    GeneratedForm,
    fields,
    layout,
    disabled,
    handleSubmit,
    resetForm,
    getFieldValue,
    setFieldValue,
    buildRules,
  };
};
