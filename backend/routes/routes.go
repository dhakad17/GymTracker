package routes

import (
	"gymrank-backend/config"
	"gymrank-backend/handlers"
	"gymrank-backend/middleware"
	"gymrank-backend/repository"
	"gymrank-backend/services"

	"github.com/gin-gonic/gin"
)

func SetupRouter() *gin.Engine {
	router := gin.Default()

	// Init Repos
	userRepo := repository.NewUserRepository(config.DB)
	friendRepo := repository.NewFriendRepository(config.DB)
	workoutRepo := repository.NewWorkoutRepository(config.DB)
	postRepo := repository.NewPostRepository(config.DB)
	redisRepo := repository.NewRedisRepository(config.RedisClient)

	// Init Services
	authService := services.NewAuthService(userRepo)
	friendService := services.NewFriendService(friendRepo)

	// Score service (needs workout repo for PR lookups, volume history)
	scoreService := services.NewScoreService(workoutRepo)

	// Workout service (needs repos, score service, and Redis client)
	workoutService := services.NewWorkoutService(workoutRepo, userRepo, scoreService, redisRepo)

	postService := services.NewPostService(postRepo, friendRepo)
	leaderboardService := services.NewLeaderboardService(redisRepo, userRepo, friendRepo, workoutRepo)

	// Init Handlers
	authHandler := handlers.NewAuthHandler(authService)
	friendHandler := handlers.NewFriendHandler(friendService)
	workoutHandler := handlers.NewWorkoutHandler(workoutService)
	postHandler := handlers.NewPostHandler(postService)
	leaderboardHandler := handlers.NewLeaderboardHandler(leaderboardService)

	// Public Routes
	auth := router.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
	}

	// Protected Routes
	api := router.Group("/")
	api.Use(middleware.JWTAuthMiddleware())
	{
		// Users
		api.GET("/users", authHandler.SearchUsers)

		// Friends
		api.POST("/friends/request", friendHandler.RequestFriend)
		api.POST("/friends/accept", friendHandler.AcceptFriend)
		api.GET("/friends", friendHandler.ListFriends)
		api.GET("/friends/requests", friendHandler.ListRequests)

		// Workouts
		api.POST("/workouts", workoutHandler.CreateWorkout)
		api.GET("/workouts/:id", workoutHandler.GetWorkout)

		// Leaderboard
		api.GET("/leaderboard", leaderboardHandler.GetLeaderboard)
		api.GET("/leaderboard/friends", leaderboardHandler.GetFriendsLeaderboard)
		api.GET("/leaderboard/nearby", leaderboardHandler.GetNearbyLeaderboard)

		// User location
		api.POST("/users/location", leaderboardHandler.UpdateLocation)

		// Feed / Posts
		api.POST("/posts", postHandler.CreatePost)
		api.GET("/feed", postHandler.GetFeed)
		api.POST("/posts/:id/like", postHandler.LikePost)
		api.POST("/posts/:id/comment", postHandler.CommentPost)
	}

	return router
}
