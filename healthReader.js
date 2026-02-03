const fs = require('fs');

async function healthMetricsCounter(filePath) {
  try {
    // Read file asynchronously using fs.readFile (callback wrapped in a Promise)
    const data = await new Promise((resolve, reject) => {
      fs.readFile(filePath, 'utf-8', (err, contents) => {
        if (err) return reject(err);
        resolve(contents);
      });
    });

    // Parse JSON with error handling
    let parsed;
    try {
      parsed = JSON.parse(data);
    } catch (e) {
      throw new Error('Invalid JSON file');
    }

    // Support either a top-level array or an object with a `metrics` array
    let totalEntries;
    if (Array.isArray(parsed)) {
      totalEntries = parsed.length;
    } else if (parsed && Array.isArray(parsed.metrics)) {
      totalEntries = parsed.metrics.length;
    } else {
      throw new Error('Health data is not in the expected format');
    }

    console.log(`Total health entries: ${totalEntries}`);
    return totalEntries;
  } catch (error) {
    console.error('Error reading health data:', error.message);
    throw error; // re-throw so callers can handle in tests
  }
}

module.exports = { healthMetricsCounter };

// CLI usage: node healthReader.js [path]
// Example: node healthReader.js ./data/health-metrics.json
// Output: Total health entries: 8
if (require.main === module) {
  const fileArg = process.argv[2] || './data/health-metrics.json';
  healthMetricsCounter(fileArg).catch(() => {
    // Exit with non-zero code when an error occurs
    process.exitCode = 1;
  });
}
