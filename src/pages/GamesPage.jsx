import { useEffect, useMemo, useRef, useState } from 'react';
import CosmicCanvas from '../components/CosmicCanvas.jsx';
import { api } from '../lib/api.js';

const HUMAN = 'X';
const AI = 'O';
const SIZE = 15;
const WIN = 5;
const DIFFICULTIES = [
  { id: 'easy', label: 'Dễ', depth: 0, noise: 0.55 },
  { id: 'normal', label: 'Thường', depth: 0, noise: 0.25 },
  { id: 'hard', label: 'Khó', depth: 1, noise: 0.07 },
  { id: 'extreme', label: 'Cực khó', depth: 2, noise: 0.0 },
];
const dirs = [[1,0],[0,1],[1,1],[1,-1]];

function idx(r, c) { return r * SIZE + c; }
function row(i) { return Math.floor(i / SIZE); }
function col(i) { return i % SIZE; }
function inBoard(r, c) { return r >= 0 && r < SIZE && c >= 0 && c < SIZE; }
function emptyBoard() { return Array.from({ length: SIZE * SIZE }, () => null); }
function checkWinner(board) {
  for (let r = 0; r < SIZE; r += 1) for (let c = 0; c < SIZE; c += 1) {
    const player = board[idx(r,c)];
    if (!player) continue;
    for (const [dr, dc] of dirs) {
      const beforeR = r - dr, beforeC = c - dc;
      if (inBoard(beforeR, beforeC) && board[idx(beforeR, beforeC)] === player) continue;
      const line = [];
      let rr = r, cc = c;
      while (inBoard(rr, cc) && board[idx(rr, cc)] === player) {
        line.push(idx(rr, cc)); rr += dr; cc += dc;
      }
      if (line.length >= WIN) return { winner: player, line: line.slice(0, WIN), draw: false };
    }
  }
  return { winner: null, line: [], draw: board.every(Boolean) };
}
function candidates(board, radius = 2) {
  const used = [];
  board.forEach((cell, i) => { if (cell) used.push(i); });
  if (!used.length) return [idx(7, 7)];
  const set = new Set();
  used.forEach((i) => {
    const r = row(i), c = col(i);
    for (let dr = -radius; dr <= radius; dr += 1) for (let dc = -radius; dc <= radius; dc += 1) {
      const rr = r + dr, cc = c + dc;
      if (inBoard(rr, cc) && !board[idx(rr, cc)]) set.add(idx(rr, cc));
    }
  });
  return [...set];
}
function localScore(board, move, player) {
  const opponent = player === AI ? HUMAN : AI;
  const r = row(move), c = col(move);
  let score = 0;
  for (const [dr, dc] of dirs) {
    let own = 1, open = 0, blocked = 0;
    for (const sign of [-1, 1]) {
      let rr = r + dr * sign, cc = c + dc * sign;
      while (inBoard(rr, cc)) {
        const cell = board[idx(rr, cc)];
        if (cell === player) own += 1;
        else {
          if (!cell) open += 1;
          if (cell === opponent) blocked += 1;
          break;
        }
        rr += dr * sign; cc += dc * sign;
      }
    }
    const base = [0, 2, 20, 180, 2000, 999999][Math.min(own, 5)];
    score += base * (open + 1) - blocked * 8;
  }
  return score;
}
function bestMove(board, difficulty) {
  const moves = candidates(board, 2);
  if (Math.random() < difficulty.noise) return moves[Math.floor(Math.random() * moves.length)];
  for (const m of moves) {
    const test = board.slice(); test[m] = AI;
    if (checkWinner(test).winner === AI) return m;
  }
  for (const m of moves) {
    const test = board.slice(); test[m] = HUMAN;
    if (checkWinner(test).winner === HUMAN) return m;
  }
  const ranked = moves.map((m) => ({
    m,
    score: localScore(board, m, AI) + localScore(board, m, HUMAN) * 1.12 + (8 - Math.hypot(row(m) - 7, col(m) - 7)) * 4,
  })).sort((a, b) => b.score - a.score);
  if (difficulty.depth <= 1) return ranked[0]?.m ?? moves[0];
  let best = ranked[0];
  for (const option of ranked.slice(0, 8)) {
    const afterAi = board.slice(); afterAi[option.m] = AI;
    const humanBest = candidates(afterAi, 2).map((m) => localScore(afterAi, m, HUMAN)).sort((a, b) => b - a)[0] || 0;
    const total = option.score - humanBest * 0.72;
    if (!best || total > best.score) best = { m: option.m, score: total };
  }
  return best?.m ?? ranked[0]?.m ?? moves[0];
}

