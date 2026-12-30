import type { RegularityAssessment } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText, Card } from './ui';

export interface IrregularityBannerProps {
  assessment: RegularityAssessment;
}

export function IrregularityBanner({ assessment }: IrregularityBannerProps) {
  const { tokens } = useTheme();
  if (assessment.classification === 'regular') {
    return null;
  }
  const title =
    assessment.classification === 'irregular'
      ? 'Irregular pattern'
      : 'Slightly variable pattern';

  return (
    <Card
      style={{
        borderColor: tokens.colors.warning,
        backgroundColor: tokens.colors.surfaceMuted,
      }}
    >
      <AppText variant="headline" color="warning">
        {title}
      </AppText>
      <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
        {assessment.reason}
      </AppText>
    </Card>
  );
}
