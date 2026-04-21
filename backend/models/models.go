package models

import "time"

type User struct {
	ID              uint       `gorm:"primaryKey" json:"id"`
	Name            string     `json:"name"`
	Email           string     `gorm:"type:varchar(255);uniqueIndex" json:"email"`
	Password        string     `json:"-"`
	TrustScore      int        `gorm:"default:100" json:"trust_score"`
	CurrentStreak   int        `gorm:"default:0" json:"current_streak"`
	LastWorkoutDate *time.Time `json:"last_workout_date"`
	CreatedAt       time.Time  `json:"created_at"`
}

type Friend struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `json:"user_id"`
	FriendID  uint      `json:"friend_id"`
	Status    string    `json:"status"` // PENDING, ACCEPTED
	CreatedAt time.Time `json:"created_at"`
}

type Workout struct {
	ID          uint              `gorm:"primaryKey" json:"id"`
	UserID      uint              `json:"user_id"`
	Duration    int               `json:"duration"` // seconds
	TotalWeight int               `json:"total_weight"`
	Score       float64           `json:"score"`
	StartLat    float64           `json:"start_lat"`
	StartLng    float64           `json:"start_lng"`
	EndLat      float64           `json:"end_lat"`
	EndLng         float64           `json:"end_lng"`
	IdempotencyKey string            `gorm:"type:varchar(255);uniqueIndex" json:"idempotency_key"`
	Exercises      []WorkoutExercise `json:"exercises" gorm:"foreignKey:WorkoutID"`
	CreatedAt      time.Time         `json:"created_at"`
}

type WorkoutExercise struct {
	ID           uint         `gorm:"primaryKey" json:"id"`
	WorkoutID    uint         `json:"workout_id"`
	ExerciseName string       `json:"name"`
	BodyPart     string       `json:"body_part"`
	Sets         []WorkoutSet `json:"sets" gorm:"foreignKey:ExerciseID"`
}

type WorkoutSet struct {
	ID         uint `gorm:"primaryKey" json:"id"`
	ExerciseID uint `json:"exercise_id"`
	Reps       int  `json:"reps"`
	Weight     int  `json:"weight"`
}

// UserExercisePR tracks the personal record (max weight) per exercise per user.
type UserExercisePR struct {
	ID           uint    `gorm:"primaryKey" json:"id"`
	UserID       uint    `gorm:"uniqueIndex:idx_user_exercise" json:"user_id"`
	ExerciseName string  `gorm:"type:varchar(255);uniqueIndex:idx_user_exercise" json:"exercise_name"`
	MaxWeight    float64 `json:"max_weight"`
}

type Post struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `json:"user_id"`
	User      User      `json:"user" gorm:"foreignKey:UserID"`
	WorkoutID uint      `json:"workout_id"`
	Workout   Workout   `json:"workout" gorm:"foreignKey:WorkoutID"`
	ImageURL  string    `json:"image_url"`
	Likes     []Like    `json:"likes" gorm:"foreignKey:PostID"`
	Comments  []Comment `json:"comments" gorm:"foreignKey:PostID"`
	CreatedAt time.Time `json:"created_at"`
}

type Like struct {
	ID     uint `gorm:"primaryKey" json:"id"`
	UserID uint `json:"user_id"`
	PostID uint `json:"post_id"`
}

type Comment struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `json:"user_id"`
	User      User      `json:"user" gorm:"foreignKey:UserID"`
	PostID    uint      `json:"post_id"`
	Text      string    `json:"text"`
	CreatedAt time.Time `json:"created_at"`
}
