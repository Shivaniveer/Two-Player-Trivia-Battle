const gameState = {
    players: {
        p1: { name: "", score: 0 },
        p2: { name: "", score: 0 }
    },
    round: 1,
    usedCategories: [],
    currentCategory: "",
    questions: [],
    currentIndex: 0,
    playerTurn: "p1",
    allCategories: {}
};




const startGameBtn = document.getElementById("startGameBtn");
const startRoundBtn = document.getElementById("startRoundBtn");
const nextBtn = document.getElementById("nextBtn");
const nextRoundBtn = document.getElementById("nextRoundBtn");
const endGameBtn = document.getElementById("endGameBtn");
const categoryList = document.getElementById("categoryList");
const gameRound = document.getElementById("gameRound");
const gameCategory = document.getElementById("gameCategory");
const gameDifficulty = document.getElementById("gameDifficulty");
const currentPlayer = document.getElementById("currentPlayer");
const player1Name = document.getElementById("player1Name");
const player2Name = document.getElementById("player2Name");
const player1Score = document.getElementById("player1Score");
const player2Score = document.getElementById("player2Score");
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");
const questionIndexEl = document.getElementById("questionIndex");
const answerResult = document.getElementById("answerResult");
const finalScore1 = document.getElementById("finalScore1");
const finalScore2 = document.getElementById("finalScore2");
const finalScoreValue1 = document.getElementById("finalScoreValue1");
const finalScoreValue2 = document.getElementById("finalScoreValue2");
const finalPlayer1 = document.getElementById("finalPlayer1");
const finalPlayer2 = document.getElementById("finalPlayer2");
const finalScoreResult1 = document.getElementById("finalScoreResult1");
const finalScoreResult2 = document.getElementById("finalScoreResult2");
const winnerText = document.getElementById("winnerText");



function showScreen(id) {
    document.querySelectorAll("section").forEach(function(s ){
        s.classList.add("hidden")});
    document.getElementById(id).classList.remove("hidden");
}






startGameBtn.addEventListener("click", () => {
    const p1 =  document.getElementById("player1").value.trim();
    const p2 = document.getElementById("player2").value.trim();

    if (!p1 || !p2 || p1 === p2) {
        alert("Enter unique player names");
        return;
    }

    gameState.players.p1.name = p1;
    gameState.players.p2.name = p2;

    player1Name.innerText = p1;
    player2Name.innerText = p2;
    finalScore1.innerText = p1;
    finalScore2.innerText = p2;

    fetchCategories();
    showScreen("screen-category");
});








function fetchCategories() {
    fetch("https://the-trivia-api.com/api/categories")
        .then(res => {
            if (!res.ok) {
                throw new Error("Failed to fetch categories");
            }
            return res.json();
        })
        .then(data => {
            gameState.allCategories = data;
            categoryList.innerHTML = "";
            startRoundBtn.disabled = true;
            gameState.currentCategory = "";

            document.getElementById("roundNumber").innerText = gameState.round;

            for (let key in data) {
                if (!gameState.usedCategories.includes(key)) {
                    const btn = document.createElement("button");
                    btn.innerText = key;
                    btn.className = "category-btn";

                    btn.addEventListener("click", () => {
                        document.querySelectorAll(".category-btn")
                            .forEach(b => b.classList.remove("active"));

                        btn.classList.add("active");
                        gameState.currentCategory = key;
                        startRoundBtn.disabled = false;
                    });

                    categoryList.appendChild(btn);
                }
            }
        })
        .catch(error => {
            alert("Unable to load categories. Please check your internet.");
            console.error(error);
        });
}








startRoundBtn.addEventListener("click", () => {
    gameState.usedCategories.push(gameState.currentCategory);
    gameState.currentIndex = 0;

    gameRound.innerText = gameState.round;
    gameCategory.innerText = gameState.currentCategory;

    fetchQuestions();
    showScreen("screen-gameplay");
});







