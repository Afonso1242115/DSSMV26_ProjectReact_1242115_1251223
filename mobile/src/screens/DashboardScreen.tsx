import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, EmptyState, ScreenHeading, StatusPill, formatDate } from '../components/ui';
import { useAppStore } from '../flux/store';
import { colors } from '../theme';
import type { Tab } from '../types';

function Metric({ icon, value, label }: { icon: string; value: number; label: string }) {
  return (
    <Card style={styles.metric}>
      <Text style={styles.metricEmoji}>{icon}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </Card>
  );
}

export default function DashboardScreen({ navigate }: { navigate: (tab: Tab) => void }) {
  const { dashboard, user } = useAppStore();
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScreenHeading title="Painel da clínica" subtitle={`Ola, ${user?.name.split(' ')[0]}! Aqui esta o resumo da equipa.`} />
      <View style={styles.metrics}>
        <Metric icon="🐾" value={dashboard?.animals ?? 0} label="Animais" />
        <Metric icon="🩺" value={dashboard?.veterinarians ?? 0} label="Veterinários" />
      </View>
      <View style={styles.metrics}>
        <Metric icon="📋" value={dashboard?.consultations ?? 0} label="Consultas" />
        <Metric icon="🗓️" value={dashboard?.scheduled ?? 0} label="Agendadas" />
      </View>
      <Card style={styles.welcomeCard}>
        <Text style={styles.sectionTitle}>Gestão da clínica</Text>
        <Text style={styles.help}>Mantem os animais e as consultas organizados, num único lugar.</Text>
        <View style={styles.buttonRow}>
          <Button title="Ver animais" variant="secondary" onPress={() => navigate('animals')} />
          <Button title="Consultas" onPress={() => navigate('consultations')} />
        </View>
      </Card>
      <Text style={styles.sectionTitle}>Próximas consultas</Text>
      {!dashboard?.upcoming.length ? <EmptyState emoji="🗓️" title="Sem consultas futuras" subtitle="Cria uma nova consulta no separador Consultas." /> :
        dashboard.upcoming.map((item) => (
          <Card key={item.id}>
            <View style={styles.appointmentRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.animal}>{item.animalName}</Text>
                <Text style={styles.detail}>{item.reason}</Text>
                <Text style={styles.detail}>{formatDate(item.scheduledAt)}</Text>
                <Text style={styles.detail}>Dr(a). {item.veterinarianName}</Text>
              </View>
              <StatusPill status={item.status} />
            </View>
          </Card>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 17, paddingBottom: 30 },
  metrics: { flexDirection: 'row', gap: 12 },
  metric: { flex: 1, padding: 15 },
  metricEmoji: { fontSize: 23, marginBottom: 8 },
  metricValue: { fontSize: 27, fontWeight: '800', color: colors.primaryDark },
  metricLabel: { color: colors.muted, fontSize: 12, marginTop: 2 },
  welcomeCard: { backgroundColor: colors.primarySoft, marginTop: 5, borderColor: '#D5E7E0' },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: 11 },
  help: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-start', gap: 9, marginTop: 14 },
  appointmentRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  animal: { color: colors.text, fontWeight: '800', fontSize: 15 },
  detail: { color: colors.muted, fontSize: 12, marginTop: 4 },
});