function CaroGame({ saveHistory }) {
  const [board, setBoard] = useState(() => emptyBoard());
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[1]);
  const result = useMemo(() => checkWinner(board), [board]);
  const [message, setMessage] = useState('Bạn đi X trước. Chọn một ô trên bàn cờ.');

  const reset = () => { setBoard(emptyBoard()); setMessage('Bạn đi X trước. Chọn một ô trên bàn cờ.'); };
  const play = (i) => {
    if (board[i] || result.winner || result.draw) return;
    const next = board.slice();
    next[i] = HUMAN;
    const afterHuman = checkWinner(next);
    if (afterHuman.winner || afterHuman.draw) {
      setBoard(next);
      const text = afterHuman.winner === HUMAN ? 'Bạn thắng Caro AI.' : 'Hòa.';
      setMessage(text); saveHistory('caro', afterHuman.winner === HUMAN ? 500 : 120, afterHuman.winner || 'draw');
      return;
    }
    const move = bestMove(next, difficulty);
    next[move] = AI;
    const afterAi = checkWinner(next);
    setBoard(next);
    if (afterAi.winner || afterAi.draw) {
      const text = afterAi.winner === AI ? 'AI thắng. Thử giảm độ khó hoặc đánh lại.' : 'Hòa.';
      setMessage(text); saveHistory('caro', afterAi.winner === HUMAN ? 500 : afterAi.draw ? 120 : 30, afterAi.winner || 'draw');
    } else setMessage(`AI vừa đi hàng ${row(move)+1}, cột ${col(move)+1}.`);
  };

  return <section className="game-card-panel">
    <div className="game-toolbar">
      <div><h3>Caro AI 15x15</h3><p>{message}</p></div>
      <div className="pill-row">{DIFFICULTIES.map((d) => <button key={d.id} className={d.id === difficulty.id ? 'active' : ''} onClick={() => setDifficulty(d)}>{d.label}</button>)}<button onClick={reset}>Chơi lại</button></div>
    </div>
    <div className="caro-board" style={{ '--size': SIZE }}>
      {board.map((cell, i) => <button key={i} className={`${cell ? 'filled' : ''} ${result.line.includes(i) ? 'win' : ''}`} onClick={() => play(i)}>{cell || ''}</button>)}
    </div>
  </section>;
}

