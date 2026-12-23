
const deck = [
    "A♠", "2♠", "3♠", "4♠", "5♠", "6♠", "7♠", "8♠", "9♠", "10♠", "J♠", "Q♠", "K♠",
    "A♥", "2♥", "3♥", "4♥", "5♥", "6♥", "7♥", "8♥", "9♥", "10♥", "J♥", "Q♥", "K♥",
    "A♦", "2♦", "3♦", "4♦", "5♦", "6♦", "7♦", "8♦", "9♦", "10♦", "J♦", "Q♦", "K♦",
    "A♣", "2♣", "3♣", "4♣", "5♣", "6♣", "7♣", "8♣", "9♣", "10♣", "J♣", "Q♣", "K♣"
];

const RANK_MAP = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8,
    '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
};

let round = 0;
let seed = 0;
let playerIndex = 0;
let chips = document.getElementById("cash");
let HandPower;
let playerCards;

let playerIndexCheck = false;
let seedCheck = false;
let chipsCheck = false;
let ChipAmountCheck = false;
let firstround = true;
let HideInfo = false;
let hideCheck = false;

// localStorage.setItem("HideInfoStat", HideInfo);

// RESTORE SAVED DATA

if (localStorage.getItem("seed") !== null) {
    document.getElementById("game-seed").value = localStorage.getItem("seed");
}

if (localStorage.getItem("PlayerIndex") !== null) {
    document.getElementById("player-index").value = localStorage.getItem("PlayerIndex");
}

if (localStorage.getItem("chips") !== null) {
    chips.innerHTML = localStorage.getItem("chips");
}

if (localStorage.getItem("round") !== null) {
    round = Number(localStorage.getItem("round"));
    document.getElementById("round").innerHTML = round;
}

if (localStorage.getItem("firstround") !== null) {
    firstround = localStorage.getItem("firstround") === "true";
}

hideCheck = localStorage.getItem("hideCheck") === "true" && round > 0;
HideInfo = localStorage.getItem("HideInfo") === "true";

let savedCards = localStorage.getItem("playerCards");

if (savedCards !== null) {
    playerCards = JSON.parse(savedCards);
    DisplayCards(playerCards);
    HandEval(playerCards);
    if (HideInfo && hideCheck) {
        HideHand();
    } else {
        DisplayCards(playerCards);
    }
}

// SHUFFLE

function Shuffle(list, seed) {
    for (let i = list.length - 1; i > 0; i--) {
        let x = Math.sin(seed++) * 10000;
        let random = x - Math.floor(x);

        let j = Math.floor(random * (i + 1));

        [list[i], list[j]] = [list[j], list[i]];
    }

    return list;
}

// DRAW CARDS

function CardDrawer(deck) {
    localStorage.setItem("PlayerIndex", playerIndex);

    let start = (playerIndex - 1) * 5;

    return deck.slice(start, start + 5);
}

// PLAY

function Play() {
    seed = Number(document.getElementById("game-seed").value);
    playerIndex = Number(document.getElementById("player-index").value);

    // PLAYER INDEX CHECK

    playerIndexCheck =
        document.getElementById("player-index").value.trim() !== "" &&
        playerIndex >= 1 &&
        playerIndex <= 10 &&
        Number.isInteger(playerIndex);

    if (!playerIndexCheck) {
        alert("Invalid Player Index. Enter a number between 1 and 10.");
        return;
    }

    // SEED CHECK

    seedCheck =
        document.getElementById("game-seed").value.trim() !== "" &&
        Number.isInteger(seed) &&
        seed >= 1;

    if (!seedCheck) {
        alert("Invalid Game Seed. Enter a positive integer.");
        return;
    }

    if (firstround) {
        hideCheck = true;
        firstround = false;
        localStorage.setItem("firstround", "false");

        round++;
        hideCheck = round > 0;
        localStorage.setItem("hideCheck", hideCheck);
        localStorage.setItem("seed", seed);
        localStorage.setItem("round", round);
        document.getElementById("round").innerHTML = round;

        let shuffledDeck = Shuffle([...deck], seed + (round / 100));
        playerCards = CardDrawer(shuffledDeck);

        HideInfo = false;
        localStorage.setItem("HideInfo", false);

        localStorage.setItem("playerCards", JSON.stringify(playerCards));

        DisplayCards(playerCards);

        HandEval(playerCards);
        return;
    }

    // CHIPS CHECK

    chipsCheck =
        chips.innerHTML.trim() !== "" &&
        Number(chips.innerHTML) >= 0 &&
        Number.isFinite(Number(chips.innerHTML));

    // CHIP AMOUNT CHECK

    ChipAmountCheck =
        document.getElementById("chip-amount").value.trim() !== "" &&
        Number.isInteger(Number(document.getElementById("chip-amount").value)) &&
        Number(document.getElementById("chip-amount").value) > 0;

    if (!ChipAmountCheck) {
        alert("Invalid chip amount. Enter a positive integer.");
        return;
    }

    // ALL CHECKS

    if (playerIndexCheck && seedCheck && chipsCheck && ChipAmountCheck) {

        let result = document.querySelector('input[name="result"]:checked');
        let amount = Number(document.getElementById("chip-amount").value);
        let currentChips = Number(chips.innerHTML);

        if (!result) {
            alert("Choose WIN or LOSE. if it was a draw select anything");
            return;
        }

        if (result.value === "win") {
            currentChips += amount;
        }
        else if (result.value === "lose") {
            currentChips -= amount;
        }

        if (currentChips <= 0) {
            chips.innerHTML = currentChips;
            localStorage.setItem("chips", currentChips);
            alert("You Lost\nClick reset to start a new game");
            return;
        }

        if (currentChips >= 1000) {
            chips.innerHTML = currentChips;
            localStorage.setItem("chips", currentChips);
            alert("You Won\nClick reset to start a new game");
            return;
        }

        chips.innerHTML = currentChips;
        localStorage.setItem("chips", currentChips);

        round++;
        hideCheck = round > 0;
        localStorage.setItem("hideCheck", hideCheck);
        localStorage.setItem("seed", seed);
        localStorage.setItem("round", round);
        document.getElementById("round").innerHTML = round;

        let shuffledDeck = Shuffle([...deck], seed + (round / 100));
        playerCards = CardDrawer(shuffledDeck);

        HideInfo = false;
        localStorage.setItem("HideInfo", false);

        localStorage.setItem("playerCards", JSON.stringify(playerCards));

        DisplayCards(playerCards);
        HandEval(playerCards);
    }
}

