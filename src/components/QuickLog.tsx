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
  const rows = [
    FLOW_OPTIONS.slice(0, 2),
    FLOW_OPTIONS.slice(2, 4),
    FLOW_OPTIONS.slice(4, 6),
  ];

  return (
    <Card>
      <AppText variant="headline">Quick log flow</AppText>
      <AppText variant="caption" color="muted" style={{ marginTop: tokens.spacing.xs }}>
        {date}
      </AppText>
      <View style={{ gap: tokens.spacing.sm, marginTop: tokens.spacing.md }}>
        {rows.map((row, rowIndex) => (
          <View
            key={rowIndex}
            style={{ flexDirection: 'row', gap: tokens.spacing.sm }}
          >
            {row.map((option) => (
              <View key={option.value} style={{ flex: 1 }}>
                <Chip
                  label={option.label}
                  selected={currentFlow === option.value}
                  disabled={disabled}
                  onPress={() => onSelect(option.value)}
                  style={{ width: '100%' }}
                />
              </View>
            ))}
          </View>
        ))}
      </View>
    </Card>
  );
}
