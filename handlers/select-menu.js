const path = require('node:path');
const fs = require('node:fs');

module.exports = client => {
    const selectMenuPath = path.join(__dirname, '..', 'interactions', 'select-menu');
    const selectMenuFiles = fs.readdirSync(selectMenuPath);

    for (const file of selectMenuFiles) {
        const filePath = path.join(selectMenuPath, file);
        const selectMenu = require(filePath);

        if (selectMenu.id) {
            client.select.set(selectMenu.id, selectMenu);
        } else {
            console.log(`An error occurred while loading a select menu: ${file}`);
            continue;
        }
        delete require.cache[require.resolve(filePath)];
    }
    console.log('Loaded select menus');
};