async function fetchQuestions() {
    try {
        const diffs = ["easy", "medium", "hard"];
        let allQ = [];

        for (let d of diffs) {
            const res = await fetch(
                `https://the-trivia-api.com/api/questions?categories=${gameState.currentCategory}&limit=2&difficulty=${d}`
            );

            if (!res.ok) {
                throw new Error("Failed to fetch questions");
            }

            const data = await res.json();
            allQ = allQ.concat(data);
        }

       
        const order = { easy: 1, medium: 2, hard: 3 };
        allQ.sort((a, b) => order[a.difficulty] - order[b.difficulty]);

        gameState.questions = allQ;
        showQuestion();

    } catch (error) {
        alert("Unable to load questions. Please check your internet.");
        console.error(error);
        showScreen("screen-category"); 
    }
}








function showQuestion() {
    const q = gameState.questions[gameState.currentIndex];
    const turnOrder = ["p1", "p2", "p1", "p2", "p1", "p2"];

    gameState.playerTurn = turnOrder[gameState.currentIndex];

    questionIndexEl.innerText =
        `Question ${gameState.currentIndex + 1} of ${gameState.questions.length}`;

    questionText.innerText = q.question;
    gameDifficulty.innerText = q.difficulty;
    currentPlayer.innerText = gameState.players[gameState.playerTurn].name;

    optionsDiv.innerHTML = "";
    nextBtn.disabled = true;
    answerResult.innerText = "";

    const answers = [...q.incorrectAnswers, q.correctAnswer];
    answers.sort(() => Math.random() - 0.5);

    answers.forEach(ans => {
        const btn = document.createElement("button");
        btn.innerText = ans;

        btn.addEventListener("click", () => checkAnswer(q, ans, btn));
        optionsDiv.appendChild(btn);
    });
}





function checkAnswer(q, ans, btn) {
    const scoreMap = { easy: 10, medium: 15, hard: 20 };
    const buttons = optionsDiv.querySelectorAll("button");

    buttons.forEach(b => b.disabled = true);

    buttons.forEach(b => {
        if (b.innerText === q.correctAnswer) {
            b.classList.add("correct");
        }
    });

    if (ans === q.correctAnswer) {
        gameState.players[gameState.playerTurn].score += scoreMap[q.difficulty];
        answerResult.innerText = "Correct Answer!";
        answerResult.style.color = "lightgreen";
    } else {
        btn.classList.add("wrong");
        answerResult.innerText =
            `Wrong Answer! Correct: ${q.correctAnswer}`;
        answerResult.style.color = "red";
    }

    player1Score.innerText = gameState.players.p1.score;
    player2Score.innerText = gameState.players.p2.score;

    nextBtn.disabled = false;
}





nextBtn.addEventListener("click", function() {
    gameState.currentIndex++;

    if (gameState.currentIndex < gameState.questions.length) {
        showQuestion();
    } else {
        finalScoreValue1.innerText = gameState.players.p1.score;
        finalScoreValue2.innerText = gameState.players.p2.score;

        nextRoundBtn.disabled =
            gameState.usedCategories.length === Object.keys(gameState.allCategories).length;

        showScreen("screen-summary");
    }
});











nextRoundBtn.addEventListener("click", function() {
    gameState.round++;
    fetchCategories();
    showScreen("screen-category");
});





endGameBtn.addEventListener("click", showFinal);




function showFinal() {
    finalPlayer1.innerText = gameState.players.p1.name;
    finalPlayer2.innerText = gameState.players.p2.name;
    finalScoreResult1.innerText = gameState.players.p1.score;
    finalScoreResult2.innerText = gameState.players.p2.score;

    if (gameState.players.p1.score > gameState.players.p2.score) {
        winnerText.innerText = `${gameState.players.p1.name} Wins!`;
    } 
    else if (gameState.players.p2.score > gameState.players.p1.score) {
        winnerText.innerText = `${gameState.players.p2.name} Wins!`;
    } 
    else {
        winnerText.innerText = "It's a Draw!";
    }

    showScreen("screen-final");
}
