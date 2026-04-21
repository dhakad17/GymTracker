/**
 * Mock data for the GymRank application.
 * Replace with real API data when backend is ready.
 */

// Current user profile data
export const currentUser = {
  id: 1,
  name: 'Rohit',
  username: '@rohit_lifts',
  avatar: null,
  totalWorkouts: 45,
  currentStreak: 5,
  totalScore: 5400,
  rank: 1,
};

// Last workout summary
export const lastWorkout = {
  date: '2026-04-18',
  exercises: [
    { name: 'Bench Press', weight: 80, unit: 'kg' },
    { name: 'Squat', weight: 100, unit: 'kg' },
  ],
};

// Available exercises for the workout form
export const exerciseOptions = [
  { id: 1, label: 'Bench Press', value: 'bench_press' },
  { id: 2, label: 'Squat', value: 'squat' },
  { id: 3, label: 'Deadlift', value: 'deadlift' },
  { id: 4, label: 'Overhead Press', value: 'overhead_press' },
  { id: 5, label: 'Barbell Row', value: 'barbell_row' },
];

export const bodyPartsList = ['Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps'];

export const exercisesByBodyPart = {
  Chest: [
    { id: 101, label: 'Bench Press', value: 'bench_press' },
    { id: 102, label: 'Incline Press', value: 'incline_press' },
    { id: 103, label: 'Chest Fly', value: 'chest_fly' },
  ],
  Back: [
    { id: 201, label: 'Pull Up', value: 'pull_up' },
    { id: 202, label: 'Barbell Row', value: 'barbell_row' },
    { id: 203, label: 'Lat Pulldown', value: 'lat_pulldown' },
  ],
  Legs: [
    { id: 301, label: 'Squat', value: 'squat' },
    { id: 302, label: 'Leg Press', value: 'leg_press' },
    { id: 303, label: 'Romanian Deadlift', value: 'romanian_deadlift' },
  ],
  Shoulders: [
    { id: 401, label: 'Overhead Press', value: 'overhead_press' },
    { id: 402, label: 'Lateral Raise', value: 'lateral_raise' },
    { id: 403, label: 'Front Raise', value: 'front_raise' },
  ],
  Biceps: [
    { id: 501, label: 'Barbell Curl', value: 'barbell_curl' },
    { id: 502, label: 'Dumbbell Curl', value: 'dumbbell_curl' },
    { id: 503, label: 'Hammer Curl', value: 'hammer_curl' },
  ],
  Triceps: [
    { id: 601, label: 'Tricep Pushdown', value: 'tricep_pushdown' },
    { id: 602, label: 'Skull Crushers', value: 'skull_crushers' },
    { id: 603, label: 'Overhead Extension', value: 'overhead_extension' },
  ]
};

// Leaderboard data
export const leaderboardData = [
  { id: 1, name: 'Rohit', score: 5400, isCurrentUser: true },
  { id: 2, name: 'Aman', score: 5200, isCurrentUser: false },
  { id: 3, name: 'Rahul', score: 4800, isCurrentUser: false },
  { id: 4, name: 'Vikas', score: 4500, isCurrentUser: false },
  { id: 5, name: 'Arjun', score: 4200, isCurrentUser: false },
  { id: 6, name: 'Karan', score: 3900, isCurrentUser: false },
  { id: 7, name: 'Nikhil', score: 3600, isCurrentUser: false },
  { id: 8, name: 'Suresh', score: 3400, isCurrentUser: false },
];

// Personal records
export const personalRecords = [
  { exercise: 'Bench Press', weight: 90, unit: 'kg' },
  { exercise: 'Squat', weight: 120, unit: 'kg' },
  { exercise: 'Deadlift', weight: 140, unit: 'kg' },
];

// Weekly progress mock data (for graph placeholder)
export const weeklyProgress = [
  { day: 'Mon', score: 800 },
  { day: 'Tue', score: 920 },
  { day: 'Wed', score: 750 },
  { day: 'Thu', score: 1100 },
  { day: 'Fri', score: 980 },
  { day: 'Sat', score: 0 },
  { day: 'Sun', score: 850 },
];

// Initial mock feed posts
export const initialPosts = [
  {
    id: 1,
    user: "Rohit",
    duration: 60,
    exercises: 3,
    totalWeight: 5400,
    highlight: "Bench Press - 80kg x 10",
    likes: 12,
    comments: 3,
    image: null,
    timestamp: "Today, 7:30 AM"
  },
  {
    id: 2,
    user: "Aman",
    duration: 45,
    exercises: 4,
    totalWeight: 4200,
    highlight: "Squat - 100kg x 8",
    likes: 8,
    comments: 1,
    image: null,
    timestamp: "Yesterday, 6:00 PM"
  }
];

// Friends Data
export const acceptedFriends = [
  { id: 2, name: 'Aman', username: '@aman_lifts', avatar: null },
  { id: 3, name: 'Rahul', username: '@rahul_fit', avatar: null },
];

export const pendingRequests = [
  { id: 4, name: 'Vikas', username: '@vikas_gym', avatar: null },
];

export const searchUsersList = [
  { id: 5, name: 'Arjun', username: '@arjun_strong', status: 'add', avatar: null },
  { id: 6, name: 'Karan', username: '@karan_power', status: 'requested', avatar: null },
  { id: 2, name: 'Aman', username: '@aman_lifts', status: 'friends', avatar: null },
];
