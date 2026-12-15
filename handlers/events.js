const path = require('node:path');
const fs = require('node:fs');

module.exports = client => {
    const eventsPath = path.join(__dirname, '..', 'events');
    const eventFiles = fs.readdirSync(eventsPath);

    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        const event = require(filePath);

        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args));
        } else {
            client.on(event.name, (...args) => event.execute(...args));
        }

        delete require.cache[require.resolve(filePath)];
    }

    console.log(`Listening to ${eventFiles.length} events`);
};
