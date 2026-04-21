package repository

import (
	"gorm.io/gorm"
	"gymrank-backend/models"
)

type UserRepository interface {
	Create(user *models.User) error
	FindByEmail(email string) (*models.User, error)
	FindByID(id uint) (*models.User, error)
	FindByIDs(ids []uint) ([]*models.User, error)
	SearchUsers(query string, excludeID uint) ([]*models.User, error)
	UpdateUser(user *models.User) error
}

type userRepository struct {
	db *gorm.DB
}

func NewUserRepository(db *gorm.DB) UserRepository {
	return &userRepository{db}
}

func (r *userRepository) Create(user *models.User) error {
	return r.db.Create(user).Error
}

func (r *userRepository) FindByEmail(email string) (*models.User, error) {
	var user models.User
	err := r.db.Where("email = ?", email).First(&user).Error
	return &user, err
}

func (r *userRepository) FindByID(id uint) (*models.User, error) {
	var user models.User
	err := r.db.First(&user, id).Error
	return &user, err
}

func (r *userRepository) FindByIDs(ids []uint) ([]*models.User, error) {
	if len(ids) == 0 {
		return []*models.User{}, nil
	}

	var users []*models.User
	err := r.db.Where("id IN ?", ids).Find(&users).Error
	return users, err
}

func (r *userRepository) SearchUsers(query string, excludeID uint) ([]*models.User, error) {
	var users []*models.User
	dbQuery := r.db.Where("id != ?", excludeID)
	if query != "" {
		dbQuery = dbQuery.Where("name LIKE ? OR email LIKE ?", "%"+query+"%", "%"+query+"%")
	}
	err := dbQuery.Find(&users).Error
	return users, err
}

// UpdateUser saves changes to trust_score, current_streak, last_workout_date, etc.
func (r *userRepository) UpdateUser(user *models.User) error {
	return r.db.Save(user).Error
}
