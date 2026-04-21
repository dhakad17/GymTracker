package services

import (
	"fmt"
	"gymrank-backend/models"
	"gymrank-backend/repository"
	"sort"
	"strconv"
)

const (
	globalLeaderboardSize = 50
	nearbyLeaderboardSize = 10
	nearbySearchLimit     = 200
)

type LeaderboardUser struct {
	ID            uint     `json:"id"`
	UserID        uint     `json:"userId"`
	Name          string   `json:"name"`
	Score         float64  `json:"score"`
	Rank          int      `json:"rank"`
	Title         string   `json:"title"`
	Distance      *float64 `json:"distance,omitempty"`
	IsCurrentUser bool     `json:"isCurrentUser,omitempty"`
}

type LeaderboardResponse struct {
	Leaderboard     []LeaderboardUser `json:"leaderboard,omitempty"`
	TopUsers        []LeaderboardUser `json:"topUsers,omitempty"`
	CurrentUserRank *LeaderboardUser  `json:"currentUserRank,omitempty"`
	Message         string            `json:"message,omitempty"`
}

type LeaderboardService interface {
	GetGlobalLeaderboard(currentUserID uint) (*LeaderboardResponse, error)
	GetFriendsLeaderboard(currentUserID uint) (*LeaderboardResponse, error)
	GetNearbyLeaderboard(currentUserID uint, lat, lon, radius float64) (*LeaderboardResponse, error)
	UpdateUserLocation(currentUserID uint, lat, lon float64) error
}

type leaderboardService struct {
	redisRepo   repository.RedisRepository
	userRepo    repository.UserRepository
	friendRepo  repository.FriendRepository
	workoutRepo repository.WorkoutRepository
}

func NewLeaderboardService(
	redisRepo repository.RedisRepository,
	userRepo repository.UserRepository,
	friendRepo repository.FriendRepository,
	workoutRepo repository.WorkoutRepository,
) LeaderboardService {
	return &leaderboardService{
		redisRepo:   redisRepo,
		userRepo:    userRepo,
		friendRepo:  friendRepo,
		workoutRepo: workoutRepo,
	}
}

func (s *leaderboardService) GetGlobalLeaderboard(currentUserID uint) (*LeaderboardResponse, error) {
	entries, err := s.redisRepo.GetTopLeaderboard(globalLeaderboardSize)
	if err == nil && len(entries) > 0 {
		users, err := s.buildUsersFromRedisEntries(entries, currentUserID, nil)
		if err != nil {
			return nil, err
		}

		currentUserRank, err := s.findCurrentUserRankFromRedis(currentUserID, users)
		if err != nil {
			return nil, err
		}

		return &LeaderboardResponse{
			Leaderboard:     users,
			CurrentUserRank: currentUserRank,
		}, nil
	}

	dbRankings, err := s.workoutRepo.GetGlobalRankings()
	if err != nil {
		return nil, err
	}

	users, currentUserRank, err := s.buildUsersFromDBRankings(dbRankings, currentUserID)
	if err != nil {
		return nil, err
	}

	response := &LeaderboardResponse{
		Leaderboard:     users,
		CurrentUserRank: currentUserRank,
	}
	if len(users) == 0 {
		response.Message = "No leaderboard data yet."
	}

	return response, nil
}

func (s *leaderboardService) GetFriendsLeaderboard(currentUserID uint) (*LeaderboardResponse, error) {
	friends, err := s.friendRepo.GetFriends(currentUserID)
	if err != nil {
		return nil, err
	}

	currentUser, err := s.userRepo.FindByID(currentUserID)
	if err != nil {
		return nil, err
	}

	userMap := make(map[uint]*models.User, len(friends)+1)
	userMap[currentUser.ID] = currentUser

	userIDs := make([]uint, 0, len(friends)+1)
	userIDs = append(userIDs, currentUserID)
	for _, friend := range friends {
		if friend == nil {
			continue
		}
		if _, exists := userMap[friend.ID]; exists {
			continue
		}
		userMap[friend.ID] = friend
		userIDs = append(userIDs, friend.ID)
	}

	scores, err := s.redisRepo.GetScores(userIDs)
	if err != nil {
		return nil, err
	}

	users := buildLeaderboardUsers(userIDs, userMap, scores, nil, currentUserID)
	assignRanks(users)

	currentUserRank := findCurrentUser(users, currentUserID)

	response := &LeaderboardResponse{
		Leaderboard:     users,
		CurrentUserRank: currentUserRank,
	}
	if len(users) == 0 {
		response.Message = "No friends found yet."
	}

	return response, nil
}

