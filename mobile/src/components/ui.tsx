import React from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View,
  type KeyboardTypeOptions, type StyleProp, type ViewStyle,
} from 'react-native';
import { colors } from '../theme';
import type { ConsultationStatus, Species } from '../types';

export function Button({ title, onPress, variant = 'primary', disabled = false, small = false }: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  small?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button, small && styles.smallButton,
        variant === 'primary' && styles.primaryButton,
        variant === 'secondary' && styles.secondaryButton,
        variant === 'danger' && styles.dangerButton,
        variant === 'ghost' && styles.ghostButton,
        (disabled || pressed) && { opacity: 0.65 },
      ]}
    >
      <Text style={[styles.buttonText, (variant === 'secondary' || variant === 'ghost') && styles.secondaryText]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder = '', multiline = false, keyboardType = 'default', secureTextEntry = false, autoCapitalize = 'sentences' }: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8CA19A"
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
        autoCorrect={!secureTextEntry}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ScreenHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <View style={styles.headingRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.heading}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

export function EmptyState({ emoji, title, subtitle }: { emoji: string; title: string; subtitle: string }) {
  return (
    <Card style={styles.emptyCard}>
      <Text style={styles.emptyEmoji}>{emoji}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </Card>
  );
}

export function Chip({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipSelectedText]}>{title}</Text>
    </Pressable>
  );
}

export function BusyIndicator({ busy }: { busy: boolean }) {
  return busy ? <ActivityIndicator color={colors.primary} style={{ marginVertical: 10 }} /> : null;
}

export function StatusPill({ status }: { status: ConsultationStatus }) {
  const label = status === 'scheduled' ? 'Agendada' : status === 'completed' ? 'Concluída' : 'Cancelada';
  return (
    <View style={[styles.status, status === 'scheduled' ? styles.scheduled : status === 'completed' ? styles.completed : styles.cancelled]}>
      <Text style={styles.statusText}>{label}</Text>
    </View>
  );
}

export function animalEmoji(species: Species) {
  return species === 'dog' ? '🐶' : species === 'cat' ? '🐱' : '🐾';
}

export function formatDate(iso: string) {
  if (!iso) return 'Sem data';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
}

export function inputDateTime(iso?: string) {
  const d = iso ? new Date(iso) : new Date(Date.now() + 60 * 60 * 1000);
  const pad = (number: number) => String(number).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function parseInputDateTime(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const d = new Date(year, month - 1, day, hour, minute);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day || d.getHours() !== hour || d.getMinutes() !== minute) return null;
  return d.toISOString();
}

const styles = StyleSheet.create({
  button: { minHeight: 45, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  smallButton: { minHeight: 35, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  primaryButton: { backgroundColor: colors.primary },
  secondaryButton: { backgroundColor: colors.primarySoft },
  dangerButton: { backgroundColor: colors.danger },
  ghostButton: { backgroundColor: 'transparent' },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryText: { color: colors.primaryDark },
  field: { marginBottom: 14 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 13, paddingVertical: 10, paddingHorizontal: 13, color: colors.text, backgroundColor: colors.paper, fontSize: 15 },
  multiline: { minHeight: 82, textAlignVertical: 'top' },
  card: { backgroundColor: colors.paper, borderRadius: 18, padding: 17, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15 },
  heading: { fontSize: 25, fontWeight: '800', color: colors.text, letterSpacing: -0.6 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  emptyCard: { alignItems: 'center', paddingVertical: 36 },
  emptyEmoji: { fontSize: 36 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 10 },
  emptySubtitle: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 5 },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 18, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, marginRight: 7, marginBottom: 7 },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  chipSelectedText: { color: '#FFFFFF' },
  status: { borderRadius: 12, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'flex-start' },
  scheduled: { backgroundColor: colors.warningSoft },
  completed: { backgroundColor: colors.primarySoft },
  cancelled: { backgroundColor: colors.dangerSoft },
  statusText: { color: colors.text, fontSize: 11, fontWeight: '700' },
});
