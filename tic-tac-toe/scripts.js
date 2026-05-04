const MARKS = {
  X: "X",
  O: "O",
};

// The Brain -> Has knowledge, pure datasource (IIFE)
const Gameboard = (() => {
  let gameboard = Array(9).fill(null);

  const getGameboard = () => gameboard;

  const resetGameboard = () => {
    gameboard = Array(9).fill(null);
  };

  const placeMark = (index, mark) => {
    if (gameboard[index] === null) {
      gameboard[index] = mark;
      return true; // Turn successfull
    }
    return false; // Turn unsuccessful
  };

  const checkWin = (mark) => {
    return WINNING.some((combo) => combo.every((index) => gameboard[index] === mark));
  };

  const WINNING = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8], // Row
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8], // Column
    [0, 4, 8],
    [2, 4, 6], // Diagonal
  ];

  return { getGameboard, resetGameboard, placeMark, checkWin };
})();

// Factory
const Player = (name, mark, score) => {
  return { name, mark, score };
};

// IIFE
const GameController = (() => {
  let players;
  let currentPlayerIndex = 0;
  let gameOver = false;
  let isRoundActive = false;

  const getIsRoundActive = () => isRoundActive;

  const startRound = () => {
    isRoundActive = true;
    Gameboard.resetGameboard();
    return isRoundActive;
  };

  const endRound = () => {
    isRoundActive = false;
    return isRoundActive;
  };

  const setupGame = (playerName1, playerName2) => {
    players = [Player(playerName1, MARKS.X, 0), Player(playerName2, MARKS.O, 0)];
    currentPlayerIndex = 0;
    gameOver = false;
    startRound();
  };

  const resetGame = () => {
    Gameboard.resetGameboard();
    gameOver = false;
    currentPlayerIndex = 0;
    players = undefined;
    endRound();
  };

  const startNextRound = () => {
    Gameboard.resetGameboard();
    gameOver = false;
    currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    isRoundActive = true;
  };

  const playTurn = (index) => {
    if (gameOver) return { status: "gameOver" };

    const currentPlayer = players[currentPlayerIndex];
    const success = Gameboard.placeMark(index, currentPlayer.mark);

    if (!success) return { status: "invalidMove" };

    if (Gameboard.checkWin(currentPlayer.mark)) {
      gameOver = true;
      currentPlayer.score++;
      console.log(currentPlayer.score);
      return { status: "win", winner: currentPlayer.name };
    }

    if (!Gameboard.getGameboard().includes(null)) {
      gameOver = true;
      return { status: "draw" };
    }

    currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    return { status: "continue" };
  };

  const getGameData = () => {
    if (!players) return {};

    return {
      p1Name: players[0].name,
      p2Name: players[1].name,
      p1Score: players[0].score,
      p2Score: players[1].score,
      p1Mark: players[0].mark,
      p2Mark: players[1].mark,
      currentPlayerName: players[currentPlayerIndex].name,
    };
  };

  const isGameOver = () => gameOver;

  return {
    setupGame,
    playTurn,
    isGameOver,
    getGameData,
    resetGame,
    startRound,
    endRound,
    isRoundActive: getIsRoundActive,
    startNextRound,
  };
})();

// The presentation -> Translator to find the HTML elements (IIFE)
const DisplayController = (() => {
  const gameboardHtml = document.getElementById("gameboard");
  const startBtn = document.getElementById("start-game-btn");
  const restetBtn = document.getElementById("reset-btn");
  const bannerMessage = document.getElementById("banner-message");
  const banner = document.getElementById("banner");
  const p1Input = document.getElementById("player1-name-input");
  const p2Input = document.getElementById("player2-name-input");
  const p1Mark = document.getElementById("p1-mark");
  const p2Mark = document.getElementById("p2-mark");

  const showMessage = (text) => {
    bannerMessage.textContent = text;
    banner.classList.remove("hidden");

    setTimeout(() => {
      banner.classList.add("hidden");
    }, 2000);
  };

  const updateUI = () => {
    const data = GameController.getGameData();

    if (!data.p1Name) {
      startBtn.textContent = "Start Game";
    } else {
      p1Mark.classList.remove("x-mark", "o-mark");
      p2Mark.classList.remove("x-mark", "o-mark");

      p1Mark.textContent = data.p1Mark;
      p2Mark.textContent = data.p2Mark;

      p1Mark.classList.add(data.p1Mark === MARKS.X ? "x-mark" : "o-mark");
      p2Mark.classList.add(data.p2Mark === MARKS.X ? "x-mark" : "o-mark");

      document.getElementById("p1-name").textContent = data.p1Name;
      document.getElementById("p2-name").textContent = data.p2Name;
      document.getElementById("p1-score").textContent = data.p1Score;
      document.getElementById("p2-score").textContent = data.p2Score;

      startBtn.textContent = GameController.isRoundActive() ? "Next Round" : "Start Game";
    }

    renderBoard();
  };

  const renderBoard = () => {
    const board = Gameboard.getGameboard();
    const cells = document.querySelectorAll(".cell");

    cells.forEach((cell, index) => {
      const mark = board[index];
      cell.textContent = mark;

      cell.classList.remove("x-mark", "o-mark");

      if (mark === MARKS.X) {
        cell.classList.add("x-mark");
      } else {
        cell.classList.add("o-mark");
      }
    });
  };

  gameboardHtml.addEventListener("click", (e) => {
    if (e.target.classList.contains("cell") && !GameController.isGameOver()) {
      const index = e.target.dataset.index;
      const result = GameController.playTurn(index);
      updateUI();

      if (result.status === "win") {
        showMessage(`${result.winner} gewinnt!`);
        gameboardHtml.classList.add("disabled");
      } else if (result.status === "draw") {
        showMessage("Unentschieden!");
        gameboardHtml.classList.add("disabled");
      }
    }
  });

  startBtn.addEventListener("click", () => {
    const data = GameController.getGameData();

    if (!data.p1Name) {
      const p1Name = p1Input.value.trim() || "Player 1";
      const p2Name = p2Input.value.trim() || "Player 2";

      GameController.setupGame(p1Name, p2Name);

      document.getElementById("p1-name").textContent = p1Name;
      document.getElementById("p2-name").textContent = p2Name;

      document.getElementById("wrapper-p1").classList.add("flipped");
      document.getElementById("wrapper-p2").classList.add("flipped");
    } else {
      GameController.startNextRound();
    }
    gameboardHtml.classList.remove("disabled");
    updateUI();
  });

  restetBtn.addEventListener("click", () => {
    GameController.resetGame();
    document.getElementById("wrapper-p1").classList.remove("flipped");
    document.getElementById("wrapper-p2").classList.remove("flipped");
    p1Input.value = "";
    p2Input.value = "";
    gameboardHtml.classList.add("disabled");
    updateUI();
  });

  return { updateUI };
})();

DisplayController.updateUI();
