import { TextInput } from 'react-native';
import type { KeyboardTypeOptions, StyleProp, TextStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export interface TextFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  maxLength?: number;
  secureTextEntry?: boolean;
  style?: StyleProp<TextStyle>;
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  maxLength,
  secureTextEntry = false,
  style,
}: TextFieldProps) {
  const { tokens } = useTheme();
  return (
    <>
      <AppText variant="body" style={{ marginBottom: tokens.spacing.xs }}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={tokens.colors.textMuted}
        keyboardType={keyboardType}
        multiline={multiline}
        maxLength={maxLength}
        secureTextEntry={secureTextEntry}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          {
            minHeight: multiline ? 120 : 48,
            paddingHorizontal: tokens.spacing.md,
            paddingVertical: tokens.spacing.md,
            borderRadius: tokens.radii.md,
            borderWidth: 1,
            borderColor: tokens.colors.border,
            backgroundColor: tokens.colors.surface,
            color: tokens.colors.text,
            fontSize: tokens.typography.body,
          },
          style,
        ]}
      />
    </>
  );
}
