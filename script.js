// 6 rows
// 7 columns

// Enable if you want to display X,Y coordinates for debugging
const showCellCoordinates = false;

const gameState = {
  gameTurn: 1,
  playerTurn: 1,
  changeTurn() {
    togglePlayerHighlight();
    if (gameState.playerTurn == 1) {
      gameState.playerTurn = 2;
    } else {
      gameState.playerTurn = 1;
    }
  },
};

const mainContainer = document.getElementById("mainContainer");

const boardContainer = document.createElement("div");
boardContainer.classList.add("boardContainer");

mainContainer.append(boardContainer);

// Append 6 rows with 7 boardCells each to boardContainer
function populateBoard() {
  for (let row = 6; row > 0; row--) {
    const boardRow = document.createElement("div");
    boardRow.classList.add("boardRow");

    for (let col = 1; col < 8; col++) {
      boardRow.append(boardCell(col, row));
    }
    boardContainer.append(boardRow);
  }
}

function boardCell(col, row) {
  const cell = document.createElement("div");
  cell.classList.add("boardCell");
  cell.classList.add("emptyCell");
  cell.id = `${col} ${row}`;

  const token = document.createElement("div");
  token.classList.add("cellToken");
  token.classList.add("empty");
  cell.append(token);

  if (showCellCoordinates) {
    token.textContent = `${col},${row}`;
  }

  cell.onclick = (event) => {
    handleClick(event);
  };

  return cell;
}

function handleClick(event) {
  // Get cell and its child token based on click event
  let boardCell;
  let token;
  if (event.target.classList.contains("boardCell")) {
    token = event.target.firstChild;
  } else {
    token = event.target;
  }
  boardCell = token.parentNode;

  // Do nothing if clicking a cell that already has a token in it
  if (!boardCell.classList.contains("emptyCell")) {
    return;
  }

  const location = boardCell.id.split(" ");
  const col = parseInt(location[0]);
  const row = parseInt(location[1]);

  // Only add token if lowest empty row in a column is empty
  const lowestEmptyCell = getLowestEmptyCell(col, row);
  if (lowestEmptyCell != boardCell) {
    return;
  }

  addToken(boardCell, token);
  if (hasSomeoneWon()) {
    announceWinner();
    return;
  }
  gameState.changeTurn();
  gameState.gameTurn++;
}

function togglePlayerHighlight() {
  const player1 = document.getElementById("player1");
  const player2 = document.getElementById("player2");
  player1.classList.toggle("playerHighlight");
  player2.classList.toggle("playerHighlight");
}

function addToken(boardCell, token) {
  boardCell.classList.remove("emptyCell");
  token.classList.remove("empty");
  if (gameState.playerTurn == 1) {
    token.classList.add("red");
  } else {
    token.classList.add("black");
  }
}

function getCell(col, row) {
  return document.getElementById(`${col} ${row}`);
}

function getLowestEmptyCell(col, row) {
  let cell;
  for (let r = 1; r < row; r++) {
    cell = getCell(col, r);
    if (cell.classList.contains("emptyCell")) {
      return cell;
    }
  }
  return getCell(col, row);
}

function getCurrentPlayerColor() {
  if (gameState.playerTurn == 1) {
    return "red";
  } else {
    return "black";
  }
}

function hasSomeoneWon() {
  const playerColor = getCurrentPlayerColor();
  if (checkRowsForWin(playerColor)) {
    return true;
  }
  if (checkColsForWin(playerColor)) {
    return true;
  }
  if (checkDiagForWin(playerColor)) {
    return true;
  }
  return false;
}

function checkRowsForWin(playerColor) {
  let consecutiveCells;

  const rows = document.getElementsByClassName("boardRow");
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowCells = row.children;
    consecutiveCells = 0;
    for (let j = 0; j < rowCells.length; j++) {
      const cell = rowCells[j];
      if (cell.firstChild.classList.contains(playerColor)) {
        consecutiveCells++;
      } else {
        consecutiveCells = 0;
      }
      // Win condition
      if (consecutiveCells == 4) {
        return true;
      }
    }
  }
  // No row has 4 in a row of checked color
  return false;
}

function checkColsForWin(playerColor) {
  // for each column from 1 to 7
  // for each row from 1 to 6
  let consecutiveCells;
  for (let col = 1; col < 8; col++) {
    consecutiveCells = 0;
    for (let row = 1; row < 7; row++) {
      const cell = document.getElementById(`${col} ${row}`);
      if (cell.firstChild.classList.contains(playerColor)) {
        consecutiveCells++;
      } else {
        consecutiveCells = 0;
      }
      // Win condition
      if (consecutiveCells == 4) {
        return true;
      }
    }
  }
  // No column has 4 stacked of checked color
  return false;
}

function checkDiagForWin(playerColor) {
  let playerHasWon = false;
  const cellsToCheckUpAndRight = ["1 3", "1 2", "1 1", "2 1", "3 1", "4 1"];
  const cellsToCheckUpAndLeft = ["7 3", "7 2", "7 1", "6 1", "5 1", "4 1"];

  // Check all available diagonal wins up and right
  cellsToCheckUpAndRight.forEach((cell) => {
    let consecutiveCells = 0;
    const startCol = cell[0];
    const startRow = cell[2];
    const diagCells = collectCellsDiagUpAndRight(startCol, startRow);
    consecutiveCells = 0;
    diagCells.forEach((cell) => {
      if (cell.firstChild.classList.contains(playerColor)) {
        consecutiveCells++;
      } else {
        consecutiveCells = 0;
      }
      // Win condition
      if (consecutiveCells == 4) {
        playerHasWon = true;
      }
    });
  });

  // Check all available diagonal wins up and left
  cellsToCheckUpAndLeft.forEach((cell) => {
    let consecutiveCells = 0;
    const startCol = cell[0];
    const startRow = cell[2];
    const diagCells = collectCellsDiagUpAndLeft(startCol, startRow);
    consecutiveCells = 0;
    diagCells.forEach((cell) => {
      cell = getCell(startCol, startRow);
      if (cell.firstChild.classList.contains(playerColor)) {
        consecutiveCells++;
      } else {
        consecutiveCells = 0;
      }
      // Win condition
      if (consecutiveCells == 4) {
        playerHasWon = true;
      }
    });
  });
  return playerHasWon;
}

function collectCellsDiagUpAndRight(startCol, startRow) {
  const diagCells = [];
  while (startRow < 7 && startCol < 8) {
    const cell = document.getElementById(`${startCol} ${startRow}`);
    diagCells.push(cell);
    startCol++;
    startRow++;
  }
  return diagCells;
}

function collectCellsDiagUpAndLeft(startRow, startCol) {
  const diagCells = [];
  while (startRow < 7 && startCol > 0) {
    const cell = document.getElementById(`${startCol} ${startRow}`);
    diagCells.push(cell);
    startRow++;
    startCol--;
  }
  return diagCells;
}

function clearBoard() {
  console.log("Clearing board");
  const allCells = document.getElementsByClassName("cellToken");
  const length = allCells.length;
  for (let i = 0; i < length; i++) {
    const cell = allCells[i];
    cell.classList = "cellToken empty";
  }
}

function announceWinner() {
  const playerColor = getCurrentPlayerColor();
  const gameTitle = document.getElementById("gameTitle");

  console.log(`${playerColor} has won!`);
  gameTitle.textContent = `${playerColor} has won!`.toUpperCase();
}

function newGame() {
  clearBoard();
  const gameTitle = document.getElementById("gameTitle");
  gameTitle.textContent = "CONNECT FOUR";
}

populateBoard();
