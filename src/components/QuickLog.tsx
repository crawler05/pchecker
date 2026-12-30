import { View } from 'react-native';
import { FLOW_OPTIONS } from '../constants/logOptions';
import type { CalendarDate, FlowIntensity } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Card, Chip } from './ui';

export interface QuickLogProps {
  date: CalendarDate;
  currentFlow: FlowIntensity;
  disabled?: boolean;
  onSelect: (flow: FlowIntensity) => void;
}

export function QuickLog({
  date,
  currentFlow,
  disabled = false,
  onSelect,
}: QuickLogProps) {
  const { tokens } = useTheme();
  return (
    <Card>
      <AppText variant="headline">Quick log flow</AppText>
      <AppText variant="caption" color="muted" style={{ marginTop: tokens.spacing.xs }}>
        {date}
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: tokens.spacing.sm,
          marginTop: tokens.spacing.md,
        }}
      >
        {FLOW_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={currentFlow === option.value}
            disabled={disabled}
            onPress={() => onSelect(option.value)}
          />
        ))}
      </View>
    </Card>
  );
}
