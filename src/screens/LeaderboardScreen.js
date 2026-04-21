import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import LeaderboardRow from '../components/LeaderboardRow';
import ActiveWorkoutBanner from '../components/ActiveWorkoutBanner';
import { AuthContext } from '../context/AuthContext';
import client from '../api/client';

const tabs = [
  { key: 'global', label: 'Global' },
  { key: 'friends', label: 'Friends' },
  { key: 'nearby', label: 'Nearby' },
];

const radiusOptions = [2, 5, 10];
const demoLocation = { lat: 17.4321, lon: 78.1234 };

const tabMeta = {
  global: {
    subtitle: 'Compete with everyone on GymRank',
    listTitle: 'All Rankings',
  },
  friends: {
    subtitle: 'See where you stand against your crew',
    listTitle: 'Friend Rankings',
  },
  nearby: {
    subtitle: 'Nearby lifters ranked by score, not distance',
    listTitle: 'Nearby Top 10',
  },
};

const LeaderboardScreen = () => {
  const { user: currentUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('global');
  const [radius, setRadius] = useState(5);
  const [data, setData] = useState([]);
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLeaderboard = async ({ showLoader = false } = {}) => {
    if (showLoader) setLoading(true);
    setMessage('');

    try {
      let response;

      if (activeTab === 'friends') {
        response = await client.get('/leaderboard/friends');
      } else if (activeTab === 'nearby') {
        await client.post('/users/location', demoLocation);
        response = await client.get(
          `/leaderboard/nearby?lat=${demoLocation.lat}&lon=${demoLocation.lon}&radius=${radius}`
        );
      } else {
        response = await client.get('/leaderboard');
      }

      const payload = response.data || {};
      setData(payload.topUsers || payload.leaderboard || []);
      setCurrentUserRank(payload.currentUserRank || null);
      setMessage(payload.message || '');
    } catch (e) {
      console.error('Failed to fetch leaderboard', e?.response?.data || e.message);
      setData([]);
      setCurrentUserRank(null);
      setMessage('Failed to load leaderboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard({ showLoader: true });
  }, [activeTab, radius]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchLeaderboard();
  };

  const sortedData = data;
  const top1 = sortedData[0];
  const top2 = sortedData[1];
  const top3 = sortedData[2];
  const currentRank = currentUserRank?.rank || (sortedData.findIndex((u) => u.id === currentUser?.id) + 1) || 0;
  const currentScore = currentUserRank?.score || sortedData.find((u) => u.id === currentUser?.id)?.score || 0;
  const currentTitle = currentUserRank?.title || 'Rookie';

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <ActiveWorkoutBanner />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.subtitle}>{tabMeta[activeTab].subtitle}</Text>

        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabChip, activeTab === tab.key && styles.tabChipActive]}
              activeOpacity={0.85}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabChipText, activeTab === tab.key && styles.tabChipTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'nearby' ? (
          <View style={styles.helperCard}>
            <View style={styles.helperHeader}>
              <Ionicons name="location-outline" size={18} color={colors.primary} />
              <Text style={styles.helperTitle}>Demo Nearby Search</Text>
            </View>
            <Text style={styles.helperText}>
              Using demo coordinates `17.4321, 78.1234` so nearby rankings are easy to test on the phone.
            </Text>
            <View style={styles.radiusRow}>
              {radiusOptions.map((value) => (
                <TouchableOpacity
                  key={value}
                  style={[styles.radiusChip, radius === value && styles.radiusChipActive]}
                  onPress={() => setRadius(value)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.radiusChipText, radius === value && styles.radiusChipTextActive]}>
                    {value} km
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {message ? (
          <View style={styles.messageCard}>
            <Ionicons name="information-circle-outline" size={18} color={colors.warning} />
            <Text style={styles.messageText}>{message}</Text>
          </View>
        ) : null}

        {sortedData.length >= 1 ? (
          <View style={styles.podium}>
            <View style={[styles.podiumCard, styles.podiumSecond]}>
              <Ionicons name="trophy" size={24} color={colors.silver} />
              <Text style={styles.podiumName}>{top2?.name || '---'}</Text>
              <Text style={styles.podiumScore}>{Math.round(top2?.score || 0).toLocaleString()} pts</Text>
              <Text style={styles.podiumTitle}>{top2?.title || 'Knight ⚔'}</Text>
              <View style={[styles.podiumBadge, { backgroundColor: colors.silver + '30' }]}>
                <Text style={[styles.podiumRank, { color: colors.silver }]}>2</Text>
              </View>
            </View>

            <View style={[styles.podiumCard, styles.podiumFirst]}>
              <Ionicons name="trophy" size={32} color={colors.gold} />
              <Text style={styles.podiumName}>{top1?.name || '---'}</Text>
              <Text style={styles.podiumScore}>{Math.round(top1?.score || 0).toLocaleString()} pts</Text>
              <Text style={styles.podiumTitle}>{top1?.title || 'King 👑'}</Text>
              <View style={[styles.podiumBadge, { backgroundColor: colors.gold + '30' }]}>
                <Text style={[styles.podiumRank, { color: colors.gold }]}>1</Text>
              </View>
            </View>

            <View style={[styles.podiumCard, styles.podiumThird]}>
              <Ionicons name="trophy" size={24} color={colors.bronze} />
              <Text style={styles.podiumName}>{top3?.name || '---'}</Text>
              <Text style={styles.podiumScore}>{Math.round(top3?.score || 0).toLocaleString()} pts</Text>
              <Text style={styles.podiumTitle}>{top3?.title || 'Knight ⚔'}</Text>
              <View style={[styles.podiumBadge, { backgroundColor: colors.bronze + '30' }]}>
                <Text style={[styles.podiumRank, { color: colors.bronze }]}>3</Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>{tabMeta[activeTab].listTitle}</Text>
        </View>

        {sortedData.length > 0 ? (
          sortedData.map((user, index) => (
            <LeaderboardRow
              key={`${activeTab}-${user.id || user.userId || index}`}
              rank={user.rank || index + 1}
              name={user.name}
              score={user.score}
              title={user.title}
              distance={user.distance}
              isCurrentUser={user.id === currentUser?.id || user.userId === currentUser?.id}
            />
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <Ionicons name="podium-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No ranking data yet.</Text>
            <Text style={styles.emptySubText}>
              Run the seed script or save a few workouts to populate this leaderboard.
            </Text>
          </View>
        )}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>

      <View style={styles.rankBanner}>
        <View style={styles.rankLeft}>
          <Ionicons name="medal-outline" size={22} color={colors.primary} />
          <View style={styles.rankCopy}>
            <Text style={styles.rankLabel}>Your Rank</Text>
            <Text style={styles.rankSubLabel}>
              {Math.round(currentScore).toLocaleString()} pts • {currentTitle}
            </Text>
          </View>
        </View>
        <Text style={styles.rankValue}>#{currentRank > 0 ? currentRank : '---'}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: 90,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  tabChip: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabChipActive: {
    backgroundColor: colors.primaryGlow,
    borderColor: colors.primary,
  },
  tabChipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  tabChipTextActive: {
    color: colors.primaryLight,
  },
  helperCard: {
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  helperHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  helperTitle: {
    marginLeft: spacing.xs,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: fontSize.sm,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  radiusRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  radiusChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  radiusChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryGlow,
  },
  radiusChipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  radiusChipTextActive: {
    color: colors.primaryLight,
  },
  messageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '18',
    borderWidth: 1,
    borderColor: colors.warning + '55',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  messageText: {
    flex: 1,
    marginLeft: spacing.sm,
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: spacing.xl,
  },
  podiumCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  podiumFirst: {
    paddingVertical: spacing.lg,
    borderColor: colors.gold + '50',
  },
  podiumSecond: {
    marginTop: spacing.lg,
    borderColor: colors.silver + '50',
  },
  podiumThird: {
    marginTop: spacing.lg,
    borderColor: colors.bronze + '50',
  },
  podiumName: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  podiumScore: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  podiumTitle: {
    fontSize: fontSize.xs,
    color: colors.primaryLight,
    marginTop: 4,
    fontWeight: '700',
  },
  podiumBadge: {
    marginTop: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumRank: {
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  listHeader: {
    marginBottom: spacing.md,
  },
  listTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyWrap: {
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
  },
  emptyText: {
    marginTop: spacing.md,
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  emptySubText: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  rankBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rankCopy: {
    marginLeft: spacing.sm,
  },
  rankLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  rankSubLabel: {
    marginTop: 2,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  rankValue: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.primary,
    marginLeft: spacing.md,
  },
});

export default LeaderboardScreen;
