#!/bin/bash

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8080}"
PASSWORD="${PASSWORD:-password123}"
LEGACY_PASSWORD="${LEGACY_PASSWORD:-123}"

parse_json() {
  local path="$1"
  node -e '
    const path = process.argv[1].split(".");
    let data = "";
    process.stdin.on("data", chunk => data += chunk);
    process.stdin.on("end", () => {
      const json = JSON.parse(data || "{}");
      let value = json;
      for (const key of path) value = value?.[key];
      process.stdout.write(value == null ? "" : String(value));
    });
  ' "$path"
}

register_user() {
  local name="$1"
  local email="$2"

  curl -s -X POST "$BASE_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d "{\"name\":\"$name\",\"email\":\"$email\",\"password\":\"$PASSWORD\"}" > /dev/null || true
}

login_user() {
  local email="$1"
  local response
  local token

  response="$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"password\":\"$PASSWORD\"}")"
  token="$(printf '%s' "$response" | parse_json token)"

  if [ -n "$token" ]; then
    printf '%s' "$response"
    return 0
  fi

  curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"password\":\"$LEGACY_PASSWORD\"}"
}

api_post() {
  local token="$1"
  local endpoint="$2"
  local payload="$3"

  curl -s -X POST "$BASE_URL$endpoint" \
    -H "Authorization: Bearer $token" \
    -H "Content-Type: application/json" \
    -d "$payload"
}

seed_workout() {
  local token="$1"
  local payload="$2"

  api_post "$token" "/workouts" "$payload" > /dev/null
}

echo "Seeding GymRank demo users, friendships, workouts, and nearby data..."

register_user "Rohit" "rohit@example.com"
register_user "Arnold Schwarzenegger" "arnold@example.com"
register_user "Ronnie Coleman" "ronnie@example.com"
register_user "Chris Bumstead" "cbum@example.com"
register_user "Anna Lifter" "anna@example.com"

ROHIT_LOGIN="$(login_user "rohit@example.com")"
ARNOLD_LOGIN="$(login_user "arnold@example.com")"
RONNIE_LOGIN="$(login_user "ronnie@example.com")"
CBUM_LOGIN="$(login_user "cbum@example.com")"
ANNA_LOGIN="$(login_user "anna@example.com")"

ROHIT_TOKEN="$(printf '%s' "$ROHIT_LOGIN" | parse_json token)"
ARNOLD_TOKEN="$(printf '%s' "$ARNOLD_LOGIN" | parse_json token)"
RONNIE_TOKEN="$(printf '%s' "$RONNIE_LOGIN" | parse_json token)"
CBUM_TOKEN="$(printf '%s' "$CBUM_LOGIN" | parse_json token)"
ANNA_TOKEN="$(printf '%s' "$ANNA_LOGIN" | parse_json token)"

ROHIT_ID="$(printf '%s' "$ROHIT_LOGIN" | parse_json user.id)"
ARNOLD_ID="$(printf '%s' "$ARNOLD_LOGIN" | parse_json user.id)"
RONNIE_ID="$(printf '%s' "$RONNIE_LOGIN" | parse_json user.id)"
CBUM_ID="$(printf '%s' "$CBUM_LOGIN" | parse_json user.id)"
ANNA_ID="$(printf '%s' "$ANNA_LOGIN" | parse_json user.id)"

api_post "$ROHIT_TOKEN" "/friends/request" "{\"friend_id\":$ARNOLD_ID}" > /dev/null
api_post "$ARNOLD_TOKEN" "/friends/accept" "{\"friend_id\":$ROHIT_ID,\"action\":\"accept\"}" > /dev/null

api_post "$ROHIT_TOKEN" "/friends/request" "{\"friend_id\":$RONNIE_ID}" > /dev/null
api_post "$RONNIE_TOKEN" "/friends/accept" "{\"friend_id\":$ROHIT_ID,\"action\":\"accept\"}" > /dev/null

