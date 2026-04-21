package repository

import (
	"context"
	"errors"
	"strconv"

	"github.com/redis/go-redis/v9"
)

const (
	userLocationsKey = "user_locations"
	leaderboardKey   = "leaderboard"
	maxGeoSearchSize = 200
)

type RedisNearbyUser struct {
	UserID   uint
	Distance float64
}

type RedisLeaderboardEntry struct {
	UserID uint
	Score  float64
}

type RedisRepository interface {
	UpdateUserLocation(userID uint, lat, lon float64) error
	GetNearbyUsers(lat, lon, radiusKM float64, count int) ([]RedisNearbyUser, error)
	GetScores(userIDs []uint) (map[uint]float64, error)
	GetUserScore(userID uint) (float64, error)
	GetUserRank(userID uint) (int, error)
	GetTopLeaderboard(limit int) ([]RedisLeaderboardEntry, error)
	IncrementLeaderboardScore(userID uint, delta float64) error
}

type redisRepository struct {
	client *redis.Client
}

func NewRedisRepository(client *redis.Client) RedisRepository {
	return &redisRepository{client: client}
}

func (r *redisRepository) UpdateUserLocation(userID uint, lat, lon float64) error {
	if r.client == nil {
		return errors.New("redis client unavailable")
	}

	ctx := context.Background()
	member := strconv.FormatUint(uint64(userID), 10)
	location := &redis.GeoLocation{
		Name:      member,
		Longitude: lon,
		Latitude:  lat,
	}

	return r.client.GeoAdd(ctx, userLocationsKey, location).Err()
}

func (r *redisRepository) GetNearbyUsers(lat, lon, radiusKM float64, count int) ([]RedisNearbyUser, error) {
	if r.client == nil {
		return nil, errors.New("redis client unavailable")
	}

	if count <= 0 || count > maxGeoSearchSize {
		count = maxGeoSearchSize
	}

	ctx := context.Background()
	query := &redis.GeoSearchLocationQuery{
		GeoSearchQuery: redis.GeoSearchQuery{
			Longitude:  lon,
			Latitude:   lat,
			Radius:     radiusKM,
			RadiusUnit: "km",
			Sort:       "ASC",
			Count:      count,
			CountAny:   true,
		},
		WithDist: true,
	}

	results, err := r.client.GeoSearchLocation(ctx, userLocationsKey, query).Result()
	if err != nil {
		return nil, err
	}

	nearbyUsers := make([]RedisNearbyUser, 0, len(results))
	for _, result := range results {
		userID, err := strconv.ParseUint(result.Name, 10, 64)
		if err != nil {
			continue
		}

		nearbyUsers = append(nearbyUsers, RedisNearbyUser{
			UserID:   uint(userID),
			Distance: result.Dist,
		})
	}

	return nearbyUsers, nil
}

func (r *redisRepository) GetScores(userIDs []uint) (map[uint]float64, error) {
	scores := make(map[uint]float64, len(userIDs))
	if len(userIDs) == 0 {
		return scores, nil
	}
	if r.client == nil {
		return nil, errors.New("redis client unavailable")
	}

	members := make([]string, 0, len(userIDs))
	for _, userID := range userIDs {
		members = append(members, strconv.FormatUint(uint64(userID), 10))
	}

	ctx := context.Background()
	values, err := r.client.ZMScore(ctx, leaderboardKey, members...).Result()
	if err != nil {
		return nil, err
	}

	for i, userID := range userIDs {
		if i < len(values) {
			scores[userID] = values[i]
			continue
		}
		scores[userID] = 0
	}

	return scores, nil
}

func (r *redisRepository) GetUserScore(userID uint) (float64, error) {
	if r.client == nil {
		return 0, errors.New("redis client unavailable")
	}

	ctx := context.Background()
	member := strconv.FormatUint(uint64(userID), 10)
	score, err := r.client.ZScore(ctx, leaderboardKey, member).Result()
	if errors.Is(err, redis.Nil) {
		return 0, nil
	}
	return score, err
}

func (r *redisRepository) GetUserRank(userID uint) (int, error) {
	if r.client == nil {
		return 0, errors.New("redis client unavailable")
	}

	ctx := context.Background()
	member := strconv.FormatUint(uint64(userID), 10)
	rank, err := r.client.ZRevRank(ctx, leaderboardKey, member).Result()
	if errors.Is(err, redis.Nil) {
		return 0, nil
	}
	if err != nil {
		return 0, err
	}

	return int(rank) + 1, nil
}

func (r *redisRepository) GetTopLeaderboard(limit int) ([]RedisLeaderboardEntry, error) {
	if r.client == nil {
		return nil, errors.New("redis client unavailable")
	}
	if limit <= 0 {
		return []RedisLeaderboardEntry{}, nil
	}

	ctx := context.Background()
	results, err := r.client.ZRevRangeWithScores(ctx, leaderboardKey, 0, int64(limit-1)).Result()
	if err != nil {
		return nil, err
	}

	entries := make([]RedisLeaderboardEntry, 0, len(results))
	for _, result := range results {
		member, ok := result.Member.(string)
		if !ok {
			continue
		}

		userID, err := strconv.ParseUint(member, 10, 64)
		if err != nil {
			continue
		}

		entries = append(entries, RedisLeaderboardEntry{
			UserID: uint(userID),
			Score:  result.Score,
		})
	}

	return entries, nil
}

func (r *redisRepository) IncrementLeaderboardScore(userID uint, delta float64) error {
	if r.client == nil {
		return errors.New("redis client unavailable")
	}

	ctx := context.Background()
	member := strconv.FormatUint(uint64(userID), 10)
	return r.client.ZIncrBy(ctx, leaderboardKey, delta, member).Err()
}