func (s *leaderboardService) GetNearbyLeaderboard(currentUserID uint, lat, lon, radius float64) (*LeaderboardResponse, error) {
	nearbyUsers, err := s.redisRepo.GetNearbyUsers(lat, lon, radius, nearbySearchLimit)
	if err != nil {
		return nil, err
	}

	distances := make(map[uint]float64, len(nearbyUsers)+1)
	userIDs := make([]uint, 0, len(nearbyUsers)+1)

	for _, nearbyUser := range nearbyUsers {
		if _, exists := distances[nearbyUser.UserID]; exists {
			continue
		}
		distances[nearbyUser.UserID] = nearbyUser.Distance
		userIDs = append(userIDs, nearbyUser.UserID)
	}

	noNearbyUsers := len(userIDs) == 0
	if _, exists := distances[currentUserID]; !exists {
		distances[currentUserID] = 0
		userIDs = append(userIDs, currentUserID)
	}

	users, err := s.userRepo.FindByIDs(userIDs)
	if err != nil {
		return nil, err
	}
	userMap := usersByID(users)

	scores, err := s.redisRepo.GetScores(userIDs)
	if err != nil {
		return nil, err
	}

	leaderboardUsers := buildLeaderboardUsers(userIDs, userMap, scores, distances, currentUserID)
	assignRanks(leaderboardUsers)

	currentUserRank := findCurrentUser(leaderboardUsers, currentUserID)
	topUsers := leaderboardUsers
	if len(topUsers) > nearbyLeaderboardSize {
		topUsers = topUsers[:nearbyLeaderboardSize]
	}

	response := &LeaderboardResponse{
		TopUsers:        topUsers,
		CurrentUserRank: currentUserRank,
	}
	if noNearbyUsers {
		response.Message = "No users found in this radius. Try increasing the radius."
	}

	return response, nil
}

func (s *leaderboardService) UpdateUserLocation(currentUserID uint, lat, lon float64) error {
	if lat < -90 || lat > 90 {
		return fmt.Errorf("latitude must be between -90 and 90")
	}
	if lon < -180 || lon > 180 {
		return fmt.Errorf("longitude must be between -180 and 180")
	}

	return s.redisRepo.UpdateUserLocation(currentUserID, lat, lon)
}

func (s *leaderboardService) buildUsersFromRedisEntries(
	entries []repository.RedisLeaderboardEntry,
	currentUserID uint,
	distances map[uint]float64,
) ([]LeaderboardUser, error) {
	userIDs := make([]uint, 0, len(entries))
	scoreMap := make(map[uint]float64, len(entries))
	for _, entry := range entries {
		userIDs = append(userIDs, entry.UserID)
		scoreMap[entry.UserID] = entry.Score
	}

	users, err := s.userRepo.FindByIDs(userIDs)
	if err != nil {
		return nil, err
	}

	leaderboardUsers := buildLeaderboardUsers(userIDs, usersByID(users), scoreMap, distances, currentUserID)
	assignRanks(leaderboardUsers)
	return leaderboardUsers, nil
}

func (s *leaderboardService) findCurrentUserRankFromRedis(
	currentUserID uint,
	leaderboard []LeaderboardUser,
) (*LeaderboardUser, error) {
	if current := findCurrentUser(leaderboard, currentUserID); current != nil {
		return current, nil
	}

	user, err := s.userRepo.FindByID(currentUserID)
	if err != nil {
		return nil, err
	}

	rank, err := s.redisRepo.GetUserRank(currentUserID)
	if err != nil {
		return nil, err
	}

	score, err := s.redisRepo.GetUserScore(currentUserID)
	if err != nil {
		return nil, err
	}

	if rank > 0 {
		current := buildSingleLeaderboardUser(user, score, rank, nil, currentUserID)
		return &current, nil
	}

	dbRankings, err := s.workoutRepo.GetGlobalRankings()
	if err != nil {
		return nil, err
	}

	for index, ranking := range dbRankings {
		rankingUserID, err := mapUint(ranking["id"])
		if err != nil || rankingUserID != currentUserID {
			continue
		}

		rankingScore, _ := mapFloat(ranking["score"])
		current := buildSingleLeaderboardUser(user, rankingScore, index+1, nil, currentUserID)
		return &current, nil
	}

	current := buildSingleLeaderboardUser(user, score, 0, nil, currentUserID)
	return &current, nil
}

func (s *leaderboardService) buildUsersFromDBRankings(
	rankings []map[string]interface{},
	currentUserID uint,
) ([]LeaderboardUser, *LeaderboardUser, error) {
	users := make([]LeaderboardUser, 0, min(len(rankings), globalLeaderboardSize))
	var currentUserRank *LeaderboardUser

	for index, ranking := range rankings {
		userID, err := mapUint(ranking["id"])
		if err != nil {
			continue
		}
		score, _ := mapFloat(ranking["score"])
		name, _ := ranking["name"].(string)

		entry := LeaderboardUser{
			ID:            userID,
			UserID:        userID,
			Name:          fallbackUserName(userID, name),
			Score:         score,
			Rank:          index + 1,
			Title:         titleForRank(index + 1),
			IsCurrentUser: userID == currentUserID,
		}

		if len(users) < globalLeaderboardSize {
			users = append(users, entry)
		}
		if userID == currentUserID {
			copyEntry := entry
			currentUserRank = &copyEntry
		}
	}

	if currentUserRank == nil {
		user, err := s.userRepo.FindByID(currentUserID)
		if err != nil {
			return nil, nil, err
		}
		entry := buildSingleLeaderboardUser(user, 0, 0, nil, currentUserID)
		currentUserRank = &entry
	}

	return users, currentUserRank, nil
}

