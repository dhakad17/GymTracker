package handlers

import (
	"gymrank-backend/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

type FriendHandler struct {
	service services.FriendService
}

func NewFriendHandler(s services.FriendService) *FriendHandler {
	return &FriendHandler{s}
}

type friendReq struct {
	FriendID uint `json:"friend_id" binding:"required"`
}

func (h *FriendHandler) RequestFriend(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)
	var req friendReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.SendRequest(userID, req.FriendID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to send request"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Request sent"})
}

type acceptReq struct {
	FriendID uint   `json:"friend_id" binding:"required"`
	Action   string `json:"action"` // "accept" or "reject"
}

func (h *FriendHandler) AcceptFriend(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)
	var req acceptReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Action == "reject" {
		if err := h.service.RejectRequest(userID, req.FriendID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reject request"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Request rejected"})
		return
	}

	if err := h.service.AcceptRequest(userID, req.FriendID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to accept request"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Friend added"})
}

func (h *FriendHandler) ListFriends(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)
	friends, err := h.service.ListFriends(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load friends"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"friends": friends})
}

func (h *FriendHandler) ListRequests(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)
	reqs, err := h.service.ListPendingRequests(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load requests"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}