const SOLUTION = [
  [5,3,4,6,7,8,9,1,2], [6,7,2,1,9,5,3,4,8], [1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3], [4,2,6,8,5,3,7,9,1], [7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4], [2,8,7,4,1,9,6,3,5], [3,4,5,2,8,6,1,7,9]
];
function makePuzzle(level) {
  const remove = level === 'easy' ? 34 : level === 'normal' ? 46 : 55;
  const grid = SOLUTION.map((r) => r.slice());
  const locked = SOLUTION.map((r) => r.map(() => true));
  const cells = Array.from({ length: 81 }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, remove);
  cells.forEach((i) => { grid[Math.floor(i / 9)][i % 9] = 0; locked[Math.floor(i / 9)][i % 9] = false; });
  return { grid, locked };
}
function SudokuGame({ saveHistory }) {
  const [level, setLevel] = useState('normal');
  const [state, setState] = useState(() => makePuzzle('normal'));
  const [note, setNote] = useState('Điền số 1-9. Nút AI gợi ý sẽ mở một ô đúng.');
  const complete = state.grid.every((r, ri) => r.every((v, ci) => v === SOLUTION[ri][ci]));

  useEffect(() => { if (complete) { setNote('Hoàn thành Sudoku. Đã lưu lịch sử nếu backend đang bật.'); saveHistory('sudoku', 400, 'win'); } }, [complete]);
  const setCell = (r, c, value) => {
    if (state.locked[r][c]) return;
    const next = state.grid.map((row) => row.slice());
    const n = Number(value);
    next[r][c] = n >= 1 && n <= 9 ? n : 0;
    setState({ ...state, grid: next });
  };
  const hint = () => {
    const blanks = [];
    state.grid.forEach((r, ri) => r.forEach((v, ci) => { if (!v) blanks.push([ri, ci]); }));
    const cell = blanks[Math.floor(Math.random() * blanks.length)];
    if (!cell) return;
    setCell(cell[0], cell[1], SOLUTION[cell[0]][cell[1]]);
    setNote(`AI gợi ý ô hàng ${cell[0] + 1}, cột ${cell[1] + 1}.`);
  };
  const restart = (nextLevel = level) => { setLevel(nextLevel); setState(makePuzzle(nextLevel)); setNote('Puzzle mới đã tạo.'); };

  return <section className="game-card-panel sudoku-wrap">
    <div className="game-toolbar"><div><h3>Sudoku AI</h3><p>{note}</p></div><div className="pill-row">{['easy','normal','hard'].map((x) => <button key={x} className={x === level ? 'active' : ''} onClick={() => restart(x)}>{x}</button>)}<button onClick={hint}>AI gợi ý</button><button onClick={() => restart()}>Màn mới</button></div></div>
    <div className="sudoku-board">
      {state.grid.map((r, ri) => r.map((v, ci) => <input key={`${ri}-${ci}`} className={state.locked[ri][ci] ? 'locked' : ''} value={v || ''} onChange={(e) => setCell(ri, ci, e.target.value)} maxLength={1} inputMode="numeric" />))}
    </div>
  </section>;
}

