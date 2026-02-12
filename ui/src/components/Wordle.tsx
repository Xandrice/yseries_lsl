import React, { useCallback, useEffect, useState } from "react";
import { getRandomWord, WORDS } from "../data/words";

const WORD_SET = new Set(WORDS);
import "./Wordle.css";

type LetterStatus = "correct" | "present" | "absent" | null;

function getLetterStatuses(guess: string, answer: string): LetterStatus[] {
  const statuses: LetterStatus[] = [];
  const answerCounts: Record<string, number> = {};
  for (const c of answer) answerCounts[c] = (answerCounts[c] ?? 0) + 1;

  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      statuses.push("correct");
      answerCounts[guess[i]]--;
    } else {
      statuses.push(null);
    }
  }

  for (let i = 0; i < 5; i++) {
    if (statuses[i] !== null) continue;
    const c = guess[i];
    if (answerCounts[c] != null && answerCounts[c] > 0) {
      statuses[i] = "present";
      answerCounts[c]--;
    } else {
      statuses[i] = "absent";
    }
  }

  return statuses;
}

const ROWS = 6;
const COLS = 5;
const KEYBOARD_ROW1 = "qwertyuiop";
const KEYBOARD_ROW2 = "asdfghjkl";
const KEYBOARD_ROW3 = "zxcvbnm";

type WordleProps = {
  theme: "light" | "dark";
  onThemeToggle: () => void;
};

export default function Wordle({ theme, onThemeToggle }: WordleProps) {
  const [answer, setAnswer] = useState(() => getRandomWord());
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [gameOver, setGameOver] = useState<"win" | "lose" | null>(null);

  const [invalidGuess, setInvalidGuess] = useState(false);

  const submitGuess = useCallback(() => {
    const word = current.toLowerCase().trim();
    if (word.length !== 5) return;
    if (!WORD_SET.has(word)) {
      setInvalidGuess(true);
      setTimeout(() => setInvalidGuess(false), 800);
      return;
    }
    setInvalidGuess(false);
    setGuesses((g) => [...g, word]);
    setCurrent("");
    if (word === answer) setGameOver("win");
    else if (guesses.length + 1 >= ROWS) setGameOver("lose");
  }, [current, answer, guesses.length]);

  const onKey = useCallback(
    (key: string) => {
      if (gameOver) return;
      if (key === "Enter") {
        if (current.length === 5) submitGuess();
        return;
      }
      if (key === "Backspace") {
        setCurrent((c) => c.slice(0, -1));
        return;
      }
      if (key.length === 1 && /[a-z]/i.test(key) && current.length < 5) {
        setCurrent((c) => (c + key.toLowerCase()).slice(0, 5));
      }
    },
    [current, gameOver, submitGuess]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Backspace" || /^[a-z]$/i.test(e.key)) {
        e.preventDefault();
        onKey(e.key);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey]);

  const newGame = () => {
    setAnswer(getRandomWord());
    setGuesses([]);
    setCurrent("");
    setGameOver(null);
  };

  const keyStatus: Record<string, LetterStatus> = {};
  guesses.forEach((g) => {
    getLetterStatuses(g, answer).forEach((s, i) => {
      const k = g[i];
      if (s === "correct") keyStatus[k] = "correct";
      else if (s === "present" && keyStatus[k] !== "correct") keyStatus[k] = "present";
      else if (s === "absent" && keyStatus[k] == null) keyStatus[k] = "absent";
    });
  });

  const Key: React.FC<{ letter: string; wide?: boolean; label?: string }> = ({
    letter,
    wide,
    label,
  }) => (
    <button
      type="button"
      className={`wordle-key ${keyStatus[letter] ?? ""} ${wide ? "wide" : ""}`}
      onClick={() => onKey(letter)}
    >
      {label ?? letter}
    </button>
  );

  return (
    <div className="wordle">
      <header className="wordle-header">
        <div className="wordle-header-left">
          <button
            type="button"
            className="wordle-theme-toggle"
            onClick={onThemeToggle}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? "☀" : "🌙"}
          </button>
        </div>
        <h1 className="wordle-title">LS Letters</h1>
        <div className="wordle-header-right">
          {gameOver && (
            <button type="button" className="wordle-new" onClick={newGame}>
              New game
            </button>
          )}
        </div>
      </header>

      <div className="wordle-grid">
        {Array.from({ length: ROWS }, (_, row) => (
          <div key={row} className="wordle-row">
            {Array.from({ length: COLS }, (_, col) => {
              const letter =
                guesses[row]?.[col] ?? (row === guesses.length ? current[col] : "");
              const status =
                row < guesses.length
                  ? getLetterStatuses(guesses[row], answer)[col]
                  : null;
              return (
                <div
                  key={col}
                  className={`wordle-cell ${status ?? ""} ${letter ? "filled" : ""}`}
                >
                  {letter}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {gameOver === "win" && (
        <p className="wordle-message win">You got it!</p>
      )}
      {gameOver === "lose" && (
        <p className="wordle-message lose">
          Answer: <strong>{answer}</strong>
        </p>
      )}
      {invalidGuess && (
        <p className="wordle-message invalid">Not in word list</p>
      )}

      <div className="wordle-keyboard">
        <div className="wordle-keyrow">
          {KEYBOARD_ROW1.split("").map((l) => (
            <Key key={l} letter={l} />
          ))}
        </div>
        <div className="wordle-keyrow">
          {KEYBOARD_ROW2.split("").map((l) => (
            <Key key={l} letter={l} />
          ))}
        </div>
        <div className="wordle-keyrow">
          <Key letter="Enter" wide label="Enter" />
          {KEYBOARD_ROW3.split("").map((l) => (
            <Key key={l} letter={l} />
          ))}
          <Key letter="Backspace" wide label="⌫" />
        </div>
      </div>
    </div>
  );
}
