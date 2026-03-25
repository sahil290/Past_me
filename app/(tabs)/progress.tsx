import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Animated, StyleSheet } from 'react-native';
import { Colors, Typography, Layout } from '../../constants/theme';
import { Hairline } from '../../components/Hairline';
import { useStore } from '../../store/useStore';
import { supabase } from '../../lib/supabase';
import { format, subDays } from 'date-fns';

function StatCard({ value, label, delay }: { value: string | number; label: string; delay: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, delay, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.statCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
      <Text style={Typography.progressFraction}>{value}</Text>
      <Text style={[Typography.progressLabel, { marginTop: 4 }]}>{label}</Text>
    </Animated.View>
  );
}

export default function Progress() {
  const { profile, session } = useStore();
  const [history, setHistory] = useState<{ date: string; passed: boolean }[]>([]);
  const [totalCompletedDays, setTotalCompletedDays] = useState(0);

  const listFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function loadStats() {
      if (!session?.user?.id) return;

      const last7Days = Array.from({ length: 7 }).map((_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'));

      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', session.user.id)
        .in('date', last7Days);

      if (data) {
        const hist = last7Days.map(dStr => {
          const dayTasks = data.filter(t => t.date === dStr);
          const passed = dayTasks.length === 3 && dayTasks.every(t => t.completed);
          return { date: dStr, passed: passed && dayTasks.length > 0 };
        });
        setHistory(hist.reverse());

        Animated.timing(listFade, { toValue: 1, duration: 500, delay: 300, useNativeDriver: true }).start();
      }

      const { data: allData } = await supabase
        .from('tasks').select('completed').eq('user_id', session.user.id).eq('completed', true);
      if (allData) {
        setTotalCompletedDays(Math.floor(allData.length / 3));
      }
    }
    loadStats();
  }, [session]);

  const passedCount = history.filter(h => h.passed).length;
  const weeklyPercentage = Math.round((passedCount / 7) * 100);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={Typography.subLabel}>YOUR PROGRESS</Text>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatCard value={`${weeklyPercentage}%`} label="WEEKLY" delay={0} />
        <StatCard value={profile?.streak || 0} label="STREAK" delay={100} />
        <StatCard value={totalCompletedDays} label="ALL TIME" delay={200} />
      </View>

      {/* History */}
      <Text style={[Typography.subLabel, { marginTop: 48, marginBottom: 20 }]}>LAST 7 DAYS</Text>
      <Hairline />
      <Animated.View style={{ opacity: listFade }}>
        {history.map((day, i) => (
          <View key={day.date}>
            <View style={styles.historyRow}>
              <Text style={Typography.taskText}>{format(new Date(day.date + 'T12:00:00'), 'EEEE, MMM d')}</Text>
              <View style={[
                styles.dot,
                { backgroundColor: day.passed ? Colors.text.primary : Colors.border.rule }
              ]} />
            </View>
            <Hairline />
          </View>
        ))}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Layout.padding,
    paddingTop: 60,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
  },
  statCard: {
    alignItems: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
