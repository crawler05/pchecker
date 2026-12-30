import appJson from '../../app.json';
import { BrandMark } from '../components/BrandMark';
import { PrimaryScreen } from '../components/PrimaryScreen';
import { AppText, Card } from '../components/ui';
import { useTheme } from '../theme/ThemeProvider';

export function AboutScreen() {
  const { tokens } = useTheme();
  const appConfig = appJson.expo;

  return (
    <PrimaryScreen title="About">
      <Card
        accessible
        accessibilityRole="text"
        accessibilityLabel="App identity"
      >
        <BrandMark
          size={96}
          style={{ marginBottom: tokens.spacing.sm }}
        />
        <AppText
          variant="title"
          accessibilityRole="header"
          accessibilityLabel="App name"
        >
          {appConfig.name}
        </AppText>
        <AppText variant="body" style={{ marginTop: tokens.spacing.sm }}>
          {`Version ${appConfig.version}`}
        </AppText>
        <AppText variant="body" color="muted">
          Built by ddex tech
        </AppText>
      </Card>

      <Card
        accessible
        accessibilityRole="text"
        accessibilityLabel="About Cadence and data handling"
      >
        <AppText
          variant="headline"
          accessibilityRole="header"
          accessibilityLabel="About Cadence"
        >
          About Cadence
        </AppText>
        <AppText variant="body" style={{ marginTop: tokens.spacing.sm }}>
          Cadence is a local-first period and cycle tracker. Log flow, symptoms,
          moods, notes, and manual cycle overrides, then review predictions and
          history.
        </AppText>
        <AppText variant="body" style={{ marginTop: tokens.spacing.md }}>
          Your data stays on this device. There are no accounts, no cloud sync,
          and no third-party analytics.
        </AppText>
      </Card>

      <Card
        accessible
        accessibilityRole="text"
        accessibilityLabel="Non-Medical Disclaimer"
        style={{ borderColor: tokens.colors.warning }}
      >
        <AppText
          variant="headline"
          color="warning"
          accessibilityRole="header"
          accessibilityLabel="Non-Medical Disclaimer"
        >
          Non-Medical Disclaimer
        </AppText>
        <AppText variant="body" style={{ marginTop: tokens.spacing.sm }}>
          Estimates are informational only. They are not medical advice or
          contraception.
        </AppText>
      </Card>

      <Card
        accessible
        accessibilityRole="text"
        accessibilityLabel="Privacy Summary"
      >
        <AppText
          variant="headline"
          accessibilityRole="header"
          accessibilityLabel="Privacy Summary"
        >
          Privacy Summary
        </AppText>
        <AppText variant="body" style={{ marginTop: tokens.spacing.sm }}>
          Open Settings from the navigation menu to export JSON or CSV backups
          and to permanently delete all local data.
        </AppText>
      </Card>
    </PrimaryScreen>
  );
}
