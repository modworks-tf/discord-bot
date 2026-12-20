const schedule = require('node-schedule');
const remindSchema = require('../models/remind');

module.exports = client => {
    schedule.scheduleJob('*/30 * * * * *', async () => {
        for (const r of await remindSchema.find()) {
            if (r.time <= Date.now()) {
                try {
                    const user = await client.users.fetch(r.userId, false);
                    await user.send(`${user}, you are reminded: \`${r.title}\``);
                } catch (error) {
                    console.error(error);
                }

                await r.deleteOne();
            }
        }
    });
};
