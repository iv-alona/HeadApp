import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

/** Body text in Lexend. `variant` mirrors the text styles used in Figma. */
export function AppText({
  variant = 'body',
  style,
  ...props
}: TextProps & { variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'label' }) {
  return <Text {...props} style={[styles.text, textVariants[variant], style]} />;
}

/** Brand wordmark: "Head & Heart" in green, "App" in indigo. */
export function Logo({ size = 'default' }: { size?: 'default' | 'small' }) {
  const fontSize = size === 'small' ? 14 : 28;
  return (
    <Text style={{ fontFamily: Fonts.semibold, fontSize, textAlign: 'center' }}>
      <Text style={{ color: Colors.brandGreen }}>Head & Heart</Text>
      {size === 'small' ? ' ' : '\n'}
      <Text style={{ color: Colors.accent }}>App</Text>
    </Text>
  );
}

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.screenContent, { flex: 1 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && { opacity: 0.85 },
      ]}>
      <Text style={[styles.buttonText, disabled && { color: Colors.disabledText }]}>{title}</Text>
    </Pressable>
  );
}

export function Checkbox({
  checked,
  onToggle,
  children,
}: {
  checked: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.checkboxRow}>
      <Ionicons
        name={checked ? 'checkbox' : 'square-outline'}
        size={24}
        color={checked ? Colors.accent : Colors.text}
      />
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  color,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        selected && { backgroundColor: color ?? Colors.accent, borderColor: color ?? Colors.accent },
      ]}>
      <Text style={[styles.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T[];
  onChange: (next: T[]) => void;
}) {
  return (
    <View style={styles.chipGroup}>
      {options.map((o) => {
        const selected = value.includes(o.value);
        return (
          <Chip
            key={o.value}
            label={o.label}
            selected={selected}
            onPress={() => onChange(selected ? value.filter((v) => v !== o.value) : [...value, o.value])}
          />
        );
      })}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: Spacing.sm }}>
      <AppText variant="label">{label}</AppText>
      <TextInput placeholderTextColor={Colors.textSecondary} {...props} style={[styles.input, props.style]} />
    </View>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: Spacing.sm }}>
      <AppText variant="label">{title}</AppText>
      {children}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const textVariants = StyleSheet.create({
  title: { fontFamily: Fonts.medium, fontSize: 20, lineHeight: 30 },
  subtitle: { fontFamily: Fonts.medium, fontSize: 16, lineHeight: 24 },
  body: { fontSize: 14, lineHeight: 21 },
  caption: { fontSize: 12, lineHeight: 18, color: Colors.textSecondary },
  label: { fontFamily: Fonts.medium, fontSize: 14, lineHeight: 24 },
});

const styles = StyleSheet.create({
  text: { color: Colors.text, fontFamily: Fonts.regular },
  screen: { flex: 1, backgroundColor: Colors.background },
  screenContent: { padding: Spacing.md, gap: Spacing.md, paddingBottom: 120 },
  button: {
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  buttonSecondary: { backgroundColor: Colors.surfaceRaised },
  buttonDanger: { backgroundColor: Colors.danger },
  buttonDisabled: { backgroundColor: Colors.disabled },
  buttonText: { color: '#fff', fontFamily: Fonts.regular, fontSize: 16 },
  checkboxRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start', paddingVertical: Spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipText: { color: Colors.text, fontFamily: Fonts.regular, fontSize: 13 },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  input: {
    backgroundColor: Colors.surface,
    color: Colors.text,
    fontFamily: Fonts.regular,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    height: 40,
  },
  card: {
    backgroundColor: Colors.surfaceRaised,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
});
