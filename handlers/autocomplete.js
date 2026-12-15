const path = require('node:path');
const fs = require('node:fs');

module.exports = client => {
    const autocompletePath = path.join(__dirname, '..', 'interactions', 'autocomplete');
    const autocompleteFiles = fs.readdirSync(autocompletePath);

    for (const file of autocompleteFiles) {
        const filePath = path.join(autocompletePath, file);
        const autocomplete = require(filePath);

        if (autocomplete.name) {
            client.autocomplete.set(autocomplete.name, autocomplete);
        } else {
            console.log(`An error occurred while loading an autocomplete: ${file}`);
            continue;
        }
        delete require.cache[require.resolve(filePath)];
    }
    console.log('Loaded autocompletes');
};
