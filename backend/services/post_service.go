package services

import (
	"gymrank-backend/models"
	"gymrank-backend/repository"
)

type PostService interface {
	CreatePost(post *models.Post) error
	GetFeed(userID uint) ([]*models.Post, error)
	LikePost(userID, postID uint) error
	CommentPost(userID, postID uint, text string) error
}

type postService struct {
	postRepo   repository.PostRepository
	friendRepo repository.FriendRepository
}

func NewPostService(pr repository.PostRepository, fr repository.FriendRepository) PostService {
	return &postService{pr, fr}
}

func (s *postService) CreatePost(post *models.Post) error {
	return s.postRepo.Create(post)
}

func (s *postService) GetFeed(userID uint) ([]*models.Post, error) {
	friends, err := s.friendRepo.GetFriends(userID)
	if err != nil {
		return nil, err
	}

	friendIDs := []uint{userID} // include own posts
	for _, f := range friends {
		friendIDs = append(friendIDs, f.ID)
	}

	return s.postRepo.GetFeed(friendIDs)
}

func (s *postService) LikePost(userID, postID uint) error {
	return s.postRepo.CreateLike(&models.Like{
		UserID: userID,
		PostID: postID,
	})
}

func (s *postService) CommentPost(userID, postID uint, text string) error {
	return s.postRepo.CreateComment(&models.Comment{
		UserID: userID,
		PostID: postID,
		Text:   text,
	})
}
