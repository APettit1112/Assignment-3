const fs = require('fs');
const path = require('path');
const { healthMetricsCounter } = require('../healthReader');

describe('healthMetricsCounter', () => {
  test('counts entries from health-metrics.json and logs total', async () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    await expect(healthMetricsCounter(path.join(__dirname, '..', 'data', 'health-metrics.json'))).resolves.toBe(8);
    expect(spy).toHaveBeenCalledWith('Total health entries: 8');
    spy.mockRestore();
  });

  test('throws when file is missing', async () => {
    await expect(healthMetricsCounter(path.join(__dirname, '..', 'data', 'does-not-exist.json'))).rejects.toThrow();
  });

  test('throws when JSON is invalid', async () => {
    const invalidPath = path.join(__dirname, '..', 'data', 'invalid-health.json');
    fs.writeFileSync(invalidPath, '{ invalid json');
    await expect(healthMetricsCounter(invalidPath)).rejects.toThrow('Invalid JSON file');
    fs.unlinkSync(invalidPath);
  });
});
