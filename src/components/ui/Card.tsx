import { View } from 'react-native';
import type { ViewProps } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

export interface CardProps extends ViewProps {
  padded?: boolean;
}

export function Card({ padded = true, style, ...props }: CardProps) {
  const { tokens } = useTheme();
  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: tokens.colors.surface,
          borderColor: tokens.colors.border,
          borderWidth: 1,
          borderRadius: tokens.radii.lg,
          padding: padded ? tokens.spacing.lg : 0,
          shadowColor: tokens.colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 2,
        },
        style,
      ]}
    />
  );
}
