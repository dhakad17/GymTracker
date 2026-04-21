import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import SectionHeader from '../components/SectionHeader';
import ActiveWorkoutBanner from '../components/ActiveWorkoutBanner';
import client from '../api/client';

const FriendsScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [acceptedFriends, setAcceptedFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [searchUsers, setSearchUsers] = useState([]);

  // Fetch Friends & Requests
  const fetchFriendsData = async () => {
    try {
      const fRes = await client.get('/friends');
      setAcceptedFriends(fRes.data.friends || []);

      const rRes = await client.get('/friends/requests');
      setPendingRequests(rRes.data.requests || []);
    } catch(e) {
      console.log('Failed fetching friends data');
    }
  };

  useEffect(() => {
    fetchFriendsData();
  }, []);

  const handleSearch = async (text) => {
    setSearchQuery(text);
    if (text.length > 0) {
      try {
        const res = await client.get(`/users?q=${text}`);
        setSearchUsers(res.data.users || []);
      } catch (e) {
        console.log('Failed searching users');
      }
    } else {
      setSearchUsers([]);
    }
  };

  const getStatus = (u) => {
    if (acceptedFriends.some(f => f.id === u.id)) return 'friends';
    if (pendingRequests.some(r => r.id === u.id)) return 'requested';
    return 'none';
  };

  // Return to Profile
  const goBack = () => {
    navigation.goBack();
  };

  const handleAddFriend = async (id) => {
    try {
      await client.post('/friends/request', { friend_id: id });
      fetchFriendsData(); // Refresh local structures to lock button status
    } catch(e) {
      console.log("Friend request failed", e);
    }
  };

  const handleAcceptRequest = async (id) => {
    try {
      await client.post('/friends/accept', { friend_id: id, action: 'accept' });
      fetchFriendsData();
    } catch(e) {
      console.log("Accept failed", e);
    }
  };

  const handleRejectRequest = async (id) => {
    try {
      await client.post('/friends/accept', { friend_id: id, action: 'reject' });
      fetchFriendsData();
    } catch(e) {
      console.log("Reject failed", e);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <ActiveWorkoutBanner />
      
      {/* Custom Header for Stack Screen */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Friends</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search users..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={handleSearch}
            />
          </View>

          {/* Search Results (Visible only if searching) */}
          {searchQuery.length > 0 ? (
            <View>
              <SectionHeader title="Search Results" />
              {searchUsers
                .map((user) => (
                  <UserRow
                    key={user.id}
                    user={{ ...user, status: getStatus(user) }}
                    onAdd={() => handleAddFriend(user.id)}
                  />
                ))}
            </View>
          ) : (
            <View>
              {/* Pending Requests */}
              {pendingRequests.length > 0 && (
                <View>
                  <SectionHeader title={`Pending Requests (${pendingRequests.length})`} />
                  {pendingRequests.map((user) => (
                    <View key={user.id} style={styles.userRow}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</Text>
                      </View>
                      <View style={styles.userInfo}>
                        <Text style={styles.userName}>{user.name}</Text>
                        <Text style={styles.username}>{user.email}</Text>
                      </View>
                      <View style={styles.actionWrap}>
                        <TouchableOpacity style={[styles.actionBtn, styles.acceptBtn]} onPress={() => handleAcceptRequest(user.id)}>
                          <Text style={styles.acceptText}>Accept</Text>
                        </TouchableOpacity>
                        <View style={{ width: spacing.xs }} />
                        <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]} onPress={() => handleRejectRequest(user.id)}>
                          <Text style={styles.rejectText}>Reject</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Friends List */}
              <SectionHeader title={`Your Friends (${acceptedFriends.length})`} />
              {acceptedFriends.map((user) => (
                <View key={user.id} style={styles.userRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</Text>
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.username}>{user.email}</Text>
                  </View>
                  <TouchableOpacity style={[styles.actionBtn, styles.friendsBtn]}>
                    <Text style={styles.friendsText}>Friends</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View style={{ height: spacing.xxl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const UserRow = ({ user, onAdd }) => (
  <View style={styles.userRow}>
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</Text>
    </View>
    <View style={styles.userInfo}>
      <Text style={styles.userName}>{user.name}</Text>
      <Text style={styles.username}>{user.email}</Text>
    </View>
    {user.status === 'friends' ? (
      <TouchableOpacity style={[styles.actionBtn, styles.friendsBtn]}>
        <Text style={styles.friendsText}>Friends</Text>
      </TouchableOpacity>
    ) : user.status === 'requested' ? (
      <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]}>
        <Text style={styles.rejectText}>Pending</Text>
      </TouchableOpacity>
    ) : (
      <TouchableOpacity style={[styles.actionBtn, styles.acceptBtn]} onPress={onAdd}>
        <Text style={styles.acceptText}>Add</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'ios' ? spacing.xxl : spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  scroll: {
    padding: spacing.lg,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgInput,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  username: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  actionWrap: {
    flexDirection: 'row',
  },
  actionBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  acceptText: {
    color: colors.textPrimary,
    fontWeight: '600',
    fontSize: fontSize.sm,
  },
  rejectBtn: {
    backgroundColor: 'transparent',
    borderColor: colors.borderLight,
  },
  rejectText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: fontSize.sm,
  },
  friendsBtn: {
    backgroundColor: 'transparent',
    borderColor: colors.primary,
  },
  friendsText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: fontSize.sm,
  },
});

export default FriendsScreen;
