import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FLOW_OPTIONS } from '../constants/logOptions';
import type { CalendarDate, FlowIntensity } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Button, Card } from './ui';

const QUICK_FLOW_OPTIONS = FLOW_OPTIONS.filter(
  (option) =>
    option.value === 'light' ||
    option.value === 'medium' ||
    option.value === 'heavy',
);

export interface QuickLogProps {
  date: CalendarDate;
  currentFlow: FlowIntensity;
  disabled?: boolean;
  onSelect: (flow: FlowIntensity) => void;
  onOpenLog: () => void;
}

export function QuickLog({
  date,
  currentFlow,
  disabled = false,
  onSelect,
  onOpenLog,
}: QuickLogProps) {
  const { tokens } = useTheme();

  return (
    <Card>
      <Button
        title="Log today"
        onPress={onOpenLog}
        textStyle={{ fontWeight: '700' }}
        style={{ minHeight: 52, borderRadius: tokens.radii.pill }}
      />
      <View
        style={{
          flexDirection: 'row',
          gap: tokens.spacing.sm,
          marginTop: tokens.spacing.md,
        }}
      >
        {QUICK_FLOW_OPTIONS.map((option) => {
          const selected = currentFlow === option.value;
          return (
            <Pressable
              key={option.value}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`${option.label} flow for ${date}`}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onSelect(option.value)}
              style={({ pressed }) => [
                {
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: tokens.spacing.md,
                  borderRadius: tokens.radii.md,
                  borderWidth: 1,
                  borderColor: selected
                    ? tokens.colors.primary
                    : tokens.colors.border,
                  backgroundColor: selected
                    ? tokens.colors.primary
                    : tokens.colors.surface,
                },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons
                name="water"
                size={20}
                color={
                  selected
                    ? tokens.colors.primaryText
                    : tokens.colors.flow[option.value]
                }
              />
              <AppText
                variant="caption"
                color={selected ? 'primaryText' : 'text'}
                style={{ marginTop: tokens.spacing.xs }}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}
