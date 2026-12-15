const path = require('node:path');
const fs = require('node:fs');

module.exports = client => {
    const modalPath = path.join(__dirname, '..', 'interactions', 'modals');
    const modalFiles = fs.readdirSync(modalPath);

    for (const file of modalFiles) {
        const filePath = path.join(modalPath, file);
        const modal = require(filePath);

        if (modal.id) {
            client.modal.set(modal.id, modal);
        } else {
            console.log(`An error occurred while loading a modal: ${file}`);
            continue;
        }
        delete require.cache[require.resolve(filePath)];
    }
    console.log('Loaded modals');
};
