package services

import (
	"errors"
	"gymrank-backend/models"
	"gymrank-backend/repository"
	"math"
	"time"
)

// ScoreResult holds the full breakdown of a workout's score calculation.
type ScoreResult struct {
	VolumeScore  float64  `json:"volume_score"`
	WorkoutBonus float64  `json:"workout_bonus"`
	StreakBonus   float64  `json:"streak_bonus"`
	PRBonus      float64  `json:"pr_bonus"`
	BaseScore    float64  `json:"base_score"`
	FinalScore   float64  `json:"final_score"`
	Suspicious   bool     `json:"suspicious"`
	Flags        []string `json:"flags"`
	TrustDelta   int      `json:"trust_delta"`
	NewStreak    int      `json:"new_streak"`
	PRsBeaten    []string `json:"prs_beaten"`
}

// ScoreService defines the scoring and anti-cheat interface.
type ScoreService interface {
	CalculateWorkoutScore(workout *models.Workout, user *models.User) (*ScoreResult, error)
	ValidateWorkout(workout *models.Workout) error
}

type scoreService struct {
	workoutRepo repository.WorkoutRepository
}

// NewScoreService creates a new ScoreService.
func NewScoreService(workoutRepo repository.WorkoutRepository) ScoreService {
	return &scoreService{workoutRepo: workoutRepo}
}

// ---------------------------------------------------------------------------
// Public Methods
// ---------------------------------------------------------------------------

// ValidateWorkout performs strict input validation and rejects invalid workouts.
func (s *scoreService) ValidateWorkout(workout *models.Workout) error {
	// Empty workout
	if len(workout.Exercises) == 0 {
		return errors.New("workout must contain at least one exercise")
	}

	// Duration validation
	durationMinutes := float64(workout.Duration) / 60.0
	if durationMinutes < 10 {
		return errors.New("workout duration must be at least 10 minutes")
	}

	hasValidExercise := false
	for _, ex := range workout.Exercises {
		// Exercise without sets → will be ignored in scoring, but check limits
		if len(ex.Sets) == 0 {
			continue
		}

		// Sets per exercise limit
		if len(ex.Sets) > 15 {
			return errors.New("maximum 15 sets per exercise allowed")
		}

		for _, set := range ex.Sets {
			// Negative values
			if set.Weight < 0 || set.Reps < 0 {
				return errors.New("negative weight or reps values are not allowed")
			}
			// Unrealistic weight
			if set.Weight > 400 {
				return errors.New("weight cannot exceed 400 kg")
			}
			// Unrealistic reps
			if set.Reps > 50 {
				return errors.New("reps cannot exceed 50 per set")
			}
		}
		hasValidExercise = true
	}

	if !hasValidExercise {
		return errors.New("workout must contain at least one exercise with sets")
	}

	return nil
}

// CalculateWorkoutScore runs the full scoring pipeline including anti-cheat.
func (s *scoreService) CalculateWorkoutScore(workout *models.Workout, user *models.User) (*ScoreResult, error) {
	result := &ScoreResult{
		Flags:     []string{},
		PRsBeaten: []string{},
	}

	// --- 1. Volume Score ---
	volume := s.calculateVolume(workout)
	result.VolumeScore = float64(volume) / 10.0

	// --- 2. Workout Bonus ---
	result.WorkoutBonus = 50.0

	// --- 3. Streak Bonus ---
	newStreak := s.calculateStreak(user)
	result.NewStreak = newStreak
	result.StreakBonus = s.streakBonus(newStreak)

	// --- 4. PR Bonus ---
	prBonus, prsBeaten, err := s.checkPRs(workout, user)
	if err != nil {
		return nil, err
	}
	result.PRBonus = prBonus
	result.PRsBeaten = prsBeaten

	// --- 5. Base Score ---
	result.BaseScore = result.VolumeScore + result.WorkoutBonus + result.StreakBonus + result.PRBonus

	// --- 6. Anti-Cheat Rules ---
	s.applyAntiCheatRules(workout, user, result, volume)

	// --- 7. Trust Score adjustment ---
	if result.Suspicious {
		result.TrustDelta = -10
	} else {
		result.TrustDelta = 2
	}

	// Calculate effective trust score for this workout
	effectiveTrust := user.TrustScore + result.TrustDelta
	if effectiveTrust < 0 {
		effectiveTrust = 0
	}
	if effectiveTrust > 100 {
		effectiveTrust = 100
	}

	result.FinalScore = result.BaseScore * (float64(effectiveTrust) / 100.0)

	// Floor the final score at 0
	if result.FinalScore < 0 {
		result.FinalScore = 0
	}

	return result, nil
}

// ---------------------------------------------------------------------------
// Internal Helpers
// ---------------------------------------------------------------------------

// calculateVolume sums reps × weight across all sets in the workout.
func (s *scoreService) calculateVolume(workout *models.Workout) int {
	total := 0
	for _, ex := range workout.Exercises {
		for _, set := range ex.Sets {
			total += set.Reps * set.Weight
		}
	}
	return total
}

// calculateStreak determines the new streak count based on the user's last workout date.
func (s *scoreService) calculateStreak(user *models.User) int {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	if user.LastWorkoutDate == nil {
		return 1
	}

	lastDate := *user.LastWorkoutDate
	lastDay := time.Date(lastDate.Year(), lastDate.Month(), lastDate.Day(), 0, 0, 0, 0, lastDate.Location())
	diff := today.Sub(lastDay).Hours() / 24

	if diff < 1 {
		// Same day — streak stays the same
		return user.CurrentStreak
	} else if diff < 2 {
		// Consecutive day — increment streak
		return user.CurrentStreak + 1
	}
	// Streak broken — reset to 1
	return 1
}

