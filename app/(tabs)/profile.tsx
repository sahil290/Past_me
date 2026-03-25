import { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Animated, StyleSheet } from 'react-native';
import { Colors, Typography, Layout } from '../../constants/theme';
import { useStore } from '../../store/useStore';

function AnimatedSection({ children, delay }: { children: React.ReactNode; delay: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, delay, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {children}
    </Animated.View>
  );
}

export default function Profile() {
  const { profile } = useStore();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <AnimatedSection delay={0}>
        <Text style={Typography.subLabel}>PROFILE</Text>
      </AnimatedSection>

      <AnimatedSection delay={100}>
        <View style={{ marginTop: 40 }}>
          <Text style={Typography.subLabel}>YOU WANTED TO BE</Text>
          <Text style={[Typography.headline, { marginTop: 12, fontSize: 28, lineHeight: 36 }]}>
            "{profile?.past_goal}"
          </Text>
        </View>
      </AnimatedSection>

      <AnimatedSection delay={200}>
        <View style={styles.divider} />
        <View style={{ marginTop: 24 }}>
          <Text style={Typography.subLabel}>CURRENTLY YOU ARE</Text>
          <Text style={[Typography.taskText, { marginTop: 12, color: Colors.text.primary, fontSize: 16, lineHeight: 24 }]}>
            {profile?.current_state}
          </Text>
        </View>
      </AnimatedSection>

      {profile?.blocker && (
        <AnimatedSection delay={300}>
          <View style={styles.divider} />
          <View style={{ marginTop: 24 }}>
            <Text style={Typography.subLabel}>WHAT'S STOPPING YOU</Text>
            <Text style={[Typography.taskText, { marginTop: 12, fontSize: 16, lineHeight: 24 }]}>
              {profile.blocker}
            </Text>
          </View>
        </AnimatedSection>
      )}

      <AnimatedSection delay={profile?.blocker ? 400 : 300}>
        <View style={styles.divider} />
        <View style={{ marginTop: 24 }}>
          <Text style={Typography.subLabel}>FOCUS AREAS</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, gap: 10 }}>
            {profile?.focus_areas.map(area => (
              <View key={area} style={styles.tag}>
                <Text style={Typography.focusTag}>{area}</Text>
              </View>
            ))}
          </View>
        </View>
      </AnimatedSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
    paddingHorizontal: Layout.padding,
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.border.rule,
    marginTop: 32,
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.border.tag,
    backgroundColor: Colors.backgrounds.tag,
    borderRadius: 4,
  },
});
