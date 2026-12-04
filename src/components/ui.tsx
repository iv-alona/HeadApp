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
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

/** Text in Lexend. `variant` mirrors the text styles used in Figma. */
export function AppText({
  variant = 'body',
  style,
  ...props
}: TextProps & { variant?: 'largeTitle' | 'title' | 'subtitle' | 'body' | 'caption' | 'label' }) {
  return <Text {...props} style={[styles.text, textVariants[variant], style]} />;
}

/** Brand wordmark used on onboarding. */
export function Logo() {
  return (
    <Text style={{ fontFamily: Fonts.semibold, fontSize: 28, textAlign: 'center' }}>
      <Text style={{ color: Colors.plum }}>Head</Text>
      <Text style={{ color: Colors.text }}> & </Text>
      <Text style={{ color: Colors.primary }}>Heart</Text>
    </Text>
  );
}

/** Screen container. `edges` defaults to the top inset because tab screens have no header. */
export function Screen({
  children,
  scroll = true,
  edges = ['top', 'left', 'right'],
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'left' | 'right' | 'bottom')[];
}) {
  return (
    <SafeAreaView style={styles.screen} edges={edges}>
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
  variant?: 'primary' | 'outline' | 'danger';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'outline' && styles.buttonOutline,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && { opacity: 0.85 },
      ]}>
      <Text
        style={[
          styles.buttonText,
          variant === 'outline' && { color: Colors.primary },
          disabled && { color: Colors.disabledText },
        ]}>
        {title}
      </Text>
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
        color={checked ? Colors.primary : Colors.textSecondary}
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
        selected && { backgroundColor: color ?? Colors.primary, borderColor: color ?? Colors.primary },
      ]}>
      <Text style={[styles.chipText, selected && { color: color ? Colors.text : Colors.onPrimary }]}>{label}</Text>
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

/** Segmented control from Figma (List / Calendar, All / Headache / BP / Notes). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, selected && styles.segmentSelected]}>
            <Text style={[styles.segmentText, selected && { color: Colors.text, fontFamily: Fonts.medium }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: Spacing.sm }}>
      <AppText variant="label">{label}</AppText>
      <TextInput placeholderTextColor={Colors.textMuted} {...props} style={[styles.input, props.style]} />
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

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const textVariants = StyleSheet.create({
  largeTitle: { fontFamily: Fonts.semibold, fontSize: 28, lineHeight: 36 },
  title: { fontFamily: Fonts.semibold, fontSize: 20, lineHeight: 28 },
  subtitle: { fontFamily: Fonts.medium, fontSize: 16, lineHeight: 24 },
  body: { fontSize: 15, lineHeight: 22 },
  caption: { fontSize: 13, lineHeight: 18, color: Colors.textSecondary },
  label: { fontFamily: Fonts.medium, fontSize: 15, lineHeight: 22 },
});

const styles = StyleSheet.create({
  text: { color: Colors.text, fontFamily: Fonts.regular },
  screen: { flex: 1, backgroundColor: Colors.background },
  screenContent: { padding: Spacing.md, gap: Spacing.md, paddingBottom: 48 },
  button: {
    minHeight: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  buttonOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary },
  buttonDanger: { backgroundColor: Colors.danger },
  buttonDisabled: { backgroundColor: Colors.disabled, borderColor: Colors.disabled },
  buttonText: { color: Colors.onPrimary, fontFamily: Fonts.semibold, fontSize: 16 },
  checkboxRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start', paddingVertical: Spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipText: { color: Colors.text, fontFamily: Fonts.regular, fontSize: 14 },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    padding: 3,
  },
  segment: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: Radius.sm },
  segmentSelected: { backgroundColor: Colors.surface },
  segmentText: { color: Colors.textSecondary, fontFamily: Fonts.regular, fontSize: 15 },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
    fontFamily: Fonts.regular,
    fontSize: 15,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
});