// streakBonus returns the bonus points for a given streak count.
func (s *scoreService) streakBonus(streak int) float64 {
	if streak >= 7 {
		return 200.0
	}
	if streak >= 3 {
		return 100.0
	}
	return 0.0
}

// checkPRs checks each exercise for a new personal record and returns the total PR bonus.
func (s *scoreService) checkPRs(workout *models.Workout, user *models.User) (float64, []string, error) {
	var totalBonus float64
	var prsBeaten []string

	for _, ex := range workout.Exercises {
		if len(ex.Sets) == 0 || ex.ExerciseName == "" {
			continue
		}

		// Find the max weight in this exercise's sets
		var maxWeight int
		for _, set := range ex.Sets {
			if set.Weight > maxWeight {
				maxWeight = set.Weight
			}
		}

		if maxWeight == 0 {
			continue
		}

		// Look up existing PR
		existingPR, err := s.workoutRepo.GetUserExercisePR(user.ID, ex.ExerciseName)
		if err != nil {
			return 0, nil, err
		}

		if existingPR == nil {
			// First time doing this exercise — this is a PR
			totalBonus += 100.0
			prsBeaten = append(prsBeaten, ex.ExerciseName)
		} else if float64(maxWeight) > existingPR.MaxWeight {
			// Check sudden strength jump (>50% increase)
			increase := (float64(maxWeight) - existingPR.MaxWeight) / existingPR.MaxWeight
			if increase > 0.5 {
				// Suspicious jump — no PR bonus, will be flagged separately
				continue
			}
			totalBonus += 100.0
			prsBeaten = append(prsBeaten, ex.ExerciseName)
		}
	}

	return totalBonus, prsBeaten, nil
}

// applyAntiCheatRules modifies the score result based on anti-cheat checks.
func (s *scoreService) applyAntiCheatRules(workout *models.Workout, user *models.User, result *ScoreResult, volume int) {
	// A. Time Validation (>4 hours suspicious)
	durationHours := float64(workout.Duration) / 3600.0
	if durationHours > 4 {
		result.Suspicious = true
		result.Flags = append(result.Flags, "workout duration exceeds 4 hours")
		result.BaseScore *= 0.5
	}

	// B. Frequency Validation (max 3 per day)
	todayCount, err := s.workoutRepo.CountTodayWorkouts(user.ID, time.Now())
	if err == nil && todayCount >= 3 {
		result.Flags = append(result.Flags, "exceeded maximum 3 workouts per day")
		result.BaseScore = 0
		result.Suspicious = true
	}

	// C. Volume Spike Detection
	recentVolumes, err := s.workoutRepo.GetRecentVolumes(user.ID, 5)
	if err == nil && len(recentVolumes) >= 5 {
		avgVolume := average(recentVolumes)
		if avgVolume > 0 && float64(volume) > 3*avgVolume {
			result.Suspicious = true
			result.Flags = append(result.Flags, "volume spike detected (>3x average of last 5 workouts)")
			result.BaseScore *= 0.5
		}
	}

	// D. Sudden Strength Jump — flag any exercise with >50% PR increase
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
		existingPR, err := s.workoutRepo.GetUserExercisePR(user.ID, ex.ExerciseName)
		if err == nil && existingPR != nil && existingPR.MaxWeight > 0 {
			increase := (float64(maxWeight) - existingPR.MaxWeight) / existingPR.MaxWeight
			if increase > 0.5 {
				result.Suspicious = true
				result.Flags = append(result.Flags, "sudden strength jump detected for "+ex.ExerciseName)
			}
		}
	}

	// E. Location Consistency Check
	if hasLocation(workout) {
		dist := haversine(workout.StartLat, workout.StartLng, workout.EndLat, workout.EndLng)
		if dist > 500 {
			result.Suspicious = true
			result.Flags = append(result.Flags, "location inconsistency detected (>500m between start and end)")
			result.BaseScore *= 0.7
		}
	}
}

// ---------------------------------------------------------------------------
// Utility Functions
// ---------------------------------------------------------------------------

// hasLocation returns true if both start and end coordinates are provided (non-zero).
func hasLocation(workout *models.Workout) bool {
	return workout.StartLat != 0 && workout.StartLng != 0 &&
		workout.EndLat != 0 && workout.EndLng != 0
}

// haversine calculates the distance in meters between two lat/lng coordinates.
func haversine(lat1, lng1, lat2, lng2 float64) float64 {
	const earthRadius = 6371000 // meters
	dLat := degreesToRadians(lat2 - lat1)
	dLng := degreesToRadians(lng2 - lng1)

	a := math.Sin(dLat/2)*math.Sin(dLat/2) +
		math.Cos(degreesToRadians(lat1))*math.Cos(degreesToRadians(lat2))*
			math.Sin(dLng/2)*math.Sin(dLng/2)
	c := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))
	return earthRadius * c
}

func degreesToRadians(deg float64) float64 {
	return deg * math.Pi / 180
}

func average(values []float64) float64 {
	if len(values) == 0 {
		return 0
	}
	sum := 0.0
	for _, v := range values {
		sum += v
	}
	return sum / float64(len(values))
}
