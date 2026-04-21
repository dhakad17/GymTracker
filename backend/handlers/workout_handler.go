package handlers

import (
	"gymrank-backend/models"
	"gymrank-backend/services"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

type WorkoutHandler struct {
	service services.WorkoutService
}

func NewWorkoutHandler(s services.WorkoutService) *WorkoutHandler {
	return &WorkoutHandler{s}
}

func (h *WorkoutHandler) CreateWorkout(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)

	var workout models.Workout
	if err := c.ShouldBindJSON(&workout); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := h.service.SaveWorkout(&workout, userID)
	if err != nil {
		errMsg := err.Error()

		// Validation errors → 400
		if strings.HasPrefix(errMsg, "validation:") {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": strings.TrimPrefix(errMsg, "validation: "),
			})
			return
		}

		// Duplicate errors → 409 Conflict
		if strings.HasPrefix(errMsg, "duplicate:") {
			c.JSON(http.StatusConflict, gin.H{
				"error": strings.TrimPrefix(errMsg, "duplicate: "),
			})
			return
		}

		// Other errors → 500
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save workout"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"workout": workout,
		"score":   result,
	})
}

func (h *WorkoutHandler) GetWorkout(c *gin.Context) {
	idStr := c.Param("id")
	id, _ := strconv.Atoi(idStr)

	workout, err := h.service.GetWorkout(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Workout not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"workout": workout})
}
