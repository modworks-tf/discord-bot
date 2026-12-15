module.exports = [
    {
        title: "What's the output?",
        code: 'def filter_odd(numbers):\n\todd_numbers = []\n\tfor num in numbers:\n\t\tif num % 2 != 0:\n\t\t\todd_numbers.append(num)\n\treturn odd_numbers\n\nnums = [1, 2, 3, 4, 5, 6]\nprint(filter_odd(nums))',
        options: {
            A: { text: '[2, 4, 6]', correct: false },
            B: { text: '[1, 3, 5]', correct: true },
            C: { text: '[1, 2, 3, 4, 5, 6]', correct: false },
            D: { text: '[]', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def filter_even(numbers):\n\teven_numbers = []\n\tfor num in numbers:\n\t\tif num % 2 == 0:\n\t\t\teven_numbers.append(num)\n\treturn even_numbers\n\nnums = [1, 2, 3, 4, 5, 6]\nprint(filter_even(nums))',
        options: {
            A: { text: '[2, 4, 6]', correct: true },
            B: { text: '[1, 3, 5]', correct: false },
            C: { text: '[1, 2, 3, 4, 5, 6]', correct: false },
            D: { text: '[]', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "def count_vowels(string):\n\tvowels = 'aeiouAEIOU'\n\tcount = 0\n\tfor char in string:\n\t\tif char in vowels:\n\t\t\tcount += 1\n\treturn count\n\nprint(count_vowels('hello world'))",
        options: {
            A: { text: '11', correct: false },
            B: { text: '3', correct: true },
            C: { text: '5', correct: false },
            D: { text: '7', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "def count_consonants(string):\n\tconsonants = 'bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ'\n\tcount = 0\n\tfor char in string:\n\t\tif char in consonants:\n\t\t\tcount += 1\n\treturn count\n\nprint(count_consonants('hello world'))",
        options: {
            A: { text: '5', correct: false },
            B: { text: '3', correct: false },
            C: { text: '7', correct: true },
            D: { text: '11', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def multiply_by_2(numbers):\n\tmultiplied_numbers = []\n\tfor num in numbers:\n\t\tmultiplied_numbers.append(num * 2)\n\treturn multiplied_numbers\n\nprint(multiply_by_2([8, 5.5, 3]))',
        options: {
            A: { text: '[14, 11, 6]', correct: false },
            B: { text: '[16, 10, 6]', correct: false },
            C: { text: '[16, 11, 5]', correct: false },
            D: { text: '[16, 11, 6]', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'def divide_by_2(numbers):\n\tdivided_numbers = []\n\tfor num in numbers:\n\t\tdivided_numbers.append(num / 2)\n\treturn divided_numbers\n\nprint(divide_by_2([4, 8, 12]))',
        options: {
            A: { text: '[2, 4, 6]', correct: true },
            B: { text: '[1, 2, 3]', correct: false },
            C: { text: '[4, 8, 12]', correct: false },
            D: { text: '[0, 4, 8]', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def sum_divisible_by_3(numbers):\n\ttotal = 0\n\tfor num in numbers:\n\t\tif num % 3 == 0:\n\t\t\ttotal += num/3\n\treturn total\n\nprint(sum_divisible_by_3([3, 5, 9, 13, 12]))',
        options: {
            A: { text: '3', correct: false },
            B: { text: '6', correct: false },
            C: { text: '8', correct: true },
            D: { text: '42', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def sum_divisible_by_5(numbers):\n\ttotal = 0\n\tfor num in numbers:\n\t\tif num % 5 == 0:\n\t\t\ttotal += num\n\treturn total\n\nprint(sum_divisible_by_5([4, 10, 16, 20, 25]))',
        options: {
            A: { text: '11', correct: false },
            B: { text: '20', correct: false },
            C: { text: '50', correct: false },
            D: { text: '55', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'def sum_divisible_by_3_and_5(numbers):\n\ttotal = 0\n\tfor num in numbers:\n\t\tif num % 3 == 0 and num % 5 == 0:\n\t\t\ttotal += num\n\treturn total\n\nprint(sum_divisible_by_3_and_5([15, 25, 45, 50, 75]))',
        options: {
            A: { text: '115', correct: false },
            B: { text: '135', correct: true },
            C: { text: '150', correct: false },
            D: { text: '210', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def square_numbers(numbers):\n\tsquared_numbers = []\n\tfor num in numbers:\n\t\tsquared_numbers.append(num ** 2)\n\treturn squared_numbers\n\nprint(square_numbers([1, 2, 3, 4, 5]))',
        options: {
            A: { text: '[1, 2, 3, 4, 5]', correct: false },
            B: { text: '[2, 4, 6, 8, 10]', correct: false },
            C: { text: '[1, 4, 9, 16, 25]', correct: true },
            D: { text: '[0, 1, 4, 9, 16]', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def sum_numbers(numbers):\n\ttotal = 0\n\tfor num in numbers:\n\t\ttotal += num\n\treturn total\n\nprint(sum_numbers([1, 2, 3, 4, 5]))',
        options: {
            A: { text: 'sum_numbers is not defined', correct: false },
            B: { text: '15', correct: true },
            C: { text: '<function sum_numbers at 0x0000024A2A2AF310>', correct: false },
            D: { text: '10', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "def remove_vowels(string):\n\tvowels = 'aeiouAEIOU'\n\tnew_string = ''\n\tfor char in string:\n\t\tif char not in vowels:\n\t\t\tnew_string += char\n\treturn new_string\n\nprint(remove_vowels('Hello World!'))",
        options: {
            A: { text: 'Hll Wrld!', correct: true },
            B: { text: 'char not defined', correct: false },
            C: { text: "Error in line 8: remove_vowels can't be defined as string", correct: false },
            D: { text: 'aeiouAEIOU', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "def to_uppercase(strings):\n\tuppercase_strings = []\n\tfor string in strings:\n\t\tuppercase_strings.append(string.upper())\n\treturn uppercase_strings\n\nprint(int(to_uppercase(['hello', 'world'])))",
        options: {
            A: { text: "['HELLO', 'WORLD']", correct: false },
            B: {
                text: "TypeError: int() argument must be a string, a bytes-like object or a number, not 'list'",
                correct: true
            },
            C: { text: 'Error in line 4: uppercase_strings.append(string.upper()) not defined', correct: false },
            D: { text: '<function to_uppercase at 0x0000014BF053EAF0>', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: 'def average(numbers):\n\ttotal = 0\n\tfor num in numbers:\n\t\ttotal += num\n\treturn total / len(numbers)\n\nprint(average([1, 2, 3, 4, 5]))',
        options: {
            A: { text: '3.0', correct: false },
            B: {
                text: '15.0',
                correct: false
            },
            C: { text: "NameError: name 'average' is not defined", correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'def max_number(numbers):\n\tmax_num = numbers[0]\n\tfor num in numbers:\n\t\tif num > max_num:\n\t\t\tmax_num = num\n\treturn max_num\n\nprint(max_number([1, 2, 3, 4, 5]))',
        options: {
            A: { text: '5', correct: true },
            B: {
                text: '15',
                correct: false
            }
        }
    },
    {
        title: "What's the output?",
        code: 'def min_number(numbers):\n\tmin_num = numbers[0]\n\tfor num in numbers:\n\t\tif num < min_num:\n\t\t\tmin_num = num\n\treturn min_num\n\nprint(min_number([1, 2, 3, 4, 5]))',
        options: {
            A: { text: '-13', correct: false },
            B: {
                text: 'Error in line 3: num is not defined',
                correct: false
            },
            C: { text: '1', correct: true }
        }
    },
    {
        title: "What's the output?",
        code: "def reverse_words(words):\n\treversed_words = []\n\tfor word in words:\n\t\treversed_words.append(word[::-1])\n\treturn reversed_words\n\nprint(reverse_worbs(['hello', 'world']))",
        options: {
            A: { text: "['olleh', 'dlrow']", correct: false },
            B: {
                text: "NameError: name 'reverse_worbs' is not defined",
                correct: true
            },
            C: { text: 'Error in line 4: function append() is not an available function', correct: false },
            D: { text: 'FormatError: name reverse_worbs is not defined as a string function', correct: false }
        }
    },
    {
        title: "What's the output?",
        code: "def reverse_string(string):\n\treturn string[::-1]\n\nprint(reverse_string('hello'))",
        options: {
            A: { text: 'olleh', correct: true },
            B: {
                text: 'Error in line 2: function [::-1] is not an available function',
                correct: false
            }
        }
    },
    {
        title: "What's the output?",
        code: "def sort_strlngs(strings):\n\treturn sorted(strings)\n\nprint(sort_strings(['c', 'b', 'a']))",
        options: {
            A: { text: "['a', 'b', 'c']", correct: false },
            B: { text: "['c', 'b', 'a']", correct: false },
            C: {
                text: "TypeError: int() argument must be a string, a bytes-like object or a number, not 'list'",
                correct: false
            },
            D: { text: "NameError: name 'sort_strings' is not defined", correct: true }
        }
    },
    {
        title: "What's the output?",
        code: 'def sort_numbers(numbers):\n\treturn sorted(numbers)\n\nprint(sort_numbers([3, 2, 1]))',
        options: {
            A: { text: 'TypeError: function sorted() is not an available function', correct: false },
            B: { text: '1, 2, 3', correct: false },
            C: { text: '[1, 2, 3]', correct: true },
            D: { text: "NameError: name 'sort_numbers' is not defined", correct: false }
        }
    }
];