api_post "$ROHIT_TOKEN" "/friends/request" "{\"friend_id\":$ANNA_ID}" > /dev/null
api_post "$ANNA_TOKEN" "/friends/accept" "{\"friend_id\":$ROHIT_ID,\"action\":\"accept\"}" > /dev/null

api_post "$ROHIT_TOKEN" "/users/location" '{"lat":17.4321,"lon":78.1234}' > /dev/null
api_post "$ARNOLD_TOKEN" "/users/location" '{"lat":17.4350,"lon":78.1200}' > /dev/null
api_post "$RONNIE_TOKEN" "/users/location" '{"lat":17.4400,"lon":78.1280}' > /dev/null
api_post "$CBUM_TOKEN" "/users/location" '{"lat":17.4600,"lon":78.1400}' > /dev/null
api_post "$ANNA_TOKEN" "/users/location" '{"lat":17.4310,"lon":78.1185}' > /dev/null

seed_workout "$ROHIT_TOKEN" '{
  "duration": 2400,
  "exercises": [
    {
      "name": "Bench Press",
      "body_part": "Chest",
      "sets": [
        { "reps": 10, "weight": 70 },
        { "reps": 8, "weight": 80 },
        { "reps": 6, "weight": 90 }
      ]
    },
    {
      "name": "Incline Dumbbell Press",
      "body_part": "Chest",
      "sets": [
        { "reps": 12, "weight": 30 },
        { "reps": 10, "weight": 35 }
      ]
    }
  ]
}'

seed_workout "$ARNOLD_TOKEN" '{
  "duration": 3000,
  "exercises": [
    {
      "name": "Squat",
      "body_part": "Legs",
      "sets": [
        { "reps": 8, "weight": 120 },
        { "reps": 6, "weight": 140 },
        { "reps": 4, "weight": 160 }
      ]
    },
    {
      "name": "Leg Press",
      "body_part": "Legs",
      "sets": [
        { "reps": 12, "weight": 180 },
        { "reps": 10, "weight": 200 }
      ]
    }
  ]
}'

seed_workout "$RONNIE_TOKEN" '{
  "duration": 3300,
  "exercises": [
    {
      "name": "Deadlift",
      "body_part": "Back",
      "sets": [
        { "reps": 6, "weight": 150 },
        { "reps": 5, "weight": 170 },
        { "reps": 3, "weight": 190 }
      ]
    },
    {
      "name": "Barbell Row",
      "body_part": "Back",
      "sets": [
        { "reps": 10, "weight": 90 },
        { "reps": 8, "weight": 100 }
      ]
    }
  ]
}'

seed_workout "$CBUM_TOKEN" '{
  "duration": 2700,
  "exercises": [
    {
      "name": "Lat Pulldown",
      "body_part": "Back",
      "sets": [
        { "reps": 12, "weight": 70 },
        { "reps": 10, "weight": 80 }
      ]
    },
    {
      "name": "Seated Cable Row",
      "body_part": "Back",
      "sets": [
        { "reps": 12, "weight": 60 },
        { "reps": 10, "weight": 70 }
      ]
    }
  ]
}'

seed_workout "$ANNA_TOKEN" '{
  "duration": 2100,
  "exercises": [
    {
      "name": "Hip Thrust",
      "body_part": "Glutes",
      "sets": [
        { "reps": 12, "weight": 80 },
        { "reps": 10, "weight": 90 }
      ]
    },
    {
      "name": "Romanian Deadlift",
      "body_part": "Hamstrings",
      "sets": [
        { "reps": 10, "weight": 70 },
        { "reps": 8, "weight": 80 }
      ]
    }
  ]
}'

echo "Seed completed."
echo "Now open the Expo app and check:"
echo "  - Leaderboard > Global"
echo "  - Leaderboard > Friends"
echo "  - Leaderboard > Nearby"
