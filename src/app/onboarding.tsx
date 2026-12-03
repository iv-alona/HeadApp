import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Checkbox, Logo, Screen } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useConsent } from '@/lib/consent';

/**
 * "Privacy Policy and terms of use" screen from Figma. Active consent:
 * nothing is pre-checked and Continue stays disabled until every box is checked.
 */
const ITEMS = ['age', 'terms', 'notMedical'] as const;
type Item = (typeof ITEMS)[number];

export default function Onboarding() {
  const { accept } = useConsent();
  const [checked, setChecked] = useState<Record<Item, boolean>>({ age: false, terms: false, notMedical: false });
  const allChecked = ITEMS.every((i) => checked[i]);

  const toggle = (i: Item) => setChecked((c) => ({ ...c, [i]: !c[i] }));
  const toggleAll = () =>
    setChecked(allChecked ? { age: false, terms: false, notMedical: false } : { age: true, terms: true, notMedical: true });

  const link = { color: Colors.text, fontFamily: Fonts.semibold, textDecorationLine: 'underline' } as const;

  return (
    <Screen>
      <View style={{ marginTop: Spacing.xl, marginBottom: Spacing.md }}>
        <Logo />
      </View>
      <AppText style={{ textAlign: 'center' }}>
        To ensure the safety and privacy of your health data, please review and confirm the following:
      </AppText>

      <View>
        <Checkbox checked={allChecked} onToggle={toggleAll}>
          <AppText variant="caption">Agree to all</AppText>
        </Checkbox>
        <Checkbox checked={checked.age} onToggle={() => toggle('age')}>
          <AppText>I am at least 16 years old</AppText>
        </Checkbox>
        <Checkbox checked={checked.terms} onToggle={() => toggle('terms')}>
          <AppText>
            I agree to the{' '}
            <Link href="/legal" style={link}>
              Terms of Use
            </Link>{' '}
            and{' '}
            <Link href="/legal" style={link}>
              Privacy Policy
            </Link>
          </AppText>
        </Checkbox>
        <Checkbox checked={checked.notMedical} onToggle={() => toggle('notMedical')}>
          <AppText>
            I understand that <AppText style={{ fontFamily: Fonts.semibold }}>Head & Heart App</AppText> is a tracking
            tool and does not provide medical advice or diagnosis.
          </AppText>
        </Checkbox>
      </View>

      <Button title="Continue" disabled={!allChecked} onPress={accept} />
      <AppText variant="caption" style={{ textAlign: 'center' }}>
        Your data is stored only on this device.
      </AppText>
    </Screen>
  );
}
