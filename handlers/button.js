const path = require('node:path');
const fs = require('node:fs');

module.exports = client => {
    const buttonPath = path.join(__dirname, '..', 'interactions', 'button');
    const buttonFiles = fs.readdirSync(buttonPath);

    for (const file of buttonFiles) {
        const filePath = path.join(buttonPath, file);
        const button = require(filePath);

        if (button.id) {
            let id = button.id;
            if (id.includes('_')) {
                id = id.split('_')[0];
            }
            client.button.set(id, button);
        } else {
            console.log(`An error occurred while loading a button: ${file}`);
            continue;
        }
        delete require.cache[require.resolve(filePath)];
    }
    console.log('Loaded buttons');
};
