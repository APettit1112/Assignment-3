const fs = require('fs');
const csv = require('csv-parser');

/**
 * Reads a CSV file of workouts and returns counts and total minutes.
 * - Logs clear messages for users
 * - Uses a basic for loop to calculate total minutes
 */
function processWorkouts(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];

    // Create read stream and handle file read errors
    const stream = fs.createReadStream(filePath)
      .on('error', (err) => {
        if (err.code === 'ENOENT') {
          return reject(new Error(`File not found: ${filePath}`));
        }
        return reject(new Error(`Unable to read file: ${err.message}`));
      })
      .pipe(csv())
      .on('data', (data) => {
        rows.push(data);
      })
      .on('error', (err) => {
        // csv-parser errors land here
        return reject(new Error(`Error parsing CSV file: ${err.message}`));
      })
      .on('end', () => {
        try {
          // Count workouts
          const totalWorkouts = rows.length;

          // Sum minutes using a basic for loop
          let totalMinutes = 0;
          for (let i = 0; i < rows.length; i++) {
            const durationStr = rows[i].duration;
            const minutes = Number(durationStr);
            if (Number.isFinite(minutes)) {
              totalMinutes += minutes;
            } else {
              // Clear message for invalid duration values
              console.error(`Warning: invalid duration on row ${i + 1}: ${durationStr}`);
            }
          }

          console.log(`Total workouts: ${totalWorkouts}`);
          console.log(`Total workout minutes: ${totalMinutes}`);
          resolve({ totalWorkouts, totalMinutes });
        } catch (e) {
          reject(new Error(`Unexpected processing error: ${e.message}`));
        }
      });
  });
}

module.exports = { processWorkouts };

// CLI support
if (require.main === module) {
  const fileArg = process.argv[2] || './data/workouts.csv';
  processWorkouts(fileArg).catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  });
}
