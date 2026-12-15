const path = require('node:path');
const mongo = require('../util/mongo');

module.exports = {
    name: 'clientReady',
    once: true,
    async execute(client) {
        client.user.setPresence({ activities: [{ name: 'with commands' }], status: 'online' });
        console.log(`Logged in as ${client.user.username}!`);

        try {
            await mongo();
            console.log('Connected to database!');

            const handlersPath = path.join(__dirname, '..', 'handlers');
            const featuresPath = path.join(handlersPath, 'features.js');
            const features = require(featuresPath);

            features(client);
        } catch (error) {
            console.error(`Error while connecting to database - ${error}`);
        }
    }
};
