package services

import (
	"fmt"
	"gymrank-backend/models"
	"gymrank-backend/repository"
	"time"
)

type WorkoutService interface {
	SaveWorkout(workout *models.Workout, userID uint) (*ScoreResult, error)
	GetWorkout(id uint) (*models.Workout, error)
	GetLeaderboard() ([]map[string]interface{}, error)
}

type workoutService struct {
	workoutRepo  repository.WorkoutRepository
	userRepo     repository.UserRepository
	scoreService ScoreService
	redisRepo    repository.RedisRepository
}

func NewWorkoutService(
	workoutRepo repository.WorkoutRepository,
	userRepo repository.UserRepository,
	scoreService ScoreService,
	redisRepo repository.RedisRepository,
) WorkoutService {
	return &workoutService{
		workoutRepo:  workoutRepo,
		userRepo:     userRepo,
		scoreService: scoreService,
		redisRepo:    redisRepo,
	}
}

func (s *workoutService) SaveWorkout(workout *models.Workout, userID uint) (*ScoreResult, error) {
	workout.UserID = userID

	// 1. Validate input
	if err := s.scoreService.ValidateWorkout(workout); err != nil {
		return nil, fmt.Errorf("validation: %w", err)
	}

	// 1b. Check for duplicate submission (idempotency)
	if workout.IdempotencyKey != "" {
		exists, err := s.workoutRepo.ExistsByIdempotencyKey(workout.IdempotencyKey)
		if err != nil {
			return nil, fmt.Errorf("idempotency check: %w", err)
		}
		if exists {
			return nil, fmt.Errorf("duplicate: workout already exists")
		}
	}

	// 2. Fetch user for scoring context
	user, err := s.userRepo.FindByID(userID)
	if err != nil {
		return nil, fmt.Errorf("user not found: %w", err)
	}

	// 3. Calculate total weight (preserved for backward compatibility)
	var totalWeight int
	for _, ex := range workout.Exercises {
		for _, set := range ex.Sets {
			totalWeight += (set.Reps * set.Weight)
		}
	}
	workout.TotalWeight = totalWeight

	// 4. Calculate score with anti-cheat
	result, err := s.scoreService.CalculateWorkoutScore(workout, user)
	if err != nil {
		return nil, fmt.Errorf("scoring: %w", err)
	}

	// 5. Set the final score on the workout
	workout.Score = result.FinalScore

	// 6. Save workout to DB
	if err := s.workoutRepo.Create(workout); err != nil {
		return nil, fmt.Errorf("save workout: %w", err)
	}

	// 7. Update user: trust_score, streak, last_workout_date
	user.CurrentStreak = result.NewStreak
	now := time.Now()
	user.LastWorkoutDate = &now

	newTrust := user.TrustScore + result.TrustDelta
	if newTrust < 0 {
		newTrust = 0
	}
	if newTrust > 100 {
		newTrust = 100
	}
	user.TrustScore = newTrust

	if err := s.userRepo.UpdateUser(user); err != nil {
		return nil, fmt.Errorf("update user: %w", err)
	}

	// 8. Upsert PRs for exercises that beat records
	for _, ex := range workout.Exercises {
		if len(ex.Sets) == 0 || ex.ExerciseName == "" {
			continue
		}
		var maxWeight int
		for _, set := range ex.Sets {
			if set.Weight > maxWeight {
				maxWeight = set.Weight
			}
		}
		if maxWeight == 0 {
			continue
		}

		existingPR, err := s.workoutRepo.GetUserExercisePR(userID, ex.ExerciseName)
		if err != nil {
			continue
		}

		shouldUpdate := false
		if existingPR == nil {
			shouldUpdate = true
		} else if float64(maxWeight) > existingPR.MaxWeight {
			shouldUpdate = true
		}

		if shouldUpdate {
			pr := &models.UserExercisePR{
				UserID:       userID,
				ExerciseName: ex.ExerciseName,
				MaxWeight:    float64(maxWeight),
			}
			if existingPR != nil {
				pr.ID = existingPR.ID
			}
			_ = s.workoutRepo.UpsertUserExercisePR(pr)
		}
	}

	// 9. Update Redis leaderboard
	s.updateRedisLeaderboard(userID, result.FinalScore)

	return result, nil
}

func (s *workoutService) GetWorkout(id uint) (*models.Workout, error) {
	return s.workoutRepo.FindByID(id)
}

func (s *workoutService) GetLeaderboard() ([]map[string]interface{}, error) {
	if s.redisRepo != nil {
		results, err := s.redisRepo.GetTopLeaderboard(50)
		if err == nil && len(results) > 0 {
			leaderboard := make([]map[string]interface{}, 0, len(results))
			for rank, result := range results {
				entry := map[string]interface{}{
					"rank":    rank + 1,
					"id":      result.UserID,
					"user_id": fmt.Sprintf("%d", result.UserID),
					"score":   result.Score,
				}

				if user, err := s.userRepo.FindByID(result.UserID); err == nil {
					entry["name"] = user.Name
				}

				leaderboard = append(leaderboard, entry)
			}
			return leaderboard, nil
		}
	}

	// Fallback to DB
	return s.workoutRepo.GetGlobalRankings()
}

// updateRedisLeaderboard increments the user's leaderboard score in Redis.
func (s *workoutService) updateRedisLeaderboard(userID uint, score float64) {
	if s.redisRepo == nil {
		return
	}
	_ = s.redisRepo.IncrementLeaderboardScore(userID, score)
}
