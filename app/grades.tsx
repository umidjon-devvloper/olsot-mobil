import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { ChevronLeft, ShieldCheck, Check } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../hooks/useTheme';
import { serviceApi } from '../services/serviceApi';
import { GRADES, GradeInfo } from '../constants/grades';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../constants/theme';

export default function GradesScreen() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  const { data } = useQuery({
    queryKey: ['service', 'settings'],
    queryFn: () => serviceApi.getSettings(),
  });
  const settings = data?.settings;

  // Admin tahrirlagan matn bo'lsa o'shani, aks holda default i18n ni ko'rsatadi
  const gradeField = (
    g: GradeInfo,
    field: 'badge' | 'description' | 'condition' | 'audience'
  ) => {
    const custom = settings?.gradeTexts?.[g.key]?.[field];
    return custom && custom.trim() ? custom : t(`${g.i18nKey}.${field}`);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('grades.title')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t('grades.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {GRADES.map((g, i) => (
          <Animated.View
            key={g.key}
            entering={FadeInDown.delay(i * 80).duration(400)}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              Shadows.sm,
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.emojiBox, { backgroundColor: g.color + '18' }]}>
                <Text style={styles.emoji}>{g.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.codeRow}>
                  <Text style={[styles.gradeCode, { color: colors.text }]}>{g.code}</Text>
                  <View style={[styles.badge, { backgroundColor: g.color }]}>
                    <Text style={styles.badgeText}>{gradeField(g, 'badge')}</Text>
                  </View>
                </View>
                <Text style={[styles.gradeName, { color: colors.textSecondary }]}>
                  {t(`${g.i18nKey}.warranty`)}
                </Text>
              </View>
            </View>

            <Text style={[styles.description, { color: colors.text }]}>
              {gradeField(g, 'description')}
            </Text>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.infoBlock}>
              <Text style={[styles.infoTag, { color: g.color }]}>●</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabelSmall, { color: colors.textMuted }]}>
                  {t('grades.conditionLabel')}
                </Text>
                <Text style={[styles.infoText, { color: colors.text }]}>
                  {gradeField(g, 'condition')}
                </Text>
              </View>
            </View>

            <View style={styles.infoBlock}>
              <Text style={[styles.infoTag, { color: g.color }]}>●</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoLabelSmall, { color: colors.textMuted }]}>
                  {t('grades.audienceLabel')}
                </Text>
                <Text style={[styles.infoText, { color: colors.text }]}>
                  {gradeField(g, 'audience')}
                </Text>
              </View>
            </View>
          </Animated.View>
        ))}

        <Animated.View
          entering={FadeInDown.delay(400).duration(400)}
          style={[
            styles.warrantyCard,
            { backgroundColor: colors.primaryLight, borderColor: colors.primary + '40' },
          ]}
        >
          <View style={styles.warrantyHeader}>
            <ShieldCheck size={22} color={colors.primary} />
            <Text style={[styles.warrantyTitle, { color: colors.primary }]}>
              {t('grades.warrantyTitle')}
            </Text>
          </View>

          <View style={[styles.scopeBox, { backgroundColor: colors.primary }]}>
            <ShieldCheck size={16} color="#FFFFFF" />
            <Text style={styles.scopeText}>
              {t('grades.warrantyScope')}
            </Text>
          </View>

          <Text style={[styles.warrantyGuaranteed, { color: colors.text }]}>
            {t('grades.warrantyGuaranteed')}:
          </Text>

          {[
            'warrantyCamera',
            'warrantyMic',
            'warrantyFaceId',
            'warrantyParts',
            'warrantyScreen',
          ].map((k) => (
            <View key={k} style={styles.checkRow}>
              <Check size={16} color={colors.success} />
              <Text style={[styles.checkText, { color: colors.text }]}>
                {t(`grades.${k}`)}
              </Text>
            </View>
          ))}

          <View style={[styles.asIsNote, { backgroundColor: colors.warning + '20' }]}>
            <Text style={[styles.asIsNoteText, { color: colors.text }]}>
              📦 {t('grades.warrantyAsIsNote')}
            </Text>
          </View>
        </Animated.View>

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  card: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
  },
  emojiBox: {
    width: 56,
    height: 56,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 28 },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  gradeCode: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
  },
  gradeName: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  description: {
    fontSize: FontSize.base,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  infoLabelSmall: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoBlock: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  infoTag: {
    fontSize: 12,
    marginTop: 4,
  },
  infoText: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  warrantyCard: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.xl,
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  warrantyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  warrantyTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.3,
  },
  scopeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  scopeText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    lineHeight: 19,
  },
  warrantyGuaranteed: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 4,
  },
  checkText: {
    fontSize: FontSize.sm,
  },
  asIsNote: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  asIsNoteText: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
