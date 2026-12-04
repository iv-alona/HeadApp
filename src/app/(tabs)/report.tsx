import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { addDays, formatShortDate, startOfDay } from '@/lib/dates';
import { buildReportHtml, summarize, type ReportInclude } from '@/lib/report';
import { useRecords } from '@/lib/useRecords';

const PERIODS = [
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 3 months' },
] as const;

/** Report (Figma RP1): a PDF summary for the doctor visit, created on the phone and shared via the system sheet. */
export default function Report() {
  const [days, setDays] = useState<number>(30);
  const [include, setInclude] = useState<ReportInclude>({ headaches: true, bloodPressure: true, medications: true });
  const [busy, setBusy] = useState(false);

  const to = useMemo(() => addDays(startOfDay(new Date()), 1), []);
  const from = useMemo(() => addDays(to, -days), [to, days]);
  const { episodes, readings, medications } = useRecords(from, to);
  const s = summarize({ episodes, readings, medications });

  const hasData = (include.headaches && episodes.length > 0) || (include.bloodPressure && readings.length > 0);
  const toggle = (k: keyof ReportInclude) => setInclude((v) => ({ ...v, [k]: !v[k] }));

  const createPdf = async () => {
    setBusy(true);
    try {
      const html = buildReportHtml({ from, to, episodes, readings, medications, include });
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share report', UTI: 'com.adobe.pdf' });
      } else {
        Alert.alert('PDF created', uri);
      }
    } catch (e) {
      Alert.alert('Could not create the PDF', String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <AppText variant="largeTitle">Report</AppText>

      <Card>
        <AppText variant="caption">Period</AppText>
        {PERIODS.map((p) => (
          <Pressable
            key={p.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: days === p.value }}
            onPress={() => setDays(p.value)}
            style={styles.optionRow}>
            <AppText style={{ flex: 1 }}>{p.label}</AppText>
            <Ionicons
              name={days === p.value ? 'radio-button-on' : 'radio-button-off'}
              size={24}
              color={Colors.primary}
            />
          </Pressable>
        ))}
      </Card>

      <Card>
        <AppText variant="caption">Include</AppText>
        <IncludeRow
          title={`Headaches · ${s.headacheDays} days`}
          subtitle={`${s.episodes} episodes`}
          checked={include.headaches}
          onToggle={() => toggle('headaches')}
        />
        <IncludeRow
          title={`Blood pressure · ${s.readings} readings`}
          checked={include.bloodPressure}
          onToggle={() => toggle('bloodPressure')}
        />
        <IncludeRow
          title="Medications taken"
          subtitle="Name and dose taken for each headache"
          checked={include.medications}
          onToggle={() => toggle('medications')}
        />
      </Card>

      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        <Ionicons name="information-circle-outline" size={18} color={Colors.textSecondary} />
        <AppText variant="caption" style={{ flex: 1 }}>
          {hasData
            ? `${formatShortDate(from)} – ${formatShortDate(addDays(to, -1))}. The PDF is created on this phone; you choose where to send it.`
            : 'No records in this period yet. Log headaches or blood pressure readings from Home to create a report.'}
        </AppText>
      </View>

      <Button title={busy ? 'Creating…' : 'Create PDF'} disabled={!hasData || busy} onPress={createPdf} />
    </Screen>
  );
}

function IncludeRow({
  title,
  subtitle,
  checked,
  onToggle,
}: {
  title: string;
  subtitle?: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.optionRow}>
      <View style={{ flex: 1 }}>
        <AppText>{title}</AppText>
        {subtitle && <AppText variant="caption">{subtitle}</AppText>}
      </View>
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={Colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
});
