package handlers

import (
	"gymrank-backend/services"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

type LeaderboardHandler struct {
	service services.LeaderboardService
}

func NewLeaderboardHandler(s services.LeaderboardService) *LeaderboardHandler {
	return &LeaderboardHandler{service: s}
}

type updateLocationReq struct {
	Lat float64 `json:"lat" binding:"required"`
	Lon float64 `json:"lon" binding:"required"`
}

func (h *LeaderboardHandler) GetLeaderboard(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)

	response, err := h.service.GetGlobalLeaderboard(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch leaderboard"})
		return
	}

	c.JSON(http.StatusOK, response)
}

func (h *LeaderboardHandler) GetFriendsLeaderboard(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)

	response, err := h.service.GetFriendsLeaderboard(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch friends leaderboard"})
		return
	}

	c.JSON(http.StatusOK, response)
}

func (h *LeaderboardHandler) GetNearbyLeaderboard(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)

	lat, err := parseFloatQuery(c, "lat")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid lat query parameter"})
		return
	}

	lon, err := parseFloatQuery(c, "lon")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid lon query parameter"})
		return
	}

	radius, err := parseFloatQuery(c, "radius")
	if err != nil || radius <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid radius query parameter"})
		return
	}

	response, err := h.service.GetNearbyLeaderboard(userID, lat, lon, radius)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch nearby leaderboard"})
		return
	}

	c.JSON(http.StatusOK, response)
}

func (h *LeaderboardHandler) UpdateLocation(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)

	var req updateLocationReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.UpdateUserLocation(userID, req.Lat, req.Lon); err != nil {
		statusCode := http.StatusInternalServerError
		if strings.Contains(err.Error(), "latitude") || strings.Contains(err.Error(), "longitude") {
			statusCode = http.StatusBadRequest
		}
		c.JSON(statusCode, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Location updated"})
}

func parseFloatQuery(c *gin.Context, key string) (float64, error) {
	return strconv.ParseFloat(c.Query(key), 64)
}
