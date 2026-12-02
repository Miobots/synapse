import { TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

interface FormFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'style'> {
  label: string
  value: string
  onChangeText: (value: string) => void
  placeholder?: string
  helperText?: string
  error?: string
  containerStyle?: StyleProp<ViewStyle>
  inputStyle?: StyleProp<TextStyle>
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  helperText,
  error,
  editable = true,
  containerStyle,
  inputStyle,
  ...inputProps
}: FormFieldProps) {
  const tokens = useDesignTokens()

  return (
    <View style={[{ gap: tokens.spacing.labelGap }, containerStyle]}>
      <AppText variant="label" weight={600}>
        {label}
      </AppText>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        accessibilityHint={error ?? helperText}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={tokens.colors.textSecondary}
        editable={editable}
        style={[
          {
            minHeight: tokens.dimensions.fieldMinHeight,
            paddingHorizontal: tokens.spacing.fieldHorizontal,
            borderWidth: tokens.shape.borderWidth,
            borderColor: error ? tokens.colors.danger : tokens.colors.border,
            borderRadius: tokens.shape.fieldRadius,
            backgroundColor: tokens.colors.surface,
            color: tokens.colors.text,
            fontFamily: tokens.typography.fontFamily.regular,
            fontSize: tokens.typography.sizes.input,
            opacity: editable ? 1 : 0.6,
          },
          inputStyle,
        ]}
      />
      {!!(error || helperText) && (
        <AppText variant="caption" tone={error ? 'danger' : 'secondary'}>
          {error ?? helperText}
        </AppText>
      )}
    </View>
  )
}
