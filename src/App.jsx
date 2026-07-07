import { useState } from 'react';
import './App.css';

// showing chess pieces using unicode characters
const PIECES = {
  WK: '♔', WQ: '♕', WR: '♖', WB: '♗', WN: '♘', WP: '♙',
  BK: '♚', BQ: '♛', BR: '♜', BB: '♝', BN: '♞', BP: '♟',
};

// this is how the board looks at the start of the game
const startBoard = [
  ['BR','BN','BB','BQ','BK','BB','BN','BR'],
  ['BP','BP','BP','BP','BP','BP','BP','BP'],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['WP','WP','WP','WP','WP','WP','WP','WP'],
  ['WR','WN','WB','WQ','WK','WB','WN','WR'],
];

// make a copy of the board so we dont change the original
function copyBoard(board) {
  let newBoard = [];
  for (let i = 0; i < 8; i++) {
    let newRow = [];
    for (let j = 0; j < 8; j++) {
      newRow.push(board[i][j]);
    }
    newBoard.push(newRow);
  }
  return newBoard;
}

// get the color of a piece - first letter is W or B
function getPieceColor(piece) {
  if (piece === '') return null;
  return piece[0];
}

// check if there are any pieces blocking the path between two squares
function isPathBlocked(board, fromRow, fromCol, toRow, toCol) {
  let rowDirection = 0;
  let colDirection = 0;

  if (toRow > fromRow) rowDirection = 1;
  if (toRow < fromRow) rowDirection = -1;
  if (toCol > fromCol) colDirection = 1;
  if (toCol < fromCol) colDirection = -1;

  let currentRow = fromRow + rowDirection;
  let currentCol = fromCol + colDirection;

  while (currentRow !== toRow || currentCol !== toCol) {
    if (board[currentRow][currentCol] !== '') {
      return true; // something is blocking the path
    }
    currentRow = currentRow + rowDirection;
    currentCol = currentCol + colDirection;
  }

  return false; // nothing blocking
}

// check if a move is valid for a given piece
function isMoveAllowed(board, fromRow, fromCol, toRow, toCol) {
  const piece = board[fromRow][fromCol];

  // no piece here
  if (piece === '') return false;

  // cant move to the same square
  if (fromRow === toRow && fromCol === toCol) return false;

  const targetPiece = board[toRow][toCol];
  const pieceColor = getPieceColor(piece);
  const targetColor = getPieceColor(targetPiece);

  // cant capture your own piece
  if (pieceColor === targetColor) return false;

  const pieceType = piece[1];
  const rowDiff = Math.abs(toRow - fromRow);
  const colDiff = Math.abs(toCol - fromCol);

  // rook moves in straight lines
  if (pieceType === 'R') {
    if (fromRow !== toRow && fromCol !== toCol) return false;
    if (isPathBlocked(board, fromRow, fromCol, toRow, toCol)) return false;
    return true;
  }

  // bishop moves diagonally
  if (pieceType === 'B') {
    if (rowDiff !== colDiff) return false;
    if (isPathBlocked(board, fromRow, fromCol, toRow, toCol)) return false;
    return true;
  }

  // queen moves like rook and bishop combined
  if (pieceType === 'Q') {
    const isStraight = fromRow === toRow || fromCol === toCol;
    const isDiagonal = rowDiff === colDiff;
    if (!isStraight && !isDiagonal) return false;
    if (isPathBlocked(board, fromRow, fromCol, toRow, toCol)) return false;
    return true;
  }

  // knight moves in L shape
  if (pieceType === 'N') {
    if (rowDiff === 2 && colDiff === 1) return true;
    if (rowDiff === 1 && colDiff === 2) return true;
    return false;
  }

  // king moves one square in any direction
  if (pieceType === 'K') {
    if (rowDiff <= 1 && colDiff <= 1) return true;
    return false;
  }

  // pawn movement
  if (pieceType === 'P') {
    // white pawns go up (row decreases), black pawns go down (row increases)
    let moveDirection = 0;
    let startingRow = 0;

    if (pieceColor === 'W') {
      moveDirection = -1;
      startingRow = 6;
    } else {
      moveDirection = 1;
      startingRow = 1;
    }

    // moving forward one square
    if (fromCol === toCol && targetPiece === '') {
      if (toRow === fromRow + moveDirection) {
        return true;
      }
    }

    // moving forward two squares from starting position
    if (fromCol === toCol && targetPiece === '') {
      if (fromRow === startingRow && toRow === fromRow + moveDirection * 2) {
        // check the square in between is empty
        if (board[fromRow + moveDirection][fromCol] === '') {
          return true;
        }
      }
    }

    // diagonal capture
    if (toRow === fromRow + moveDirection && colDiff === 1 && targetPiece !== '') {
      return true;
    }

    return false;
  }

  return false;
}

