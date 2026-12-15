const path = require('node:path');
const fs = require('node:fs');

module.exports = client => {
    const featuresPath = path.join(__dirname, '..', 'features');
    const featureFiles = fs.readdirSync(featuresPath);

    for (const file of featureFiles) {
        const filePath = path.join(featuresPath, file);
        const feature = require(filePath);

        feature(client);
        delete require.cache[require.resolve(filePath)];
    }

    console.log(`Registered ${featureFiles.length} features`);
};
