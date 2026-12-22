const deck = [
  "A♠", "2♠", "3♠", "4♠", "5♠", "6♠", "7♠", "8♠", "9♠", "10♠", "J♠", "Q♠", "K♠",
  "A♥", "2♥", "3♥", "4♥", "5♥", "6♥", "7♥", "8♥", "9♥", "10♥", "J♥", "Q♥", "K♥",
  "A♦", "2♦", "3♦", "4♦", "5♦", "6♦", "7♦", "8♦", "9♦", "10♦", "J♦", "Q♦", "K♦",
  "A♣", "2♣", "3♣", "4♣", "5♣", "6♣", "7♣", "8♣", "9♣", "10♣", "J♣", "Q♣", "K♣"
];

let round = 0;

let seed = Number(document.getElementById("game-seed").value);

let playerIndex = Number(document.getElementById("player-index").value);

let chips = document.getElementById("cash");
////////////////////////////////////////////////////
let playerIndexCheck = false;
let seedCheck = false;
let chipsCheck = false;
let ChipAmountCheck = false;
let firstround = true;
/////////////////////////////////////////////////////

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
let savedCards = localStorage.getItem("playerCards");

if (savedCards !== null) {
    DisplayCards(JSON.parse(savedCards));
}

function Shuffle(list, seed) {
    for (let i = list.length - 1; i > 0; i--) {
    //// a test
        let x = Math.sin(seed++) * 10000;
        let random = x - Math.floor(x);

        let j = Math.floor(random * (i + 1));

        [list[i], list[j]] = [list[j], list[i]];
    }

    return list;

}

function CardDrawer(deck) {
    localStorage.setItem("PlayerIndex", playerIndex);

    let start = (playerIndex - 1) * 5;

    return deck.slice(start, start + 5);
}


function Play(){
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
        firstround = false;
        localStorage.setItem("firstround", "false");

        round++;
        localStorage.setItem("seed", seed);
        localStorage.setItem("round", round);
        document.getElementById("round").innerHTML = round;

        let shuffledDeck = Shuffle([...deck], seed + (round/100));
        let playerCards = CardDrawer(shuffledDeck);
        localStorage.setItem("playerCards", JSON.stringify(playerCards));

        DisplayCards(playerCards);
        return;
    }

    // CHIPS CHECK
    chipsCheck = chips.innerHTML.trim() !== "" &&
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
            currentChips -= amount;
            chips.innerHTML = currentChips;
            alert("You Lost\nClick reset to start a new game")
            return;
        }
        if (currentChips >= 1000){
            currentChips += amount;
            chips.innerHTML = currentChips;
            alert("You Won\nClick reset to start a new game")
            return;
        }

        chips.innerHTML = currentChips;
        localStorage.setItem("chips", currentChips);

        round++;
        localStorage.setItem("seed", seed);
        localStorage.setItem("round", round);
        document.getElementById("round").innerHTML = round;


        let shuffledDeck = Shuffle([...deck], seed + (round/100));
        let playerCards = CardDrawer(shuffledDeck);
        localStorage.setItem("playerCards", JSON.stringify(playerCards));

        DisplayCards(playerCards);
    }
}

function Reset() {
    localStorage.removeItem("seed");
    localStorage.removeItem("PlayerIndex");
    localStorage.removeItem("chips");
    localStorage.removeItem("round");
    localStorage.removeItem("firstround");
    localStorage.removeItem("playerCards");

    round = 0;
    seed = 0;
    playerIndex = 0;
    firstround = true;

    chips.innerHTML = 50;
    document.getElementById("round").innerHTML = 0;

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
