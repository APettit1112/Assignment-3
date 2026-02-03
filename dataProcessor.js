require('dotenv').config();
const path = require('path');
const { healthMetricsCounter } = require('./healthReader');
const { processWorkouts } = require('./workoutReader');

async function main() {
  const userName = process.env.USER_NAME || 'Unknown User';
  const weeklyGoal = Number(process.env.WEEKLY_GOAL);

  if (!process.env.USER_NAME) {
    console.warn('Warning: USER_NAME not set in .env');
  }
  if (!process.env.WEEKLY_GOAL || Number.isNaN(weeklyGoal)) {
    console.warn('Warning: WEEKLY_GOAL not set or invalid in .env');
  }

  try {
    const healthFile = path.join(__dirname, 'data', 'health-metrics.json');
    const workoutsFile = path.join(__dirname, 'data', 'workouts.csv');

    const healthCount = await healthMetricsCounter(healthFile);
    const { totalWorkouts, totalMinutes } = await processWorkouts(workoutsFile);

    console.log('--- Summary ---');
    console.log(`User: ${userName}`);
    if (!Number.isNaN(weeklyGoal)) {
      console.log(`Weekly goal: ${weeklyGoal} minutes`);
      const remaining = Math.max(0, weeklyGoal - totalMinutes);
      console.log(`Minutes completed this week: ${totalMinutes}`);
      console.log(`Minutes remaining to goal: ${remaining}`);

      if (totalMinutes >= weeklyGoal) {
        console.log('Great job! You have met or exceeded your weekly goal.');
      } else {
        console.log(`Keep going! You need ${remaining} more minutes to reach your weekly goal.`);
      }
    } else {
      console.log(`Total workout minutes: ${totalMinutes}`);
    }
    console.log(`Total health entries: ${healthCount}`);
    console.log(`Total workouts: ${totalWorkouts}`);
  } catch (err) {
    console.error(`Processing failed: ${err.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { main };
