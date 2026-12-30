import { View } from 'react-native';
import { PrimaryScreen } from '../components/PrimaryScreen';
import { AppText, Card } from '../components/ui';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';

function formatDays(value: number): string {
  return `${Math.round(value * 10) / 10} days`;
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        paddingVertical: 6,
      }}
    >
      <AppText variant="body" color="muted">
        {label}
      </AppText>
      <AppText variant="body">{value}</AppText>
    </View>
  );
}

export function InsightsScreen() {
  const { tokens } = useTheme();
  const { metrics } = useCycleStoreContext();
  const completedCycles = metrics.cycles
    .filter((cycle) => cycle.isComplete && cycle.cycleLength !== null)
    .slice(-6);
  const flaggedCycles = metrics.cycles.filter(
    (cycle) => cycle.isComplete && cycle.flags.length > 0,
  );
  const maximumLength = Math.max(
    35,
    ...completedCycles.map((cycle) => cycle.cycleLength ?? 0),
  );
  const variabilityColor =
    metrics.regularity.classification === 'regular'
      ? tokens.colors.success
      : metrics.regularity.classification === 'slightly_variable'
        ? tokens.colors.warning
        : tokens.colors.danger;
  const variabilityTitle =
    metrics.regularity.classification === 'regular'
      ? 'Regular'
      : metrics.regularity.classification === 'slightly_variable'
        ? 'Slightly Variable'
        : 'Irregular';

  return (
    <PrimaryScreen title="Insights">

      <Card style={{ borderColor: variabilityColor }}>
        <AppText variant="headline" style={{ color: variabilityColor }}>
          {variabilityTitle}
        </AppText>
        <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
          {metrics.regularity.reason}
        </AppText>
      </Card>

      {metrics.statistics.usesBaseline ? (
        <Card style={{ backgroundColor: tokens.colors.surfaceMuted }}>
          <AppText variant="body" color="muted">
            Baseline estimates are in use until two completed cycles exist.
          </AppText>
        </Card>
      ) : null}

      <Card>
        <AppText variant="headline">Cycle length averages</AppText>
        <View style={{ marginTop: tokens.spacing.sm }}>
          <MetricRow label="Mean" value={formatDays(metrics.statistics.cycle.mean)} />
          <MetricRow label="Median" value={formatDays(metrics.statistics.cycle.median)} />
          <MetricRow
            label="Trimmed mean"
            value={formatDays(metrics.statistics.cycle.trimmedMean)}
          />
          <MetricRow
            label="Recency-weighted"
            value={formatDays(metrics.statistics.cycle.weightedMean)}
          />
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Period length averages</AppText>
        <View style={{ marginTop: tokens.spacing.sm }}>
          <MetricRow label="Mean" value={formatDays(metrics.statistics.period.mean)} />
          <MetricRow label="Median" value={formatDays(metrics.statistics.period.median)} />
          <MetricRow
            label="Trimmed mean"
            value={formatDays(metrics.statistics.period.trimmedMean)}
          />
          <MetricRow
            label="Recency-weighted"
            value={formatDays(metrics.statistics.period.weightedMean)}
          />
        </View>
      </Card>

      <Card>
        <AppText variant="headline">Cycle length chart</AppText>
        {completedCycles.length === 0 ? (
          <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
            Complete another cycle to see your history chart.
          </AppText>
        ) : (
          <View style={{ gap: tokens.spacing.lg, marginTop: tokens.spacing.lg }}>
            {completedCycles.map((cycle, index) => {
              const length = cycle.cycleLength ?? 0;
              const hasRangeFlag = cycle.flags.some(
                (flag) => flag.type === 'short_cycle' || flag.type === 'long_cycle',
              );
              return (
                <View key={cycle.periodStart} style={{ gap: tokens.spacing.xs }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <AppText variant="caption" color="muted">
                      {`Cycle ${index + 1} - ${cycle.periodStart}`}
                    </AppText>
                    <AppText variant="caption">{`${length} days`}</AppText>
                  </View>
                  <View
                    style={{
                      height: 12,
                      flexDirection: 'row',
                      overflow: 'hidden',
                      borderRadius: tokens.radii.pill,
                      backgroundColor: tokens.colors.surfaceMuted,
                    }}
                  >
                    <View
                      style={{
                        flex: length,
                        backgroundColor: hasRangeFlag
                          ? tokens.colors.danger
                          : tokens.colors.primary,
                      }}
                    />
                    <View style={{ flex: maximumLength - length }} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <Card>
        <AppText variant="headline">Flagged history</AppText>
        {flaggedCycles.length === 0 ? (
          <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
            No completed cycles have been flagged.
          </AppText>
        ) : (
          <View style={{ gap: tokens.spacing.lg, marginTop: tokens.spacing.md }}>
            {flaggedCycles.map((cycle) => (
              <View key={cycle.periodStart} style={{ gap: tokens.spacing.xs }}>
                <AppText variant="body">{`${cycle.periodStart} - ${cycle.cycleLength} days`}</AppText>
                {cycle.flags.map((flag) => (
                  <AppText key={flag.type} variant="caption" color="danger">
                    {flag.message}
                  </AppText>
                ))}
              </View>
            ))}
          </View>
        )}
      </Card>

      <AppText variant="caption" color="muted">
        Insights are estimates for informational purposes only. They are not medical advice or
        contraception.
      </AppText>
    </PrimaryScreen>
  );
}
