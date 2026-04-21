package services

import (
	"gymrank-backend/models"
	"gymrank-backend/repository"
)

type FriendService interface {
	SendRequest(userID, friendID uint) error
	AcceptRequest(userID, friendID uint) error
	RejectRequest(userID, friendID uint) error
	ListFriends(userID uint) ([]*models.User, error)
	ListPendingRequests(userID uint) ([]*models.Friend, error)
}

type friendService struct {
	repo repository.FriendRepository
}

func NewFriendService(repo repository.FriendRepository) FriendService {
	return &friendService{repo}
}

func (s *friendService) SendRequest(userID, friendID uint) error {
	friend := &models.Friend{
		UserID:   userID,
		FriendID: friendID,
		Status:   "PENDING",
	}
	return s.repo.CreateRequest(friend)
}

func (s *friendService) AcceptRequest(userID, friendID uint) error {
	return s.repo.AcceptRequest(userID, friendID)
}

func (s *friendService) ListFriends(userID uint) ([]*models.User, error) {
	return s.repo.GetFriends(userID)
}

func (s *friendService) ListPendingRequests(userID uint) ([]*models.Friend, error) {
	return s.repo.GetPendingRequests(userID)
}

func (s *friendService) RejectRequest(userID, friendID uint) error {
	return s.repo.RejectRequest(userID, friendID)
}
