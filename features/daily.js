const schedule = require('node-schedule');
const dailySchema = require('../models/daily');
const weeklySchema = require('../models/weekly');

const rule = new schedule.RecurrenceRule();
rule.hour = 0;
rule.minute = 0;
rule.tz = 'Etc/UTC';

module.exports = client => {
    schedule.scheduleJob(rule, async () => {
        const results = await dailySchema.find();

        for (const r of results) {
            const { userId } = r;

            await dailySchema.updateOne({ userId }, { claimed: false });
        }

        if (new Date().getDay() === 4) {
            const weeklyResults = await weeklySchema.find();

            for (const r of weeklyResults) {
                const { userId } = r;

                await weeklySchema.updateOne({ userId }, { claimed: false });
            }
        }
    });
};