// get all the squares a piece can move to
function getAllValidMoves(board, row, col) {
  let validMoves = [];

  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      if (isMoveAllowed(board, row, col, i, j)) {
        validMoves.push(i + '-' + j);
      }
    }
  }

  return validMoves;
}

export default function App() {
  const [board, setBoard] = useState(copyBoard(startBoard));
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [validMoves, setValidMoves] = useState([]);
  const [currentTurn, setCurrentTurn] = useState('W');
  const [isFlipped, setIsFlipped] = useState(false);

  function handleClick(row, col) {
    const piece = board[row][col];

    // if a piece is already selected
    if (selectedSquare !== null) {
      const fromRow = selectedSquare.row;
      const fromCol = selectedSquare.col;

      // clicked the same square again - deselect it
      if (fromRow === row && fromCol === col) {
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      // try to move the selected piece to this square
      if (isMoveAllowed(board, fromRow, fromCol, row, col)) {
        let newBoard = copyBoard(board);
        newBoard[row][col] = newBoard[fromRow][fromCol];
        newBoard[fromRow][fromCol] = '';
        setBoard(newBoard);

        // switch turns
        if (currentTurn === 'W') {
          setCurrentTurn('B');
        } else {
          setCurrentTurn('W');
        }

        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      // clicked on another piece of same color - select that instead
      if (piece !== '' && getPieceColor(piece) === currentTurn) {
        setSelectedSquare({ row: row, col: col });
        setValidMoves(getAllValidMoves(board, row, col));
        return;
      }

      // invalid move - deselect
      setSelectedSquare(null);
      setValidMoves([]);

    } else {
      // no piece selected yet - select one if its your turn
      if (piece !== '' && getPieceColor(piece) === currentTurn) {
        setSelectedSquare({ row: row, col: col });
        setValidMoves(getAllValidMoves(board, row, col));
      }
    }
  }

  function swapBoard() {
    setIsFlipped(!isFlipped);
  }

  // build all 64 squares
  let squares = [];
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let actualRow = i;
      let actualCol = j;

      if (isFlipped) {
        actualRow = 7 - i;
        actualCol = 7 - j;
      }

      const piece = board[actualRow][actualCol];
      const isLightSquare = (i + j) % 2 === 0;
      const isSelected = selectedSquare !== null && selectedSquare.row === actualRow && selectedSquare.col === actualCol;
      const isValidMove = validMoves.includes(actualRow + '-' + actualCol);

      let squareClass = 'square';
      if (isLightSquare) {
        squareClass = squareClass + ' light';
      } else {
        squareClass = squareClass + ' dark';
      }
      if (isSelected) {
        squareClass = squareClass + ' selected';
      }
      if (isValidMove) {
        squareClass = squareClass + ' hint';
      }

      let pieceElement = '';
      if (piece !== '') {
        let pieceClass = '';
        if (getPieceColor(piece) === 'W') {
          pieceClass = 'piece-white';
        } else {
          pieceClass = 'piece-black';
        }
        pieceElement = <span className={pieceClass}>{PIECES[piece]}</span>;
      }

      squares.push(
        <div
          key={i + '-' + j}
          className={squareClass}
          onClick={() => handleClick(actualRow, actualCol)}
        >
          {pieceElement}
        </div>
      );
    }
  }

  return (
    <div className="app">
      <div className="board">
        {squares}
      </div>
      <button onClick={swapBoard}>Swap</button>
    </div>
  );
}