// RESET

function Reset() {
    localStorage.removeItem("seed");
    localStorage.removeItem("PlayerIndex");
    localStorage.removeItem("chips");
    localStorage.removeItem("round");
    localStorage.removeItem("firstround");
    localStorage.removeItem("playerCards");
    localStorage.removeItem("HandPower");
    localStorage.removeItem("hideCheck");
    localStorage.removeItem("HideInfo");

    round = 0;
    seed = 0;
    playerIndex = 0;
    HandPower = 0;
    firstround = true;
    hideCheck = false;
    HideInfo = false;

    chips.innerHTML = 50;
    document.getElementById("round").innerHTML = 0;
    document.getElementById("HandP").innerHTML = 0;

    document.getElementById("game-seed").value = "";
    document.getElementById("player-index").value = "";
    document.getElementById("chip-amount").value = "";

    document.querySelectorAll('input[name="result"]').forEach(input => {
        input.checked = false;
    });

    document.getElementById("player-cards").innerHTML = `
        <div class="playing-card red"></div>
        <div class="playing-card"></div>
        <div class="playing-card red"></div>
        <div class="playing-card"></div>
        <div class="playing-card red"></div>
    `;
}

// DISPLAY CARDS

function DisplayCards(playerCards) {
    let cards = document.getElementById("player-cards");
    cards.innerHTML = "";

    playerCards.forEach(card => {
        let suit = card.slice(-1);
        let value = card.slice(0, -1);

        let div = document.createElement("div");
        div.className = "playing-card";

        if (suit === "♥" || suit === "♦") {
            div.classList.add("red");
        }

        div.innerHTML = `
            <span class="card-value">${value}</span>
            <span class="card-suit">${suit}</span>
        `;

        cards.appendChild(div);
    });
}

// POKER HAND TYPE

function getPokerHandType(hand) {
    if (!Array.isArray(hand) || hand.length !== 5) {
        throw new Error('Hand must contain exactly 5 cards.');
    }

    const ranks = hand
        .map(card => RANK_MAP[card.slice(0, -1)])
        .sort((a, b) => b - a);

    const suits = hand.map(card => card.slice(-1));

    const counts = {};
    for (const r of ranks) {
        counts[r] = (counts[r] || 0) + 1;
    }

    const freq = Object.values(counts).sort((a, b) => b - a);

    const isFlush = new Set(suits).size === 1;
    const isStraight = freq.length === 5 && (ranks[0] - ranks[4] === 4);

    if (isFlush && isStraight) return 9;
    if (freq[0] === 4) return 8;
    if (freq[0] === 3 && freq[1] === 2) return 7;
    if (isFlush) return 6;
    if (isStraight) return 5;
    if (freq[0] === 3) return 4;
    if (freq[0] === 2 && freq[1] === 2) return 3;
    if (freq[0] === 2) return 2;

    return 1;
}

// HAND EVALUATION

function HandEval(hand = JSON.parse(localStorage.getItem("playerCards"))) {

    if (!hand) {
        alert("No cards available.");
        return;
    }

    let A = getPokerHandType(hand);
    let B = 100;

    let C = hand.reduce((sum, card) => {
        return sum + RANK_MAP[card.slice(0, -1)];
    }, 0);

    HandPower = (A * B) + C;

    localStorage.setItem("HandPower", HandPower);

    document.getElementById("HandP").innerHTML = `Hand Power: ${HandPower}`;
}

function HideHand() {
    if (round === 0 || !hideCheck || !playerCards){
        alert("You Can't hide or show your hand before starting the game");
        return;
    }
    if (HideInfo === false){
        document.getElementById("player-cards").innerHTML = `
            <div class="playing-card red"></div>
            <div class="playing-card"></div>
            <div class="playing-card red"></div>
            <div class="playing-card"></div>
            <div class="playing-card red"></div>
        `;
        document.getElementById("HandP").innerHTML = "Hand Power: ";
        console.log(playerCards);
        HideInfo = true;
        localStorage.setItem("HideInfo", HideInfo);
    }
    else{
        DisplayCards(playerCards);
        document.getElementById("HandP").innerHTML = `Hand Power: ${HandPower}`;
        console.log(playerCards);
        HideInfo = false;
        localStorage.setItem("HideInfo", HideInfo);
    }
}
