const fs = require('fs');
const path = require('path');
const { processWorkouts } = require('../workoutReader');

describe('processWorkouts', () => {
  test('counts workouts and sums minutes from CSV and logs totals', async () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const file = path.join(__dirname, '..', 'data', 'workouts.csv');

    await expect(processWorkouts(file)).resolves.toEqual({ totalWorkouts: 10, totalMinutes: 330 });
    expect(spy).toHaveBeenCalledWith('Total workouts: 10');
    expect(spy).toHaveBeenCalledWith('Total workout minutes: 330');
    spy.mockRestore();
  });

  test('rejects with clear message when file is missing', async () => {
    const missing = path.join(__dirname, '..', 'data', 'nope.csv');
    await expect(processWorkouts(missing)).rejects.toThrow('File not found');
  });

  test('rejects with clear message when CSV is corrupted', async () => {
    const corruptPath = path.join(__dirname, '..', 'data', 'corrupt.csv');
    // Create a malformed CSV (unmatched quote) to trigger parse error
    fs.writeFileSync(corruptPath, 'date,exercise,duration\n2024-01-01,"Running,30\n');

    await expect(processWorkouts(corruptPath)).rejects.toThrow('Error parsing CSV file');

    fs.unlinkSync(corruptPath);
  });
});