package repository

import (
	"gymrank-backend/models"
	"gorm.io/gorm"
)

type FriendRepository interface {
	CreateRequest(friend *models.Friend) error
	AcceptRequest(userID, friendID uint) error
	RejectRequest(userID, friendID uint) error
	GetFriends(userID uint) ([]*models.User, error)
	GetPendingRequests(userID uint) ([]*models.Friend, error)
}

type friendRepository struct {
	db *gorm.DB
}

func NewFriendRepository(db *gorm.DB) FriendRepository {
	return &friendRepository{db}
}

func (r *friendRepository) CreateRequest(friend *models.Friend) error {
	return r.db.Create(friend).Error
}

func (r *friendRepository) AcceptRequest(userID, friendID uint) error {
	// The pending request exists where user_id = friendID and friend_id = userID
	return r.db.Model(&models.Friend{}).
		Where("user_id = ? AND friend_id = ?", friendID, userID).
		Update("status", "ACCEPTED").Error
}

func (r *friendRepository) GetFriends(userID uint) ([]*models.User, error) {
	var friends []*models.User
	err := r.db.Raw(`
		SELECT u.* FROM users u
		JOIN friends f ON (u.id = f.friend_id AND f.user_id = ?) OR (u.id = f.user_id AND f.friend_id = ?)
		WHERE f.status = 'ACCEPTED' AND u.id != ?
	`, userID, userID, userID).Scan(&friends).Error
	return friends, err
}

func (r *friendRepository) GetPendingRequests(userID uint) ([]*models.Friend, error) {
	var pending []*models.Friend
	err := r.db.Where("friend_id = ? AND status = 'PENDING'", userID).Find(&pending).Error
	return pending, err
}

func (r *friendRepository) RejectRequest(userID, friendID uint) error {
	return r.db.Where("user_id = ? AND friend_id = ? AND status = 'PENDING'", friendID, userID).
		Delete(&models.Friend{}).Error
}
