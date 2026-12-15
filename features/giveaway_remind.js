const schedule = require('node-schedule');

const rule = new schedule.RecurrenceRule();

rule.dayOfWeek = 5;
rule.hour = 10;
rule.minute = 0;
rule.tz = 'Etc/UTC'; // Norge er UTC+2

const channelId = '792094533986287627';

module.exports = client => {
    schedule.scheduleJob(rule, async () => {
        const staff = await client.channels.fetch(channelId);
        const message = "It's time to start a new giveaway :)";

        staff.send(message);
    });
};
