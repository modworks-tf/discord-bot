module.exports = [
    {
        name: '8Ball',
        id: '8ball',
        emoji: '🎱',
        type: 'Miscellaneous',
        description: 'A magic ball that can answer any question',
        use: false,
        price: {
            buy: 800,
            sell: 80
        }
    },
    {
        name: 'Alien Monster',
        id: 'alien',
        emoji: '👾',
        type: 'Miscellaneous',
        description: 'An alien!? How deep am I?',
        limited: true,
        chance: 0.008,
        use: false,
        price: {
            buy: 0,
            sell: 10000
        }
    },
    {
        name: 'Anchor',
        id: 'anchor',
        emoji: '⚓',
        type: 'Miscellaneous',
        description: 'Not a fish, but ok',
        limited: true,
        chance: 0.08,
        use: false,
        price: {
            buy: 0,
            sell: 400
        }
    },
    {
        name: 'Bank Slots',
        id: 'bankslots',
        emoji: '🏧',
        type: 'Tool',
        description: 'Fit 5000 extra coins into your bank',
        use: true,
        price: {
            buy: 5000,
            sell: 0
        },
        tier: 2
    },
    {
        name: 'Blowfish',
        id: 'blowfish',
        emoji: '🐡',
        type: 'Miscellaneous',
        description: 'A fat blowfish',
        limited: false,
        chance: 0.6,
        use: false,
        price: {
            buy: 0,
            sell: 70
        }
    },
    {
        name: 'Bomb',
        id: 'bomb',
        emoji: '<:bomb:1109566855934378074>',
        type: 'Collectable',
        description: 'Punishes a stealer on failure',
        quality: 'Uncommon',
        chance: 0.06,
        use: false,
        price: {
            buy: 0,
            sell: 500
        }
    },
    {
        name: 'Bluegill',
        id: 'bluegill',
        emoji: '<:bluegill:1112011836158660628>',
        type: 'Sea Creature',
        description: 'A small, freshwater fish',
        limited: false,
        chance: 0.6,
        use: false,
        price: {
            buy: 0,
            sell: 80
        }
    },
    {
        name: 'Chest',
        id: 'chest',
        emoji: '<a:chest:1109563057304240238>',
        type: 'Consumable',
        description: 'Try your luck and open a treasure chest',
        use: false,
        price: {
            buy: 2000,
            sell: 200
        },
        tier: 3,
        max: 50
    },
    {
        name: 'Coffee',
        id: 'coffee',
        emoji: '☕',
        type: 'Consumable',
        description: 'Drink some coffee and receive a 15% reduction on command cooldowns',
        use: true,
        duration: 3600000,
        price: {
            buy: 250,
            sell: 25
        },
        max: 10
    },
    {
        name: 'Coin Pile',
        id: 'coinpile',
        emoji: '<:coins:1109569162801582080>',
        type: 'Collectable',
        description: 'A pile of coins!',
        quality: 'Uncommon',
        chance: 0.06,
        use: false,
        price: {
            buy: 0,
            sell: 1000
        }
    },
    {
        name: "Conniver's Kunai",
        id: 'kunai',
        emoji: '<:kunai:1109566507245109379>',
        type: 'Collectable',
        description: 'A japanese kunai dagger',
        quality: 'Ultra Rare',
        chance: 0.015,
        use: false,
        price: {
            buy: 0,
            sell: 15000
        }
    },
    {
        name: 'Crab',
        id: 'crab',
        emoji: '🦀',
        type: 'Miscellaneous',
        description: 'Crabby, crabby',
        limited: false,
        chance: 0.6,
        use: false,
        price: {
            buy: 0,
            sell: 50
        }
    },
    {
        name: 'Crypto Key',
        id: 'ckey',
        emoji: '🔑',
        type: 'Tool',
        description: 'Use this key to enter the cryptocurrency market',
        use: false,
        price: {
            buy: 100000,
            sell: 10000
        },
        tier: 5,
        max: 1
    },
    {
        name: 'Custom Color',
        id: 'color',
        emoji: '🎨',
        type: 'Miscellaneous',
        description: 'Customize the color theme',
        use: false,
        price: {
            buy: 5000,
            sell: 0
        },
        tier: 4,
        max: 1
    },
    {
        name: 'Custom Role',
        id: 'role',
        emoji: '👤',
        type: 'Miscellaneous',
        description: 'A customizable role',
        use: false,
        price: {
            buy: 10000,
            sell: 0
        },
        tier: 6,
        max: 1
    },
    {
        name: 'Deep Sea Fishing Pass',
        id: 'deepseapass',
        emoji: '🎟️',
        type: 'Tool',
        description: 'Explore the true depths of the ocean!',
        use: false,
        price: {
            buy: 7500,
            sell: 0
        },
        tier: 3,
        max: 1
    },
    {
        name: 'Exotic Fish',
        id: 'exoticfish',
        emoji: '<:exotic:1112484362273968199>',
        type: 'Sea Creature',
        description: 'Kind of self-explanatory',
        use: false,
        limited: false,
        chance: 0.4,
        price: {
            buy: 0,
            sell: 120
        }
    },
    {
        name: 'Fish',
        id: 'fish',
        emoji: '<:fish:1112484042458288128>',
        type: 'Sea Creature',
        description: "A good ol' fish",
        limited: false,
        chance: 0.8,
        use: false,
        price: {
            buy: 0,
            sell: 25
        }
    },
    {
        name: 'Fishing Rod',
        id: 'fishingrod',
        emoji: '<:fishingrod:1109566401171161118>',
        type: 'Tool',
        description: 'Use this to go fishing!',
        use: false,
        price: {
            buy: 500,
            sell: 0
        },
        tier: 2,
        max: 1
    },
    {
        name: 'Garbage',
        id: 'garbage',
        emoji: '<:garbage:1112484150881026218>',
        type: 'Sea Creature',
        description: "iMicro's stinky trash he threw in the ocean",
        limited: false,
        chance: 0.4,
        use: false,
        price: {
            buy: 0,
            sell: 42
        }
    },
    {
        name: 'Gem',
        id: 'gem',
        emoji: '<a:gem:1109563699083087952>',
        type: 'Collectable',
        description: 'A shiny, rare diamond',
        quality: 'Ultra Rare',
        chance: 0.015,
        use: false,
        price: {
            buy: 0,
            sell: 20000
        }
    },
    {
        name: 'High Roller',
        id: 'highroller',
        emoji: '<a:slots:1109565080326119524>',
        type: 'Tool',
        description: 'Increases your gambling limit to 100k',
        use: false,
        price: {
            buy: 100000,
            sell: 10000
        },
        tier: 5,
        max: 1
    },
    {
        name: 'Iron Ore',
        id: 'iron',
        emoji: '',
        type: 'Mining',
        description: 'A shiny, rare diamond',
        quality: 'Ultra Rare',
        chance: 0.015,
        use: false,
        price: {
            buy: 0,
            sell: 20000
        }
    },
    {
        name: 'Jellyfish',
        id: 'jellyfish',
        emoji: '<:jellyfish:1112484337661792277>',
        type: 'Sea Creature',
        description: 'A bright, colorful jellyfish',
        limited: false,
        chance: 0.4,
        use: false,
        price: {
            buy: 0,
            sell: 100
        }
    },
    {
        name: 'Kraken',
        id: 'kraken',
        emoji: '<:kraken:1112484197798514729>',
        type: 'Sea Creature',
        description: 'A legendary sea monster',
        use: false,
        limited: true,
        chance: 0.01,
        price: {
            buy: 0,
            sell: 2500
        }
    },
    {
        name: 'Legendary Fish',
        id: 'legendfish',
        emoji: '<a:legendfish:1112485979547246702>',
        type: 'Sea Creature',
        description: 'A legendary fish!',
        use: false,
        limited: true,
        chance: 0.008,
        price: {
            buy: 0,
            sell: 10000
        }
    },
    {
        name: 'Lobster',
        id: 'lobster',
        emoji: '🦞',
        type: 'Miscellaneous',
        description: 'A large marine crustacean',
        use: false,
        limited: false,
        chance: 0.4,
        price: {
            buy: 0,
            sell: 80
        }
    },
    {
        name: 'Mahi Mahi',
        id: 'mahi',
        emoji: '<:mahi:1112012047975198772>',
        type: 'Sea Creature',
        description: 'A colorful, offshore fish',
        limited: true,
        chance: 0.05,
        use: false,
        price: {
            buy: 0,
            sell: 500
        }
    },
    {
        name: 'Market Gardener',
        id: 'marketgardener',
        emoji: '<:shovel:1109566577780731996>',
        type: 'Collectable',
        description: 'Entrenching shovel',
        quality: 'Uncommon',
        chance: 0.06,
        use: false,
        price: {
            buy: 0,
            sell: 5000
        }
    },
    {
        name: 'Marlin',
        id: 'marlin',
        emoji: '<:marlin:1112012122428297216>',
        type: 'Sea Creature',
        description: 'A large, fast-swimming fish',
        limited: true,
        chance: 0.05,
        use: false,
        price: {
            buy: 0,
            sell: 750
        }
    },
    {
        name: 'Octopus',
        id: 'octopus',
        emoji: '🐙',
        type: 'Miscellaneous',
        description: 'A tangly octopus',
        limited: true,
        chance: 0.08,
        use: false,
        price: {
            buy: 0,
            sell: 300
        }
    },
    {
        name: 'Old Boot',
        id: 'boot',
        emoji: '<:boot:1109566626115895306>',
        type: 'Collectable',
        description: 'An old, stinky boot',
        quality: 'Common',
        chance: 0.233,
        use: false,
        price: {
            buy: 0,
            sell: 100
        }
    },
    {
        name: 'Pickaxe',
        id: 'pickaxe',
        emoji: '⛏️',
        type: 'Craftable',
        description: 'A pickaxe used for mining',
        use: false,
        price: {
            buy: 10000,
            sell: 1000
        },
        required: {
            rock: 50
        },
        yields: 1
    },
    {
        name: 'Piss',
        id: 'piss',
        emoji: '<:jarate:1109566786556403723>',
        type: 'Collectable',
        description: 'A jar full of piss',
        quality: 'Common',
        chance: 0.233,
        use: false,
        price: {
            buy: 0,
            sell: 200
        }
    },
    {
        name: 'Premium Worker',
        id: 'worker',
        emoji: '💼',
        type: 'Tool',
        description: 'More work!',
        use: false,
        price: {
            buy: 8000,
            sell: 0
        },
        tier: 2,
        max: 1
    },
    {
        name: 'Raccoon',
        id: 'raccoon',
        emoji: '🦝',
        type: 'Tool',
        description: 'Prevents people from robbing you',
        use: false,
        price: {
            buy: 1000,
            sell: 100
        },
        tier: 2,
        max: 10
    },
    {
        name: 'Rare Fish',
        id: 'rarefish',
        emoji: '<:rarefish:1112484105033089135>',
        type: 'Sea Creature',
        description: 'Kind of self-explanatory',
        use: false,
        limited: true,
        chance: 0.1,
        price: {
            buy: 0,
            sell: 420
        }
    },
    {
        name: 'Ring',
        id: 'ring',
        emoji: '<:ring:1109566549183967393>',
        type: 'Collectable',
        description: 'A shiny ring',
        quality: 'Uncommon',
        chance: 0.06,
        use: false,
        price: {
            buy: 0,
            sell: 1500
        }
    },
    {
        name: 'Rock',
        id: 'rock',
        emoji: '🪨',
        type: 'Collectable',
        description: "Good Ol' Rock",
        quality: 'Common',
        chance: 0.233,
        use: false,
        price: {
            buy: 0,
            sell: 10
        }
    },
    {
        name: 'Seaweed',
        id: 'seaweed',
        emoji: '<a:seaweed:1112485886769254513>',
        type: 'Sea Creature',
        description: 'Some wavy seaweed',
        use: false,
        limited: false,
        chance: 0.6,
        price: {
            buy: 0,
            sell: 75
        }
    },
    {
        name: 'Server Points',
        id: 'points',
        emoji: '<:points:1109566909545992303>',
        description: 'Points that are worth 1 Scrap Metal',
        type: 'Miscellaneous',
        use: false,
        price: {
            buy: 40000,
            sell: 4000
        },
        tier: 4
    },
    {
        name: 'Shark',
        id: 'shark',
        emoji: '🦈',
        type: 'Sea Creature',
        description: 'The great white shark',
        use: false,
        limited: true,
        chance: 0.05,
        price: {
            buy: 0,
            sell: 900
        }
    },
    {
        name: 'Shrimp',
        id: 'shrimp',
        emoji: '🦐',
        type: 'Miscellaneous',
        description: 'A tiny shrimp',
        use: false,
        limited: false,
        chance: 0.5,
        price: {
            buy: 0,
            sell: 60
        }
    },
    {
        name: 'Squid',
        id: 'squid',
        emoji: '<:squid:1112012147283722334>',
        type: 'Sea Creature',
        description: 'A large and frightening squid',
        use: false,
        limited: true,
        chance: 0.05,
        price: {
            buy: 0,
            sell: 1000
        }
    },
    {
        name: 'Swordfish',
        id: 'swordfish',
        emoji: '<:swordfish:1112011974864277605>',
        type: 'Sea Creature',
        description: 'A large, predatory fish with a long snout',
        limited: false,
        chance: 0.2,
        use: false,
        price: {
            buy: 0,
            sell: 300
        }
    },
    {
        name: 'Sushi',
        id: 'sushi',
        emoji: '🍣',
        type: 'Miscellaneous',
        description: 'Oh! Finally some good food. Gives +100 XP',
        use: true,
        limited: false,
        chance: 0.2,
        price: {
            buy: 0,
            sell: 100
        }
    },
    {
        name: 'The Ujel',
        id: 'ujel',
        emoji: '<:ujel:792387008278036491>',
        type: 'Collectable',
        description: 'Undoubtedly the most rarest item amongst all',
        quality: 'Legendary',
        chance: 0.005,
        use: false,
        price: {
            buy: 0,
            sell: 100000
        }
    },
    {
        name: 'Treasure',
        id: 'treasure',
        emoji: '<a:treasure:1116686320648065156>',
        type: 'Sea Creature',
        description: 'Treasure found in the deep sea',
        limited: false,
        chance: 0.2,
        price: {
            buy: 0,
            sell: 500
        }
    },
    {
        name: 'Trophy',
        id: 'trophy',
        emoji: '🏆',
        type: 'Collectable',
        description: 'Show-off your admirable trophy',
        quality: 'Rare',
        chance: 0.03,
        use: false,
        price: {
            buy: 0,
            sell: 10000
        }
    },
    {
        name: 'Whale',
        id: 'whale',
        emoji: '🐋',
        type: 'Miscellaneous',
        description: 'A blue whale',
        use: false,
        limited: true,
        chance: 0.05,
        price: {
            buy: 0,
            sell: 500
        }
    },
    {
        name: 'Wood',
        id: 'wood',
        emoji: '🪵',
        type: 'Collectable',
        description: 'Commonly used in crafting',
        quality: 'Common',
        chance: 0.233,
        use: false,
        price: {
            buy: 0,
            sell: 100
        }
    },
    {
        name: 'Your mom Pass',
        id: 'yourmompass',
        emoji: '📜',
        type: 'Miscellaneous',
        description: 'Dodges all your-mom comments',
        use: false,
        price: {
            buy: 6969,
            sell: 420
        },
        tier: 9,
        max: 1
    },
    {
        name: 'Ujelbomba',
        id: 'ujelbomba',
        emoji: '<:ujelbomba:1170058517512724670>',
        type: 'Miscellaneous',
        description: "Nukes someone's entire balance <:ujelxxl:979658302755602452>",
        price: {
            buy: 200000,
            sell: 20000
        },
        required: {
            ujel: 2,
            bomb: 8
        },
        yields: 1,
        tier: 10
    },
    {
        name: 'ÜberCharge',
        id: 'ubercharge',
        emoji: '<:ubercharge:1109566441025458206>',
        type: 'Consumable',
        description: 'Ubercharge for a 25% xp multiplier!',
        use: true,
        price: {
            buy: 20000,
            sell: 2000
        },
        tier: 3,
        max: 1
    }
];
