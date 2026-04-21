package repository

import (
	"gymrank-backend/models"
	"gorm.io/gorm"
)

type PostRepository interface {
	Create(post *models.Post) error
	GetFeed(friendIDs []uint) ([]*models.Post, error)
	CreateLike(like *models.Like) error
	CreateComment(comment *models.Comment) error
}

type postRepository struct {
	db *gorm.DB
}

func NewPostRepository(db *gorm.DB) PostRepository {
	return &postRepository{db}
}

func (r *postRepository) Create(post *models.Post) error {
	return r.db.Create(post).Error
}

func (r *postRepository) GetFeed(friendIDs []uint) ([]*models.Post, error) {
	var posts []*models.Post
	if len(friendIDs) == 0 {
		return posts, nil
	}
	err := r.db.Preload("User").Preload("Workout").Preload("Likes").Preload("Comments").
		Where("user_id IN ?", friendIDs).
		Order("created_at desc").
		Find(&posts).Error
	return posts, err
}

func (r *postRepository) CreateLike(like *models.Like) error {
	return r.db.Create(like).Error
}

func (r *postRepository) CreateComment(comment *models.Comment) error {
	return r.db.Create(comment).Error
}