function RunnerGame({ saveHistory }) {
  const canvasRef = useRef(null);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const stateRef = useRef({ player: { x: 54, y: 160, vy: 0 }, obstacles: [], keys: {}, score: 0, last: 0, over: false });

  useEffect(() => {
    const down = (e) => { stateRef.current.keys[e.key.toLowerCase()] = true; };
    const up = (e) => { stateRef.current.keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    let frame = 0;
    const loop = (time) => {
      frame = requestAnimationFrame(loop);
      const s = stateRef.current;
      const dt = Math.min(0.032, (time - (s.last || time)) / 1000);
      s.last = time;
      if (running && !s.over) {
        s.score += dt * 60;
        setScore(Math.floor(s.score));
        const p = s.player;
        if (s.keys.a || s.keys.arrowleft) p.x -= 160 * dt;
        if (s.keys.d || s.keys.arrowright) p.x += 160 * dt;
        if (s.keys.w || s.keys.arrowup || s.keys[' ']) p.vy = -145;
        p.vy += 420 * dt;
        p.y += p.vy * dt;
        p.x = Math.max(24, Math.min(180, p.x));
        if (p.y > 160) { p.y = 160; p.vy = 0; }
        if (Math.random() < 0.032) s.obstacles.push({ x: 720, y: 164 - Math.random() * 70, r: 12 + Math.random() * 18, kind: Math.random() > 0.55 ? 'ufo' : 'spike' });
        s.obstacles.forEach((o) => { o.x -= (150 + s.score * 0.22) * dt; });
        s.obstacles = s.obstacles.filter((o) => o.x > -40);
        const hit = s.obstacles.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < o.r + 16);
        if (hit) { s.over = true; setRunning(false); saveHistory('runner', Math.floor(s.score), 'lose'); }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
      g.addColorStop(0, '#121342'); g.addColorStop(1, '#050713');
      ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 80; i += 1) { ctx.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.12})`; ctx.fillRect((i * 97 + Math.floor(s.score * 3)) % 720, (i * 43) % 180, 2, 2); }
      ctx.fillStyle = '#7c5cff'; ctx.fillRect(0, 188, 720, 6);
      ctx.fillStyle = '#44d7ff'; ctx.beginPath(); ctx.arc(s.player.x, s.player.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7ac8'; ctx.fillRect(s.player.x - 8, s.player.y - 30, 16, 22);
      s.obstacles.forEach((o) => {
        ctx.fillStyle = o.kind === 'ufo' ? '#ffd166' : '#ff5d8f';
        if (o.kind === 'ufo') { ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * 1.4, o.r * 0.62, 0, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.beginPath(); ctx.moveTo(o.x, o.y - o.r); ctx.lineTo(o.x + o.r, o.y + o.r); ctx.lineTo(o.x - o.r, o.y + o.r); ctx.closePath(); ctx.fill(); }
      });
      ctx.fillStyle = '#fff'; ctx.font = '700 18px Arial'; ctx.fillText(`Score: ${Math.floor(s.score)}`, 18, 28);
      if (!running) { ctx.fillStyle = 'rgba(5,7,19,.62)'; ctx.fillRect(0, 0, 720, 220); ctx.fillStyle = '#fff'; ctx.font = '900 28px Arial'; ctx.textAlign = 'center'; ctx.fillText(s.over ? 'Game Over - bấm Chơi lại' : 'Bấm Chơi để bắt đầu', 360, 104); ctx.textAlign = 'left'; }
    };
    loop(0);
    return () => cancelAnimationFrame(frame);
  }, [running, saveHistory]);

  const start = () => { stateRef.current = { player: { x: 54, y: 160, vy: 0 }, obstacles: [], keys: {}, score: 0, last: 0, over: false }; setScore(0); setRunning(true); };
  return <section className="game-card-panel">
    <div className="game-toolbar"><div><h3>Runner né quái vật</h3><p>Điều khiển bằng A/D hoặc mũi tên, W/Space để nhảy. Score: {score}</p></div><div className="pill-row"><button onClick={start}>Chơi lại</button><button onClick={() => setRunning((v) => !v)}>{running ? 'Tạm dừng' : 'Chơi'}</button></div></div>
    <canvas className="runner-canvas" ref={canvasRef} width={720} height={220} />
  </section>;
}

export default function GamesPage() {
  const [game, setGame] = useState('caro');
  const [apiNote, setApiNote] = useState('Lịch sử game sẽ lưu nếu backend đang chạy.');
  const saveHistory = async (gameName, score, result) => {
    try {
      await api.saveGameHistory({ userId: 'guest-web', game: gameName, score, coins: Math.max(1, Math.floor(score / 20)), result });
      setApiNote(`Đã lưu lịch sử ${gameName} lên backend.`);
    } catch (err) {
      setApiNote(`Chưa lưu backend: ${err.message}`);
    }
  };
  return <div className="page-wrap games-page">
    <CosmicCanvas variant="games" />
    <section className="page-hero compact"><p className="eyebrow">GAME PORT FROM MOBILE</p><h1>Game web có animation 3D nền</h1><p>Đã đưa các game chính sang web: Caro AI, Sudoku AI và Runner. Mỗi game có nền không gian tương tác, điểm chơi lưu qua API game-history khi backend bật.</p><small>{apiNote}</small></section>
    <div className="game-tabs">{[['caro','Caro AI'], ['sudoku','Sudoku AI'], ['runner','Runner']].map(([id, label]) => <button key={id} className={game === id ? 'active' : ''} onClick={() => setGame(id)}>{label}</button>)}</div>
    {game === 'caro' ? <CaroGame saveHistory={saveHistory} /> : null}
    {game === 'sudoku' ? <SudokuGame saveHistory={saveHistory} /> : null}
    {game === 'runner' ? <RunnerGame saveHistory={saveHistory} /> : null}
  </div>;
}
