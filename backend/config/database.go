package config

import (
	"log"
	"os"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gymrank-backend/models"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := os.Getenv("DB_DSN")
	if dsn == "" {
		dsn = "root:root@tcp(127.0.0.1:3306)/gymrank?parseTime=true&loc=Local"
	}

	database, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	err = database.AutoMigrate(
		&models.User{},
		&models.Friend{},
		&models.Workout{},
		&models.WorkoutExercise{},
		&models.WorkoutSet{},
		&models.Post{},
		&models.Like{},
		&models.Comment{},
		&models.UserExercisePR{},
	)
	if err != nil {
		log.Fatal("Failed to auto migrate database schemas:", err)
	}

	DB = database
	log.Println("Database connection established and migrated successfully.")
}