func buildLeaderboardUsers(
	userIDs []uint,
	userMap map[uint]*models.User,
	scores map[uint]float64,
	distances map[uint]float64,
	currentUserID uint,
) []LeaderboardUser {
	users := make([]LeaderboardUser, 0, len(userIDs))
	seen := make(map[uint]struct{}, len(userIDs))

	for _, userID := range userIDs {
		if _, exists := seen[userID]; exists {
			continue
		}
		seen[userID] = struct{}{}

		user := userMap[userID]
		entry := LeaderboardUser{
			ID:            userID,
			UserID:        userID,
			Name:          fallbackUserName(userID, safeUserName(user)),
			Score:         scores[userID],
			IsCurrentUser: userID == currentUserID,
		}

		if distances != nil {
			if distance, exists := distances[userID]; exists {
				distanceValue := distance
				entry.Distance = &distanceValue
			}
		}

		users = append(users, entry)
	}

	return users
}

func assignRanks(users []LeaderboardUser) {
	sort.Slice(users, func(i, j int) bool {
		if users[i].Score == users[j].Score {
			leftDistance := distanceValue(users[i].Distance)
			rightDistance := distanceValue(users[j].Distance)
			if leftDistance == rightDistance {
				return users[i].UserID < users[j].UserID
			}
			return leftDistance < rightDistance
		}
		return users[i].Score > users[j].Score
	})

	for i := range users {
		users[i].Rank = i + 1
		users[i].Title = titleForRank(i + 1)
	}
}

func findCurrentUser(users []LeaderboardUser, currentUserID uint) *LeaderboardUser {
	for _, user := range users {
		if user.UserID == currentUserID {
			copyUser := user
			return &copyUser
		}
	}
	return nil
}

func buildSingleLeaderboardUser(
	user *models.User,
	score float64,
	rank int,
	distance *float64,
	currentUserID uint,
) LeaderboardUser {
	userID := uint(0)
	name := ""
	if user != nil {
		userID = user.ID
		name = user.Name
	}

	return LeaderboardUser{
		ID:            userID,
		UserID:        userID,
		Name:          fallbackUserName(userID, name),
		Score:         score,
		Rank:          rank,
		Title:         titleForRank(rank),
		Distance:      distance,
		IsCurrentUser: userID == currentUserID,
	}
}

func usersByID(users []*models.User) map[uint]*models.User {
	userMap := make(map[uint]*models.User, len(users))
	for _, user := range users {
		if user == nil {
			continue
		}
		userMap[user.ID] = user
	}
	return userMap
}

func safeUserName(user *models.User) string {
	if user == nil {
		return ""
	}
	return user.Name
}

func fallbackUserName(userID uint, name string) string {
	if name != "" {
		return name
	}
	if userID == 0 {
		return "Unknown"
	}
	return fmt.Sprintf("User %d", userID)
}

func titleForRank(rank int) string {
	switch {
	case rank == 1:
		return "King 👑"
	case rank >= 2 && rank <= 3:
		return "Knight ⚔"
	case rank >= 4 && rank <= 10:
		return "Warrior 🛡"
	default:
		return "Rookie"
	}
}

func distanceValue(distance *float64) float64 {
	if distance == nil {
		return 0
	}
	return *distance
}

func mapUint(value interface{}) (uint, error) {
	switch v := value.(type) {
	case uint:
		return v, nil
	case uint32:
		return uint(v), nil
	case uint64:
		return uint(v), nil
	case int:
		return uint(v), nil
	case int32:
		return uint(v), nil
	case int64:
		return uint(v), nil
	case float32:
		return uint(v), nil
	case float64:
		return uint(v), nil
	case []uint8:
		parsed, err := strconv.ParseUint(string(v), 10, 64)
		return uint(parsed), err
	case string:
		parsed, err := strconv.ParseUint(v, 10, 64)
		return uint(parsed), err
	default:
		return 0, fmt.Errorf("unsupported numeric type %T", value)
	}
}

func mapFloat(value interface{}) (float64, error) {
	switch v := value.(type) {
	case float64:
		return v, nil
	case float32:
		return float64(v), nil
	case int:
		return float64(v), nil
	case int32:
		return float64(v), nil
	case int64:
		return float64(v), nil
	case uint:
		return float64(v), nil
	case uint32:
		return float64(v), nil
	case uint64:
		return float64(v), nil
	case []uint8:
		return strconv.ParseFloat(string(v), 64)
	case string:
		return strconv.ParseFloat(v, 64)
	default:
		return 0, fmt.Errorf("unsupported float type %T", value)
	}
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
