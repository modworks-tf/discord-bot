// Beregn Levenshtein-avstanden mellom to strenger
function levenshtein(a, b) {
    const an = a.length;
    const bn = b.length;
    if (an === 0) return bn;
    if (bn === 0) return an;

    let matrix = [];

    // Initialize the matrix
    for (let i = 0; i <= bn; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= an; j++) {
        matrix[0][j] = j;
    }

    // Fill in the matrix
    for (let i = 1; i <= bn; i++) {
        for (let j = 1; j <= an; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // Substitution
                    Math.min(
                        matrix[i][j - 1] + 1, // Insertion
                        matrix[i - 1][j] + 1 // Deletion
                    )
                );
            }
        }
    }

    return matrix[bn][an];
}

function extractKeywords(question) {
    return question.toLowerCase().match(/\b(\w+)\b/g) || [];
}

// Beregn poeng basert på tilstedeværelse av nøkkelord
function calculateKeywordScore(keywords, item) {
    const itemWords = item.toLowerCase().match(/\b(\w+)\b/g) || [];
    let score = 0;

    keywords.forEach(keyword => {
        if (itemWords.includes(keyword)) {
            score += 1; // Du kan justere poeng per treff etter behov
        }
    });

    return score / keywords.length; // Normaliser poengsummen
}

// Funksjon for å rangere listen basert på input-strengen
function findMatches(input, liste) {
    return liste
        .map(item => {
            const distance = levenshtein(input, item);
            const normalizedScore = distance / Math.max(input.length, item.length);
            return {
                item: item,
                score: normalizedScore
            };
        })
        .sort((a, b) => a.score - b.score)
        .map(entry => entry.item);
}

function findQuestionMatches(question, liste) {
    const keywords = extractKeywords(question);

    return liste
        .map(item => {
            const distance = levenshtein(question, item);
            const normalizedScore = distance / Math.max(question.length, item.length);
            const keywordScore = calculateKeywordScore(keywords, item);
            const combinedScore = normalizedScore - keywordScore;

            return {
                item: item,
                score: combinedScore
            };
        })
        .sort((a, b) => a.score - b.score)
        .map(entry => entry.item);
}

module.exports.findMatches = findMatches;
module.exports.findQuestionMatches = findQuestionMatches;
