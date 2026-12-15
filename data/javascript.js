module.exports = [
    {
        title: "What's the output?",
        code: 'const a = 10;\n\nif (true) {\n\tconst a = 20;\n\tconsole.log(a);\n}\n\nconsole.log(a);',
        options: {
            A: { text: '10, 20', correct: true },
            B: { text: "Error: Cannot redeclare block-scoped variable 'a'", correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'console.log({} + []);',
        options: {
            A: { text: 'no output', correct: false },
            B: { text: '[object Object]', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: "let a = (...n) => { return n };\nconsole.log(a('Hi'));",
        options: {
            A: { text: "[ 'Hi' ]", correct: true },
            B: { text: 'Hi', correct: false }
        }
    },
    {
        title: 'Find the bug!',
        code: "let func = function() {\n\t{\n\t\tlet one = 'let';\n\t\tvar two = 'var';\n\t}\n\tconsole.log(two);\n\tconsole.log(one);\n}\nfunc();",
        options: {
            A: { text: 'let', correct: false },
            B: { text: 'one is not defined', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: "let fruits = { apples: 33, pears: '6', oranges: 4 };\n\nlet entries = Object.entries(fruits);\n\nlet mapped = entries.map(([key, value]) => ([key, value * 2]));\n\nlet mappedFruits = Object.fromEntries(mapped);\n\nconsole.log(mappedFruits['apples']);",
        options: {
            A: { text: '33', correct: false },
            B: { text: '6', correct: false },
            C: { text: '99', correct: false },
            D: { text: '66', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'let nums = [1, 2, 2, 3];\nconsole.log([...new Set(nums)]);',
        options: {
            A: { text: '[1, 2, 3]', correct: true },
            B: { text: '1, 2, 2, 3', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'let i = 0;\nlet o = i + 1;\ni = o + i + o;\no = i * o;\no = i * o * (o + i) * i * o;\n\nconsole.log(i, o);',
        options: {
            A: { text: '0, 1', correct: false },
            B: { text: '2, 60', correct: false },
            C: { text: '2, 64', correct: true },
            D: { text: '4, 64', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'const array = [1, 2, 3, 4, 5];\narray[10] = 100;\n\nconsole.log(array);',
        options: {
            A: { text: '[1, 2, 3, 4, 5, <5 empty items>, 100]', correct: true },
            B: { text: '[1, 2, 3, 4, 5, 100]', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "function getWeapon(...args) {\n\tconsole.log(typeof args);\n}\n\ngetWeapon('Rocket Launcher', 'Rocket Jumper');",
        options: {
            A: { text: 'array', correct: false },
            B: { text: 'object', correct: true },
            C: { text: 'number', correct: false },
            D: { text: 'NaN', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "function sum(n1, n2) {\n\treturn n1 + n2;\n}\n\nconsole.log(sum(10, '20' - 50));",
        options: {
            A: { text: '-40', correct: false },
            B: { text: '-20', correct: true }
        }
    },
    {
        title: 'Find the bug!',
        code: "const x = 'struct';\nconsole.log(x[x](01));",
        options: {
            A: { text: 'x[x] is undefined', correct: false },
            B: { text: 'x[x] is not a function', correct: true }
        }
    },
    {
        title: 'Find the bug!',
        code: 'const a = 10\n(() => {\n\tconsole.log(a);\n})()',
        options: {
            A: { text: 'Missing semicolon at the end of line 1', correct: true },
            B: { text: 'ReferenceError: a is not defined', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "console.log(('b' + 'a' + + 'a' + 'a').toLowerCase());",
        options: {
            A: { text: 'banana', correct: true },
            B: { text: 'Error', correct: false }
        }
    },
    {
        title: 'Find the bug!',
        code: "function conn() {\n\treturn 'hey';\n}\n\nconst sentence = conn 'bye';\nconsole.log(sentence);",
        options: {
            A: { text: "'bye' SyntaxError: Unexpected string", correct: true },
            B: { text: 'conn is not defined', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'console.log(0.1 + 0.2 === 0.3);',
        options: {
            A: { text: 'true', correct: false },
            B: { text: 'false', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'const a = 2;\nconst b = 2;\n\nconsole.log(a === b); // true\nconsole.log(1/a === 1/b); // ???',
        options: {
            A: { text: 'true', correct: true },
            B: { text: 'false', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'let a = 1;\nlet b = 4;\n\nconsole.log(a++ + ++b);\nconsole.log(a);\nconsole.log(b);',
        options: {
            A: { text: '7, 2, 5', correct: false },
            B: { text: '7, 3, 6', correct: false },
            C: { text: '6, 2, 5', correct: true },
            D: { text: '5, 2, 1', correct: false }
        }
    },
    {
        title: 'Find the bug!',
        code: 'for (let i = 0; i < 5; --i) {\n\tconsole.log(i);\n}',
        options: {
            A: { text: 'Prints 1 2 3 4', correct: false },
            B: { text: 'Infinite loop', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'console.log(1 && 0 === 1 || 0);',
        options: {
            A: { text: '0', correct: true },
            B: { text: '1', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'console.log(typeof typeof 1);',
        options: {
            A: { text: 'number', correct: false },
            B: { text: 'string', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: "const age = 25;\nconst logged = isNaN(age) ? 'No number' : age;\n\nconsole.log(logged);",
        options: {
            A: { text: '25', correct: true },
            B: { text: 'No number', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'console.log(NaN === NaN);',
        options: {
            A: { text: 'true', correct: false },
            B: { text: 'false', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: "const clothes = ['jacket', 't-shirt'];\nclothes.length = 0;\n\nconsole.log(clothes[0]);",
        options: {
            A: { text: 'jacket', correct: false },
            B: { text: 'undefined', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'const list = [1 + 2, 1 * 2, 1 / 2];\nconsole.log(list);',
        options: {
            A: { text: '["1 + 2", "1 * 2", "1 / 2"]', correct: false },
            B: { text: '["12", 2, 0.5]', correct: false },
            C: { text: '[1, 1, 1]', correct: false },
            D: { text: '[3, 2, 0.5]', correct: true }
        }
    }
];
