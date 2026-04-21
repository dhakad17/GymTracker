package repository

import (
	"gymrank-backend/models"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type WorkoutRepository interface {
	Create(workout *models.Workout) error
	FindByID(id uint) (*models.Workout, error)
	GetGlobalRankings() ([]map[string]interface{}, error)
	CountTodayWorkouts(userID uint, date time.Time) (int64, error)
	GetRecentVolumes(userID uint, limit int) ([]float64, error)
	GetUserExercisePR(userID uint, exerciseName string) (*models.UserExercisePR, error)
	UpsertUserExercisePR(pr *models.UserExercisePR) error
	ExistsByIdempotencyKey(key string) (bool, error)
}

type workoutRepository struct {
	db *gorm.DB
}

func NewWorkoutRepository(db *gorm.DB) WorkoutRepository {
	return &workoutRepository{db}
}

func (r *workoutRepository) Create(workout *models.Workout) error {
	return r.db.Create(workout).Error
}

func (r *workoutRepository) ExistsByIdempotencyKey(key string) (bool, error) {
	if key == "" {
		return false, nil
	}
	var count int64
	err := r.db.Model(&models.Workout{}).Where("idempotency_key = ?", key).Count(&count).Error
	return count > 0, err
}

func (r *workoutRepository) FindByID(id uint) (*models.Workout, error) {
	var workout models.Workout
	err := r.db.Preload("Exercises").Preload("Exercises.Sets").First(&workout, id).Error
	return &workout, err
}

func (r *workoutRepository) GetGlobalRankings() ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	// Join users and workouts, sum score grouped by user
	err := r.db.Table("users").
		Select("users.id, users.name, COALESCE(SUM(workouts.score), 0) as score").
		Joins("left join workouts on workouts.user_id = users.id").
		Group("users.id").
		Order("score DESC").
		Scan(&results).Error
	return results, err
}

// CountTodayWorkouts returns the number of workouts a user has logged on the given date.
func (r *workoutRepository) CountTodayWorkouts(userID uint, date time.Time) (int64, error) {
	var count int64
	startOfDay := time.Date(date.Year(), date.Month(), date.Day(), 0, 0, 0, 0, date.Location())
	endOfDay := startOfDay.Add(24 * time.Hour)

	err := r.db.Model(&models.Workout{}).
		Where("user_id = ? AND created_at >= ? AND created_at < ?", userID, startOfDay, endOfDay).
		Count(&count).Error
	return count, err
}

// GetRecentVolumes returns the total_weight (volume) for the user's most recent N workouts.
func (r *workoutRepository) GetRecentVolumes(userID uint, limit int) ([]float64, error) {
	var volumes []float64
	err := r.db.Model(&models.Workout{}).
		Where("user_id = ?", userID).
		Order("created_at DESC").
		Limit(limit).
		Pluck("total_weight", &volumes).Error
	return volumes, err
}

// GetUserExercisePR returns the PR record for a user and exercise, or nil if none exists.
func (r *workoutRepository) GetUserExercisePR(userID uint, exerciseName string) (*models.UserExercisePR, error) {
	var pr models.UserExercisePR
	err := r.db.Where("user_id = ? AND exercise_name = ?", userID, exerciseName).First(&pr).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	return &pr, err
}

// UpsertUserExercisePR creates or updates the PR record for a user and exercise.
func (r *workoutRepository) UpsertUserExercisePR(pr *models.UserExercisePR) error {
	return r.db.Clauses(clause.OnConflict{
		Columns:   []clause.Column{{Name: "user_id"}, {Name: "exercise_name"}},
		DoUpdates: clause.AssignmentColumns([]string{"max_weight"}),
	}).Create(pr).Error
}
