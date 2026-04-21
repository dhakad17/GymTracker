package main

import (
	"fmt"
	"gymrank-backend/config"
	"gymrank-backend/routes"
	"log"
	"os"

	"github.com/joho/godotenv"
)

func main() {
	// 1. Load Environment Variables
	err := godotenv.Load()
	if err != nil {
		log.Println("No .env file found. Proceeding with defaults.")
	}

	// 2. Connect to Database (auto-migrates under the hood)
	config.ConnectDB()

	// 3. Connect to Redis (graceful — leaderboard falls back to DB if unavailable)
	config.ConnectRedis()

	// 4. Setup Routing
	router := routes.SetupRouter()

	// 5. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting Server on port %s", port)
	if err := router.Run(fmt.Sprintf(":%s", port)); err != nil {
		log.Fatal("Server failed to start:", err)
	}
}
