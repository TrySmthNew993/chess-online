/**
 * KnightLink Perks & Mods Engine (mods.js)
 * Global Match Mods + In-Game Draftable Perks + Mods-aware Bot AI
 */
(function (global) {
  'use strict';

  const GLOBAL_MODS = [
    {
      id: 'chess960',
      icon: '🎲',
      name: 'Chess960',
      desc: 'Shuffled starting back-rank pieces'
    },
    {
      id: 'koth',
      icon: '⛰️',
      name: 'King of the Hill',
      desc: 'Reach d4/d5/e4/e5 with your King to win'
    },
    {
      id: 'fog',
      icon: '🌫️',
      name: 'Fog of War',
      desc: 'See only squares your pieces watch'
    },
    {
      id: 'atomic',
      icon: '💥',
      name: 'Atomic Captures',
      desc: 'Captures blast nearby non-Pawn pieces'
    },
    {
      id: 'portals',
      icon: '🌀',
      name: 'Portal Squares',
      desc: '2 linked teleporter squares on the board'
    },
    {
      id: 'timeChaos',
      icon: '⏳',
      name: 'Time Chaos',
      desc: '+5s on captures, -3s when checked'
    },
    {
      id: 'kingShockwave',
      icon: '⚡',
      name: 'King Shockwave',
      desc: 'Gain 1 banked blast per check (radius 1)'
    }
  ];

  const PERK_CATALOG = {
    doubleMove: {
      id: 'doubleMove',
      icon: '⚡',
      name: 'Double Move',
      desc: 'Move twice this turn (1st move cannot check)',
      targeting: 'instant'
    },
    shield: {
      id: 'shield',
      icon: '🛡️',
      name: 'Tactical Shield',
      desc: 'Protect 1 friendly piece for 1 enemy turn',
      targeting: 'single-own'
    },
    freeze: {
      id: 'freeze',
      icon: '❄️',
      name: 'Freeze Piece',
      desc: 'Lock 1 enemy non-King piece for 1 turn',
      targeting: 'single-enemy-nonking'
    },
    knightMorph: {
      id: 'knightMorph',
      icon: '🐴',
      name: 'Knight Morph',
      desc: 'Upgrade a Pawn to a Knight (or Queen on rank 6-7)',
      targeting: 'single-own-pawn'
    },
    swap: {
      id: 'swap',
      icon: '🔄',
      name: 'Swap Places',
      desc: 'Swap 2 of your own non-King pieces',
      targeting: 'double-own-nonking'
    },
    sniper: {
      id: 'sniper',
      icon: '🎯',
      name: 'Sniper Capture',
      desc: 'Snipe an enemy Pawn/Minor piece orthogonally adjacent',
      targeting: 'single-sniper-target'
    },
    recall: {
      id: 'recall',
      icon: '🛸',
      name: 'Recall',
      desc: 'Teleport a friendly non-King piece to your back 3 ranks',
      targeting: 'piece-then-back-rank'
    },
    timeSurge: {
      id: 'timeSurge',
      icon: '⏱️',
      name: 'Time Surge',
      desc: '+15s to your clock & -10s from opponent',
      targeting: 'instant'
    }
  };

  const HILL_SQUARES = ['d4', 'd5', 'e4', 'e5'];
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

  function createDefaultModsSelection() {
    return {
      chess960: false,
      koth: true,
      fog: false,
      atomic: false,
      portals: true,
      timeChaos: false,
      kingShockwave: true
    };
  }

  function createInitialMatchState(config) {
    const mods = Object.assign({}, createDefaultModsSelection(), (config && config.mods) || {});
    return {
      enabled: !!(config && config.enabled),
      mods,
      portals: (config && config.portals) ? config.portals.slice() : [],
      hands: { w: [], b: [] }, // array of perkIds (max 2)
      shockwaves: { w: 0, b: 0 }, // banked charges per side
      shields: {}, // sq -> color ('w' | 'b') protected until that color's next turn starts
      freezes: {}, // sq -> color ('w' | 'b') frozen during that color's next turn
      doubleMoveActive: false, // true when current player activated Double Move
      doubleMoveRemaining: 0, // 1 after 1st move when granted 2nd move
      perkUsedThisTurn: false,
      lastDraftPly: { w: 0, b: 0 },
      pendingDraftFor: null, // 'w' | 'b' | null
      pendingDraftChoices: [] // array of 3 perkIds
    };
  }

  function generateChess960BackRank() {
    const rank = new Array(8).fill('');
    // 1. Place two bishops on opposite-colored squares
    const lightIdx = [0, 2, 4, 6][Math.floor(Math.random() * 4)];
    const darkIdx = [1, 3, 5, 7][Math.floor(Math.random() * 4)];
    rank[lightIdx] = 'B';
    rank[darkIdx] = 'B';

    const emptyIndices = () => rank.map((v, i) => (v === '' ? i : -1)).filter((i) => i !== -1);

    // 2. Queen
    const e1 = emptyIndices();
    rank[e1[Math.floor(Math.random() * e1.length)]] = 'Q';

    // 3. Two Knights
    for (let k = 0; k < 2; k++) {
      const ek = emptyIndices();
      rank[ek[Math.floor(Math.random() * ek.length)]] = 'N';
    }

    // 4. R-K-R in remaining 3 slots
    const rem = emptyIndices();
    rank[rem[0]] = 'R';
    rank[rem[1]] = 'K';
    rank[rem[2]] = 'R';

    return rank.join('');
  }

  function generateStartingFen(useChess960) {
    if (!useChess960) {
      return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    }
    const whiteBack = generateChess960BackRank();
    const blackBack = whiteBack.toLowerCase();
    // Standard FEN castling '-' when shuffled so chess.js accepts all moves cleanly
    return `${blackBack}/pppppppp/8/8/8/8/PPPPPPPP/${whiteBack} w - - 0 1`;
  }

  function generatePortalPair() {
    const candidates = [
      ['c4', 'f5'],
      ['f4', 'c5'],
      ['b4', 'g5'],
      ['g4', 'b5'],
      ['c3', 'f6'],
      ['f3', 'c6']
    ];
    return candidates[Math.floor(Math.random() * candidates.length)].slice();
  }

  function sqToCoords(sq) {
    return {
      col: FILES.indexOf(sq[0]),
      row: RANKS.indexOf(sq[1])
    };
  }

  function coordsToSq(row, col) {
    if (row < 0 || row > 7 || col < 0 || col > 7) return null;
    return FILES[col] + RANKS[row];
  }

  function getNeighborsRadius1(sq, includeCenter = false) {
    const { row, col } = sqToCoords(sq);
    const out = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!includeCenter && dr === 0 && dc === 0) continue;
        const nSq = coordsToSq(row + dr, col + dc);
        if (nSq) out.push(nSq);
      }
    }
    return out;
  }

  function getOrthogonalNeighbors(sq) {
    const { row, col } = sqToCoords(sq);
    return [
      coordsToSq(row - 1, col),
      coordsToSq(row + 1, col),
      coordsToSq(row, col - 1),
      coordsToSq(row, col + 1)
    ].filter(Boolean);
  }

  /**
   * Computes squares visible to `viewerColor` when Fog of War is active.
   */
  function computeVisibleSquares(chess, viewerColor) {
    const visible = new Set();
    const board = chess.board();

    // Own pieces' squares are always visible
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === viewerColor) {
          const sq = coordsToSq(r, c);
          visible.add(sq);
          // Pawn diagonal capture squares + 1 step forward
          if (p.type === 'p') {
            const dir = viewerColor === 'w' ? -1 : 1;
            [coordsToSq(r + dir, c), coordsToSq(r + dir, c - 1), coordsToSq(r + dir, c + 1)].forEach((s) => {
              if (s) visible.add(s);
            });
            const startRank = viewerColor === 'w' ? 6 : 1;
            if (r === startRank && !chess.get(coordsToSq(r + dir, c))) {
              const two = coordsToSq(r + 2 * dir, c);
              if (two) visible.add(two);
            }
          }
        }
      }
    }

    // Legal move destinations for viewerColor (even if it's opponent's turn, clone FEN with viewerColor's turn)
    let probeChess = chess;
    if (chess.turn() !== viewerColor) {
      const parts = chess.fen().split(' ');
      parts[1] = viewerColor;
      parts[3] = '-';
      probeChess = new Chess();
      if (!probeChess.load(parts.join(' '))) {
        probeChess = chess;
      }
    }
    const moves = probeChess.moves({ verbose: true });
    for (let i = 0; i < moves.length; i++) {
      visible.add(moves[i].from);
      visible.add(moves[i].to);
    }

    return visible;
  }

  /**
   * Filters legal moves from `chess` respecting Freeze & Shield perks.
   */
  function filterLegalMovesForMods(chess, modState, rawMoves) {
    if (!modState || !modState.enabled) return rawMoves;
    const turn = chess.turn();

    const filtered = rawMoves.filter((m) => {
      // Cannot move a piece frozen for this turn
      if (modState.freezes[m.from] === turn) return false;
      // Cannot capture a piece shielded by the opponent
      if ((m.captured || m.flags.includes('e')) && modState.shields[m.to] && modState.shields[m.to] !== turn) {
        return false;
      }
      return true;
    });

    // Safety: if in check and filtering shielded captures leaves 0 moves while rawMoves had moves,
    // allow legal check evasion so the game doesn't falsely soft-lock
    return filtered.length > 0 || !chess.in_check() ? filtered : rawMoves;
  }

  /**
   * Returns valid target squares for a given targeted perk.
   */
  function getPerkValidTargets(chess, modState, color, perkId, firstSelectionSq = null) {
    const board = chess.board();
    const targets = [];

    if (perkId === 'shield') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (p && p.color === color) targets.push(coordsToSq(r, c));
        }
      }
    } else if (perkId === 'freeze') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (p && p.color !== color && p.type !== 'k') targets.push(coordsToSq(r, c));
        }
      }
    } else if (perkId === 'knightMorph') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (p && p.color === color && p.type === 'p') targets.push(coordsToSq(r, c));
        }
      }
    } else if (perkId === 'swap') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          const sq = coordsToSq(r, c);
          if (p && p.color === color && p.type !== 'k' && sq !== firstSelectionSq) {
            if (!firstSelectionSq || !wouldLeaveKingInCheckAfterSwap(chess, color, firstSelectionSq, sq)) {
              targets.push(sq);
            }
          }
        }
      }
    } else if (perkId === 'sniper') {
      const opp = color === 'w' ? 'b' : 'w';
      const seen = new Set();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (p && p.color === color) {
            const sq = coordsToSq(r, c);
            getOrthogonalNeighbors(sq).forEach((nSq) => {
              const np = chess.get(nSq);
              if (np && np.color === opp && (np.type === 'p' || np.type === 'n' || np.type === 'b')) {
                if (!seen.has(nSq) && !modState.shields[nSq]) {
                  seen.add(nSq);
                  targets.push(nSq);
                }
              }
            });
          }
        }
      }
    } else if (perkId === 'recall') {
      if (!firstSelectionSq) {
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = board[r][c];
            if (p && p.color === color && p.type !== 'k') targets.push(coordsToSq(r, c));
          }
        }
      } else {
        const validRows = color === 'w' ? [5, 6, 7] : [0, 1, 2]; // ranks 1-3 for W, 6-8 for B
        validRows.forEach((r) => {
          for (let c = 0; c < 8; c++) {
            const sq = coordsToSq(r, c);
            if (!chess.get(sq) && !wouldLeaveKingInCheckAfterMove(chess, color, firstSelectionSq, sq)) {
              targets.push(sq);
            }
          }
        });
      }
    }

    return targets;
  }

  function wouldLeaveKingInCheckAfterSwap(chess, color, sqA, sqB) {
    const clone = new Chess(chess.fen());
    const pA = clone.get(sqA);
    const pB = clone.get(sqB);
    if (!pA || !pB) return true;
    clone.remove(sqA);
    clone.remove(sqB);
    clone.put(pA, sqB);
    clone.put(pB, sqA);
    // Ensure turn is `color` to test `in_check()`
    if (clone.turn() !== color) {
      const parts = clone.fen().split(' ');
      parts[1] = color;
      parts[3] = '-';
      const c2 = new Chess();
      if (!c2.load(parts.join(' '))) return true;
      return c2.in_check();
    }
    return clone.in_check();
  }

  function wouldLeaveKingInCheckAfterMove(chess, color, fromSq, toSq) {
    const clone = new Chess(chess.fen());
    const p = clone.get(fromSq);
    if (!p) return true;
    clone.remove(fromSq);
    clone.put(p, toSq);
    if (clone.turn() !== color) {
      const parts = clone.fen().split(' ');
      parts[1] = color;
      parts[3] = '-';
      const c2 = new Chess();
      if (!c2.load(parts.join(' '))) return true;
      return c2.in_check();
    }
    return clone.in_check();
  }

  function findKingSquare(chess, color) {
    const b = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (p && p.color === color && p.type === 'k') {
          return coordsToSq(r, c);
        }
      }
    }
    return null;
  }

  /**
   * Executes King Shockwave: destroys all ENEMY non-King pieces in radius 1 around `color`'s King.
   * Returns list of destroyed squares.
   */
  function executeKingShockwave(chess, modState, color) {
    const kSq = findKingSquare(chess, color);
    if (!kSq || (modState.shockwaves[color] || 0) <= 0) return [];
    modState.shockwaves[color]--;

    const destroyed = [];
    const neighbors = getNeighborsRadius1(kSq, false);
    neighbors.forEach((sq) => {
      const p = chess.get(sq);
      if (p && p.color !== color && p.type !== 'k') {
        chess.remove(sq);
        delete modState.shields[sq];
        delete modState.freezes[sq];
        destroyed.push(sq);
      }
    });
    return destroyed;
  }

  /**
   * Executes Atomic Capture explosion around `captureSq` (destroys non-Pawn, non-King pieces in 3x3).
   * Returns list of destroyed squares.
   */
  function executeAtomicExplosion(chess, modState, captureSq) {
    const destroyed = [];
    const ring = getNeighborsRadius1(captureSq, true);
    ring.forEach((sq) => {
      const p = chess.get(sq);
      if (p && p.type !== 'p' && p.type !== 'k') {
        chess.remove(sq);
        delete modState.shields[sq];
        delete modState.freezes[sq];
        destroyed.push(sq);
      }
    });
    return destroyed;
  }

  /**
   * Checks if `sq` is a portal and teleports non-King piece to linked portal if empty.
   * Returns destination square or null.
   */
  function applyPortalIfTriggered(chess, modState, landedSq) {
    if (!modState.mods.portals || !modState.portals || modState.portals.length !== 2) return null;
    const [pA, pB] = modState.portals;
    let exitSq = null;
    if (landedSq === pA) exitSq = pB;
    else if (landedSq === pB) exitSq = pA;
    if (!exitSq) return null;

    const piece = chess.get(landedSq);
    if (!piece || piece.type === 'k') return null;
    if (chess.get(exitSq)) return null; // exit must be empty

    chess.remove(landedSq);
    chess.put(piece, exitSq);
    return exitSq;
  }

  /**
   * Generates 3 random draft choices from available perks.
   */
  function rollPerkChoices(chess, modState, color, unlimitedTime) {
    const allIds = Object.keys(PERK_CATALOG).filter((id) => {
      if (unlimitedTime && id === 'timeSurge') return false;
      // Don't offer perks that have zero valid targets right now
      const cfg = PERK_CATALOG[id];
      if (cfg.targeting !== 'instant') {
        if (id === 'swap' || id === 'recall') {
          return getPerkValidTargets(chess, modState, color, id, null).length >= (id === 'swap' ? 2 : 1);
        }
        return getPerkValidTargets(chess, modState, color, id, null).length > 0;
      }
      return true;
    });

    // Shuffle and pick up to 3
    for (let i = allIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = allIds[i];
      allIds[i] = allIds[j];
      allIds[j] = tmp;
    }
    return allIds.slice(0, 3);
  }

  function flipFenTurn(fen, targetColor) {
    const parts = fen.split(' ');
    parts[1] = targetColor;
    parts[3] = '-';
    return parts.join(' ');
  }

  // ==========================================
  // Mods-Aware Bot AI (adapts to ELO 200-3200 + active Mods & Perks)
  // ==========================================
  const BOT_VALS = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

  function evaluateModsBoard(chess, perspective, modState) {
    if (chess.in_checkmate()) {
      return chess.turn() === perspective ? -99999 : 99999;
    }
    if (chess.in_draw() || chess.in_stalemate()) return 0;

    // KOTH check
    if (modState.mods.koth) {
      for (let i = 0; i < HILL_SQUARES.length; i++) {
        const p = chess.get(HILL_SQUARES[i]);
        if (p && p.type === 'k') {
          return p.color === perspective ? 95000 : -95000;
        }
      }
    }

    const b = chess.board();
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        let v = BOT_VALS[p.type];
        // Slight center preference
        const centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
        if (p.type !== 'k') v += Math.round((7 - centerDist) * 4);
        if (modState.mods.koth && p.type === 'k') {
          v += Math.round((7 - centerDist) * 18);
        }
        score += p.color === perspective ? v : -v;
      }
    }
    return score;
  }

  function botChooseMoveForMods(chess, elo, modState) {
    const botColor = chess.turn();
    const rawMoves = chess.moves({ verbose: true });
    const legalMoves = filterLegalMovesForMods(chess, modState, rawMoves);
    if (legalMoves.length === 0) return null;

    // 1. Instant KOTH win check (only spot automatically above 750 ELO)
    if (modState.mods.koth) {
      const kothWin = legalMoves.find((m) => m.piece === 'k' && HILL_SQUARES.includes(m.to));
      if (kothWin && (elo >= 750 || Math.random() < 0.4)) return kothWin;
    }

    // 2. Casual & beginner slip chance so anyone can win
    if (elo <= 500 && Math.random() < 0.55) {
      return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }
    if (elo <= 850 && Math.random() < 0.25) {
      return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }
    if (elo <= 1150 && Math.random() < 0.12) {
      return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }

    const depth = elo >= 2000 ? 2 : 1;
    let noise = 0;
    if (elo <= 500) noise = 360;
    else if (elo <= 850) noise = 220;
    else if (elo <= 1200) noise = 140;
    else if (elo <= 1600) noise = 80;
    else if (elo <= 2000) noise = 35;

    const scored = [];
    for (let i = 0; i < legalMoves.length; i++) {
      const m = legalMoves[i];
      const clone = new Chess(chess.fen());
      clone.move(m);

      // Simulate atomic explosion in evaluation if enabled
      if (modState.mods.atomic && (m.captured || m.flags.includes('e'))) {
        getNeighborsRadius1(m.to, true).forEach((sq) => {
          const p = clone.get(sq);
          if (p && p.type !== 'p' && p.type !== 'k') clone.remove(sq);
        });
      }

      let sc;
      if (depth >= 2 && !clone.game_over()) {
        const oppMoves = filterLegalMovesForMods(clone, modState, clone.moves({ verbose: true }));
        if (oppMoves.length === 0) {
          sc = evaluateModsBoard(clone, botColor, modState);
        } else {
          let worst = Infinity;
          for (let j = 0; j < oppMoves.length; j++) {
            clone.move(oppMoves[j]);
            const v = evaluateModsBoard(clone, botColor, modState);
            clone.undo();
            if (v < worst) worst = v;
          }
          sc = worst;
        }
      } else {
        sc = evaluateModsBoard(clone, botColor, modState);
      }

      if (noise > 0) sc += (Math.random() * 2 - 1) * noise;
      else sc += Math.random() * 4;
      scored.push({ move: m, score: sc });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored[0].move;
  }

  /**
   * Lets the bot decide if it wants to activate a Shockwave or a Perk before moving.
   * Returns { useShockwave: bool, perkUse: { perkId, payload } | null }
   */
  function botDecidePreMoveActions(chess, elo, modState, botColor) {
    const actions = { useShockwave: false, perkUse: null };

    // 1. King Shockwave: use if in check and enemy piece is adjacent, or >=2 enemy pieces near king
    if (modState.mods.kingShockwave && (modState.shockwaves[botColor] || 0) > 0) {
      const kSq = findKingSquare(chess, botColor);
      if (kSq) {
        const adjEnemies = getNeighborsRadius1(kSq, false).filter((sq) => {
          const p = chess.get(sq);
          return p && p.color !== botColor && p.type !== 'k';
        });
        if (adjEnemies.length >= 2 || (chess.in_check() && adjEnemies.length >= 1)) {
          actions.useShockwave = true;
        }
      }
    }

    // 2. Perks in hand (scaled gently by ELO so lower bots don't overwhelm casual players)
    const hand = modState.hands[botColor] || [];
    const perkProb = elo <= 850 ? 0.25 : elo <= 1300 ? 0.4 : 0.65;
    if (hand.length > 0 && !modState.perkUsedThisTurn && Math.random() < perkProb) {
      for (let i = 0; i < hand.length; i++) {
        const pid = hand[i];
        if (pid === 'sniper') {
          const targets = getPerkValidTargets(chess, modState, botColor, 'sniper');
          if (targets.length > 0) {
            // Pick highest value target
            targets.sort((a, b) => (BOT_VALS[chess.get(b).type] || 0) - (BOT_VALS[chess.get(a).type] || 0));
            actions.perkUse = { perkId: 'sniper', payload: { targetSq: targets[0] } };
            break;
          }
        } else if (pid === 'knightMorph') {
          const pawns = getPerkValidTargets(chess, modState, botColor, 'knightMorph');
          if (pawns.length > 0) {
            actions.perkUse = { perkId: 'knightMorph', payload: { targetSq: pawns[0] } };
            break;
          }
        } else if (pid === 'freeze') {
          const enemies = getPerkValidTargets(chess, modState, botColor, 'freeze');
          if (enemies.length > 0) {
            enemies.sort((a, b) => (BOT_VALS[chess.get(b).type] || 0) - (BOT_VALS[chess.get(a).type] || 0));
            actions.perkUse = { perkId: 'freeze', payload: { targetSq: enemies[0] } };
            break;
          }
        } else if (pid === 'shield') {
          const own = getPerkValidTargets(chess, modState, botColor, 'shield').filter((sq) => chess.get(sq).type !== 'k');
          if (own.length > 0) {
            own.sort((a, b) => (BOT_VALS[chess.get(b).type] || 0) - (BOT_VALS[chess.get(a).type] || 0));
            actions.perkUse = { perkId: 'shield', payload: { targetSq: own[0] } };
            break;
          }
        } else if (pid === 'doubleMove' && !chess.in_check()) {
          actions.perkUse = { perkId: 'doubleMove', payload: {} };
          break;
        } else if (pid === 'timeSurge') {
          actions.perkUse = { perkId: 'timeSurge', payload: {} };
          break;
        }
      }
    }

    return actions;
  }

  global.ChessMods = {
    GLOBAL_MODS,
    PERK_CATALOG,
    HILL_SQUARES,
    createDefaultModsSelection,
    createInitialMatchState,
    generateStartingFen,
    generatePortalPair,
    computeVisibleSquares,
    filterLegalMovesForMods,
    getPerkValidTargets,
    executeKingShockwave,
    executeAtomicExplosion,
    applyPortalIfTriggered,
    rollPerkChoices,
    flipFenTurn,
    botChooseMoveForMods,
    botDecidePreMoveActions
  };
})(window);
