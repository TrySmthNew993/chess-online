/**
 * KnightLink Chess — Static P2P & Local Chess App
 * Works on GitHub Pages with WebRTC (PeerJS) + Chess.js
 */

// Crisp SVG vectors for standard tournament chess pieces
const PIECE_SVGS = {
  wP: `<svg viewBox="0 0 45 45" class="piece"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  wR: `<svg viewBox="0 0 45 45" class="piece"><g fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
  wN: `<svg viewBox="0 0 45 45" class="piece"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zM14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#000"/></g></svg>`,
  wB: `<svg viewBox="0 0 45 45" class="piece"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
  wQ: `<svg viewBox="0 0 45 45" class="piece"><g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
  wK: `<svg viewBox="0 0 45 45" class="piece"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
  bP: `<svg viewBox="0 0 45 45" class="piece"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#1e293b" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  bR: `<svg viewBox="0 0 45 45" class="piece"><g fill="#1e293b" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-linejoin="miter"/></g></svg>`,
  bN: `<svg viewBox="0 0 45 45" class="piece"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#1e293b"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#1e293b"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zM14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#cbd5e1" stroke="#cbd5e1"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#cbd5e1" stroke="none"/></g></svg>`,
  bB: `<svg viewBox="0 0 45 45" class="piece"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e293b" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#cbd5e1" stroke-linejoin="miter"/></g></svg>`,
  bQ: `<svg viewBox="0 0 45 45" class="piece"><g fill="#1e293b" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e293b" stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#cbd5e1"/></g></svg>`,
  bK: `<svg viewBox="0 0 45 45" class="piece"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e293b" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e293b"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#cbd5e1"/></g></svg>`
};

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PIECE_UNICODE = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' }
};

// Web Audio synthesizer for zero-dependency sound effects
class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  tone(freq, duration = 0.08, type = 'sine', gainVal = 0.14, delay = 0) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {}
  }

  move() {
    this.tone(240, 0.07, 'triangle', 0.18);
  }

  capture() {
    this.tone(160, 0.09, 'sawtooth', 0.16);
    this.tone(310, 0.06, 'triangle', 0.14, 0.03);
  }

  check() {
    this.tone(580, 0.12, 'sine', 0.2);
    this.tone(440, 0.15, 'sine', 0.15, 0.09);
  }

  gameOver() {
    this.tone(330, 0.14, 'triangle', 0.18, 0);
    this.tone(392, 0.14, 'triangle', 0.18, 0.12);
    this.tone(523, 0.28, 'triangle', 0.2, 0.24);
  }
}

const sfx = new SoundFX();

const NAMED_BOTS = {
  kvadromech: {
    id: 'kvadromech',
    name: 'Квадромеч',
    elo: 2500,
    avatar: 'assets/bot-kvadromech.svg',
    replicaBefore: 'Marat?',
    replicaWon: 'Eso es Revolución Francesa',
    replicaLost: 'A estudiar.'
  },
  kandaliha: {
    id: 'kandaliha',
    name: 'Кандалиха',
    elo: 2800,
    avatar: 'assets/bot-kandaliha.svg',
    replicaBefore: 'Exam…',
    replicaWon: 'Hoy es el dia de las notas, jajajaja',
    replicaLost: 'Has usado el movil sin permiso'
  },
  peres: {
    id: 'peres',
    name: 'Перес',
    elo: 1500,
    avatar: 'assets/bot-peres.svg',
    replicaBefore: 'Are you with me guys?',
    replicaWon: 'Easy peasy!',
    replicaLost: 'This was a rocket science…'
  }
};

const BOT_ELO_TITLES = {
  200: 'Beginner',
  300: 'Beginner',
  400: 'Beginner',
  500: 'Novice',
  600: 'Novice',
  700: 'Novice',
  800: 'Intermediate',
  900: 'Intermediate',
  1000: 'Intermediate',
  1100: 'Intermediate',
  1200: 'Intermediate',
  1300: 'Advanced',
  1400: 'Advanced',
  1500: 'Advanced',
  1600: 'Expert',
  1700: 'Expert',
  1800: 'Expert',
  1900: 'Expert',
  2000: 'Candidate Master',
  2100: 'Master',
  2200: 'National Master',
  2300: 'FIDE Master',
  2400: 'FIDE Master',
  2500: 'International Master',
  2600: 'International Master',
  2700: 'Grandmaster',
  2800: 'Grandmaster',
  2900: 'Super GM',
  3000: 'Super GM',
  3100: 'Engine',
  3200: 'Maximum'
};

// Main Application State
const state = {
  chess: new Chess(),
  mode: 'local', // 'local' | 'online-host' | 'online-join' | 'bot'
  setupTab: 'online-host',
  myColor: 'w', // 'w' | 'b' (in online & bot modes)
  hostColorPref: 'w', // 'w' | 'b' | 'random'
  flipped: false,
  autoFlipLocal: false,

  // Bot mode state
  selectedBotId: 'kvadromech', // 'kvadromech' | 'kandaliha' | 'peres' | 'custom'
  botElo: 1200,
  botThinking: false,
  botSessionId: 0,

  // Selection & legal moves
  selectedSquare: null,
  legalMoves: [],
  lastMove: null, // { from, to }
  pendingPromotion: null, // { from, to }

  // Timer settings
  timeMinutes: 10,
  timeIncrement: 0,
  isCustomTimer: false,
  unlimitedTime: false,
  clocks: { w: 600000, b: 600000 }, // milliseconds
  clockInterval: null,
  lastTickTime: null,
  gameActive: false,
  gameOverReason: null,

  // Online room state (see net.js)
  net: null,
  roomCode: null,
  connected: false,
  everConnected: false,
  gameId: null,
  joinHelloTimer: null,
  joinTimeoutId: null,

  // Perks & Mods state (see mods.js)
  modsLobbyEnabled: false,
  modsLobbySelection: window.ChessMods ? window.ChessMods.createDefaultModsSelection() : {},
  modsConfigSnapshot: null,
  modState: null,
  moveLog: [],
  activePerkTargeting: null
};

// DOM Elements
const els = {
  board: document.getElementById('chessboard'),
  topPlayerBar: document.getElementById('topPlayerBar'),
  bottomPlayerBar: document.getElementById('bottomPlayerBar'),
  topPlayerName: document.getElementById('topPlayerName'),
  bottomPlayerName: document.getElementById('bottomPlayerName'),
  topAvatar: document.getElementById('topAvatar'),
  bottomAvatar: document.getElementById('bottomAvatar'),
  topClock: document.getElementById('topClock'),
  bottomClock: document.getElementById('bottomClock'),
  topCaptured: document.getElementById('topCaptured'),
  bottomCaptured: document.getElementById('bottomCaptured'),
  topMaterialBadge: document.getElementById('topMaterialBadge'),
  bottomMaterialBadge: document.getElementById('bottomMaterialBadge'),

  turnDot: document.getElementById('turnDot'),
  statusText: document.getElementById('statusText'),
  modeTag: document.getElementById('modeTag'),
  timerTag: document.getElementById('timerTag'),
  engineTag: document.getElementById('engineTag'),
  modsTag: document.getElementById('modsTag'),
  movesList: document.getElementById('movesList'),

  roomBanner: document.getElementById('roomBanner'),
  displayRoomCode: document.getElementById('displayRoomCode'),
  roomHintText: document.getElementById('roomHintText'),
  copyCodeBtn: document.getElementById('copyCodeBtn'),
  copyLinkBtn: document.getElementById('copyLinkBtn'),
  connectionPill: document.getElementById('connectionPill'),
  connStatusText: document.getElementById('connStatusText'),

  promotionOverlay: document.getElementById('promotionOverlay'),
  promotionOptions: document.getElementById('promotionOptions'),
  gameOverOverlay: document.getElementById('gameOverOverlay'),
  gameOverIcon: document.getElementById('gameOverIcon'),
  gameOverTitle: document.getElementById('gameOverTitle'),
  gameOverSubtitle: document.getElementById('gameOverSubtitle'),
  gameOverReplica: document.getElementById('gameOverReplica'),
  closeGameOverBtn: document.getElementById('closeGameOverBtn'),
  rematchBtn: document.getElementById('rematchBtn'),
  newSetupBtn: document.getElementById('newSetupBtn'),

  botChatBubble: document.getElementById('botChatBubble'),
  botChatAvatar: document.getElementById('botChatAvatar'),
  botChatName: document.getElementById('botChatName'),
  botChatQuote: document.getElementById('botChatQuote'),

  offerDrawBtn: document.getElementById('offerDrawBtn'),
  resignBtn: document.getElementById('resignBtn'),
  drawOfferBanner: document.getElementById('drawOfferBanner'),
  acceptDrawBtn: document.getElementById('acceptDrawBtn'),
  declineDrawBtn: document.getElementById('declineDrawBtn'),

  soundToggleBtn: document.getElementById('soundToggleBtn'),
  flipBoardBtn: document.getElementById('flipBoardBtn'),
  menuModalBtn: document.getElementById('menuModalBtn'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  copyPgnBtn: document.getElementById('copyPgnBtn'),

  // Modal Elements
  setupModal: document.getElementById('setupModal'),
  closeSetupModalBtn: document.getElementById('closeSetupModalBtn'),
  modeTabs: document.querySelectorAll('.mode-tab'),
  joinRoomSection: document.getElementById('joinRoomSection'),
  joinCodeInput: document.getElementById('joinCodeInput'),
  gameSettingsSection: document.getElementById('gameSettingsSection'),
  timerChips: document.querySelectorAll('.timer-chip'),
  customTimerRow: document.getElementById('customTimerRow'),
  customMinInput: document.getElementById('customMinInput'),
  customIncInput: document.getElementById('customIncInput'),
  colorSelectSection: document.getElementById('colorSelectSection'),
  colorBtns: document.querySelectorAll('.color-btn'),
  localOptionsSection: document.getElementById('localOptionsSection'),
  autoFlipCheckbox: document.getElementById('autoFlipCheckbox'),
  botSelectSection: document.getElementById('botSelectSection'),
  botCards: document.querySelectorAll('.bot-card'),
  botProfilePreview: document.getElementById('botProfilePreview'),
  previewBotImg: document.getElementById('previewBotImg'),
  previewBotName: document.getElementById('previewBotName'),
  previewBotElo: document.getElementById('previewBotElo'),
  previewBotReplica: document.getElementById('previewBotReplica'),
  customBotEloRow: document.getElementById('customBotEloRow'),
  customBotCardElo: document.getElementById('customBotCardElo'),
  botEloSlider: document.getElementById('botEloSlider'),
  botEloLabel: document.getElementById('botEloLabel'),
  perksModsToggle: document.getElementById('perksModsToggle'),
  modsPickerSection: document.getElementById('modsPickerSection'),
  modsGrid: document.getElementById('modsGrid'),
  toggleAllModsBtn: document.getElementById('toggleAllModsBtn'),
  perkTargetBanner: document.getElementById('perkTargetBanner'),
  perkTargetText: document.getElementById('perkTargetText'),
  cancelPerkTargetBtn: document.getElementById('cancelPerkTargetBtn'),
  perkDraftOverlay: document.getElementById('perkDraftOverlay'),
  perkDraftTitle: document.getElementById('perkDraftTitle'),
  perkChoicesGrid: document.getElementById('perkChoicesGrid'),
  perksBar: document.getElementById('perksBar'),
  perksTurnHint: document.getElementById('perksTurnHint'),
  perkHandSlots: document.getElementById('perkHandSlots'),
  shockwaveBtn: document.getElementById('shockwaveBtn'),
  shockwaveCount: document.getElementById('shockwaveCount'),
  setupErrorMsg: document.getElementById('setupErrorMsg'),
  startActionBtn: document.getElementById('startActionBtn')
};

// Optional debug/test URL params: ?net=p2p,relay,lan  &relayonly=1
const NET_URL_PARAMS = new URLSearchParams(window.location.search);
const NET_TRANSPORTS = (NET_URL_PARAMS.get('net') || '').split(',').map((x) => x.trim()).filter(Boolean);
const NET_RELAY_ONLY = NET_URL_PARAMS.get('relayonly') === '1';

// Initialize App
function init() {
  bindEvents();
  renderModsLobby();
  selectBotProfile(state.selectedBotId);
  checkUrlRoomInvite();
  renderBoard();
  updateUI();
  if (window.StockfishEngine) {
    window.StockfishEngine.ensureInitialized().then(() => {
      if (isBotMode()) updateStatusCard();
    });
  }
}

function extractRoomCode(raw) {
  if (!raw) return '';
  const trimmed = raw.trim();
  const match = trimmed.match(/[?&]room=([A-Za-z0-9_-]+)/i);
  const candidate = match ? match[1] : trimmed;
  return candidate.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  fallbackCopy(text);
  return Promise.resolve();
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(ta);
}

function checkUrlRoomInvite() {
  const params = new URLSearchParams(window.location.search);
  const invitedRoom = params.get('room');
  if (invitedRoom) {
    const cleanCode = extractRoomCode(invitedRoom);
    if (cleanCode) {
      switchSetupTab('online-join');
      els.joinCodeInput.value = cleanCode;
      els.setupModal.classList.remove('hidden');
    }
  }
}

function bindEvents() {
  // Topbar controls
  els.soundToggleBtn.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    els.soundToggleBtn.textContent = sfx.enabled ? '🔊' : '🔇';
  });

  els.flipBoardBtn.addEventListener('click', () => {
    state.flipped = !state.flipped;
    renderBoard();
    updatePlayerBars();
  });

  els.menuModalBtn.addEventListener('click', () => {
    els.setupErrorMsg.classList.add('hidden');
    els.setupModal.classList.remove('hidden');
  });

  els.brandHomeBtn.addEventListener('click', () => {
    els.setupModal.classList.remove('hidden');
  });

  els.closeSetupModalBtn.addEventListener('click', () => {
    els.setupModal.classList.add('hidden');
  });

  // Setup modal tabs
  els.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchSetupTab(tab.dataset.mode);
    });
  });

  // Timer chips
  els.timerChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      els.timerChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      if (chip.dataset.min === 'custom') {
        state.isCustomTimer = true;
        els.customTimerRow.classList.remove('hidden');
      } else {
        state.isCustomTimer = false;
        els.customTimerRow.classList.add('hidden');
        state.timeMinutes = parseInt(chip.dataset.min, 10);
        state.timeIncrement = parseInt(chip.dataset.inc, 10);
      }
    });
  });

  // Color picker
  els.colorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.colorBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.hostColorPref = btn.dataset.color;
    });
  });

  // Bot profile cards
  els.botCards.forEach((card) => {
    card.addEventListener('click', () => {
      selectBotProfile(card.dataset.bot);
    });
  });

  // Custom bot ELO slider
  els.botEloSlider.addEventListener('input', () => {
    const elo = parseInt(els.botEloSlider.value, 10);
    state.botElo = elo;
    const title = BOT_ELO_TITLES[elo] || 'Custom';
    els.botEloLabel.textContent = `${elo} ELO — ${title}`;
    els.customBotCardElo.textContent = `${elo} ELO`;
  });

  // Start action button
  els.startActionBtn.addEventListener('click', handleStartAction);

  els.joinCodeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleStartAction();
    }
  });

  // Copy Room Code & Invite Link
  els.copyCodeBtn.addEventListener('click', () => {
    if (!state.roomCode) return;
    copyToClipboard(state.roomCode);
    flashButtonText(els.copyCodeBtn, 'Copied!');
  });

  els.copyLinkBtn.addEventListener('click', () => {
    if (!state.roomCode) return;
    const url = new URL(window.location.href);
    url.searchParams.set('room', state.roomCode);
    copyToClipboard(url.toString());
    flashButtonText(els.copyLinkBtn, 'Link Copied!');
  });

  els.copyPgnBtn.addEventListener('click', () => {
    const pgn = state.chess.pgn() || 'No moves played';
    copyToClipboard(pgn);
    flashButtonText(els.copyPgnBtn, 'Copied!');
  });

  // Game actions
  els.resignBtn.addEventListener('click', () => {
    if (!state.gameActive) return;
    const resigningColor = isOnlineMode() || isBotMode() ? state.myColor : state.chess.turn();
    const winner = resigningColor === 'w' ? 'Black' : 'White';
    const botResult = isBotMode() ? 'won' : null;
    endGame('Resignation', `${winner} wins by resignation`, '🏳️', botResult);
    sendPeerData({ type: 'resign', color: resigningColor });
  });

  els.offerDrawBtn.addEventListener('click', () => {
    if (!state.gameActive) return;
    if (isOnlineMode()) {
      sendPeerData({ type: 'draw-offer' });
      flashButtonText(els.offerDrawBtn, 'Offer Sent');
    } else {
      endGame('Draw Agreed', 'Game drawn by mutual agreement', '🤝');
    }
  });

  els.acceptDrawBtn.addEventListener('click', () => {
    els.drawOfferBanner.classList.add('hidden');
    endGame('Draw Agreed', 'Game drawn by mutual agreement', '🤝');
    sendPeerData({ type: 'draw-accept' });
  });

  els.declineDrawBtn.addEventListener('click', () => {
    els.drawOfferBanner.classList.add('hidden');
    sendPeerData({ type: 'draw-decline' });
  });

  els.rematchBtn.addEventListener('click', () => {
    if (isOnlineMode()) {
      if (!state.connected) {
        els.gameOverOverlay.classList.add('hidden');
        els.setupModal.classList.remove('hidden');
        return;
      }
      // Swap colors on rematch
      const newMyColor = state.myColor === 'w' ? 'b' : 'w';
      const rematchId = newGameId();
      state.gameId = rematchId;
      const modsCfg = buildModsConfigSnapshot();
      state.modsConfigSnapshot = modsCfg;
      startNewBoardSession({
        myColor: newMyColor,
        minutes: state.timeMinutes,
        increment: state.timeIncrement,
        modsConfig: modsCfg
      });
      sendPeerData({
        type: 'rematch',
        gameId: rematchId,
        hostColor: newMyColor,
        minutes: state.timeMinutes,
        increment: state.timeIncrement,
        modsConfig: modsCfg
      });
    } else if (isBotMode()) {
      const newMyColor = state.myColor === 'w' ? 'b' : 'w';
      const modsCfg = buildModsConfigSnapshot();
      state.modsConfigSnapshot = modsCfg;
      startNewBoardSession({
        myColor: newMyColor,
        minutes: state.timeMinutes,
        increment: state.timeIncrement,
        modsConfig: modsCfg
      });
      if (state.chess.turn() !== state.myColor) {
        scheduleBotMove();
      }
    } else {
      const modsCfg = buildModsConfigSnapshot();
      state.modsConfigSnapshot = modsCfg;
      startNewBoardSession({
        myColor: 'w',
        minutes: state.timeMinutes,
        increment: state.timeIncrement,
        modsConfig: modsCfg
      });
    }
  });

  els.newSetupBtn.addEventListener('click', () => {
    els.gameOverOverlay.classList.add('hidden');
    els.setupModal.classList.remove('hidden');
  });

  els.closeGameOverBtn.addEventListener('click', () => {
    els.gameOverOverlay.classList.add('hidden');
  });

  // Perks & Mods Lobby Controls
  els.perksModsToggle.addEventListener('change', () => {
    state.modsLobbyEnabled = els.perksModsToggle.checked;
    els.modsPickerSection.classList.toggle('hidden', !state.modsLobbyEnabled);
  });

  els.toggleAllModsBtn.addEventListener('click', () => {
    if (!window.ChessMods) return;
    const allSelected = window.ChessMods.GLOBAL_MODS.every((m) => state.modsLobbySelection[m.id]);
    window.ChessMods.GLOBAL_MODS.forEach((m) => {
      state.modsLobbySelection[m.id] = !allSelected;
    });
    renderModsLobby();
  });

  els.cancelPerkTargetBtn.addEventListener('click', () => {
    cancelPerkTargeting();
  });

  els.shockwaveBtn.addEventListener('click', () => {
    activateKingShockwave(true);
  });
}

function flashButtonText(btn, tempText) {
  const orig = btn.textContent;
  btn.textContent = tempText;
  setTimeout(() => {
    btn.textContent = orig;
  }, 1500);
}

function switchSetupTab(tabMode) {
  state.setupTab = tabMode;
  els.modeTabs.forEach((t) => {
    t.classList.toggle('active', t.dataset.mode === tabMode);
  });
  els.setupErrorMsg.classList.add('hidden');
  els.startActionBtn.disabled = false;

  if (tabMode === 'online-host') {
    els.botSelectSection.classList.add('hidden');
    els.joinRoomSection.classList.add('hidden');
    els.gameSettingsSection.classList.remove('hidden');
    els.colorSelectSection.classList.remove('hidden');
    els.localOptionsSection.classList.add('hidden');
    els.startActionBtn.textContent = 'Create Room & Get Link';
  } else if (tabMode === 'online-join') {
    els.botSelectSection.classList.add('hidden');
    els.joinRoomSection.classList.remove('hidden');
    els.gameSettingsSection.classList.add('hidden');
    els.startActionBtn.textContent = 'Join Friend’s Room';
  } else if (tabMode === 'local') {
    els.botSelectSection.classList.add('hidden');
    els.joinRoomSection.classList.add('hidden');
    els.gameSettingsSection.classList.remove('hidden');
    els.colorSelectSection.classList.add('hidden');
    els.localOptionsSection.classList.remove('hidden');
    els.startActionBtn.textContent = 'Start Local Game';
  } else if (tabMode === 'bot') {
    els.botSelectSection.classList.remove('hidden');
    els.joinRoomSection.classList.add('hidden');
    els.gameSettingsSection.classList.remove('hidden');
    els.colorSelectSection.classList.remove('hidden');
    els.localOptionsSection.classList.add('hidden');
    els.startActionBtn.textContent = 'Start Game vs Bot';
  }
}

function readTimerConfig() {
  if (state.isCustomTimer) {
    const mins = Math.max(1, Math.min(180, parseInt(els.customMinInput.value, 10) || 10));
    const inc = Math.max(0, Math.min(60, parseInt(els.customIncInput.value, 10) || 0));
    state.timeMinutes = mins;
    state.timeIncrement = inc;
  }
  state.unlimitedTime = state.timeMinutes === 0;
}

function handleStartAction() {
  els.setupErrorMsg.classList.add('hidden');
  readTimerConfig();

  if (state.setupTab === 'local') {
    cleanupPeer();
    state.mode = 'local';
    state.autoFlipLocal = els.autoFlipCheckbox.checked;
    const modsCfg = buildModsConfigSnapshot();
    state.modsConfigSnapshot = modsCfg;
    els.roomBanner.classList.add('hidden');
    els.connectionPill.classList.add('hidden');
    els.setupModal.classList.add('hidden');
    startNewBoardSession({
      myColor: 'w',
      minutes: state.timeMinutes,
      increment: state.timeIncrement,
      modsConfig: modsCfg
    });
  } else if (state.setupTab === 'bot') {
    cleanupPeer();
    state.mode = 'bot';
    const modsCfg = buildModsConfigSnapshot();
    state.modsConfigSnapshot = modsCfg;
    let playerColor = state.hostColorPref;
    if (playerColor === 'random') {
      playerColor = Math.random() < 0.5 ? 'w' : 'b';
    }
    els.roomBanner.classList.add('hidden');
    els.connectionPill.classList.add('hidden');
    els.setupModal.classList.add('hidden');
    startNewBoardSession({
      myColor: playerColor,
      minutes: state.timeMinutes,
      increment: state.timeIncrement,
      modsConfig: modsCfg
    });
    if (state.chess.turn() !== state.myColor) {
      scheduleBotMove();
    }
  } else if (state.setupTab === 'online-host') {
    state.modsConfigSnapshot = buildModsConfigSnapshot();
    initHostRoom();
  } else if (state.setupTab === 'online-join') {
    const code = extractRoomCode(els.joinCodeInput.value);
    els.joinCodeInput.value = code;
    if (!code || code.length < 4) {
      showSetupError('Please enter a valid room code or invite link from your friend.');
      return;
    }
    initJoinRoom(code);
  }
}

function showSetupError(msg) {
  els.setupErrorMsg.textContent = msg;
  els.setupErrorMsg.classList.remove('hidden');
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// ==========================================
// Online Rooms (multi-transport: P2P WebRTC + Relay + LAN server, see net.js)
// ==========================================
function newGameId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function clearJoinTimers() {
  if (state.joinTimeoutId) {
    clearTimeout(state.joinTimeoutId);
    state.joinTimeoutId = null;
  }
  if (state.joinHelloTimer) {
    clearInterval(state.joinHelloTimer);
    state.joinHelloTimer = null;
  }
}

function cleanupPeer() {
  clearJoinTimers();
  if (state.net) {
    try { state.net.close(); } catch (_) {}
    state.net = null;
  }
  state.connected = false;
  state.everConnected = false;
  state.gameId = null;
}

function createNetSession(role, code) {
  if (typeof NetSession === 'undefined') {
    throw new Error('Networking module failed to load. Please reload the page.');
  }
  return new NetSession({
    role,
    code,
    transports: NET_TRANSPORTS,
    relayOnly: NET_RELAY_ONLY,
    onMessage: handlePeerMessage,
    onStatus: handleNetStatus
  });
}

function resetStartButton() {
  els.startActionBtn.disabled = false;
  switchSetupTab(state.setupTab);
}

async function initHostRoom() {
  cleanupPeer();
  state.mode = 'online-host';
  state.roomCode = generateRoomCode();
  els.startActionBtn.disabled = true;
  els.startActionBtn.textContent = 'Creating Room...';

  let net;
  try {
    net = createNetSession('host', state.roomCode);
    state.net = net;
    await net.start();
  } catch (err) {
    if (state.net === net) cleanupPeer();
    resetStartButton();
    showSetupError(`Could not open a room: ${err.message || err}. Check your internet connection and try again.`);
    return;
  }
  if (state.net !== net) return; // superseded

  resetStartButton();
  els.setupModal.classList.add('hidden');

  let hostColor = state.hostColorPref;
  if (hostColor === 'random') hostColor = Math.random() < 0.5 ? 'w' : 'b';

  els.roomBanner.classList.remove('hidden');
  els.displayRoomCode.textContent = state.roomCode;
  setConnectionStatus('waiting', 'Waiting for friend...');

  startNewBoardSession({
    myColor: hostColor,
    minutes: state.timeMinutes,
    increment: state.timeIncrement,
    waitingForPeer: true,
    modsConfig: state.modsConfigSnapshot
  });
  updateRoomHint();
}

async function initJoinRoom(code) {
  cleanupPeer();
  state.mode = 'online-join';
  state.roomCode = code;
  els.startActionBtn.disabled = true;
  els.startActionBtn.textContent = 'Connecting...';

  let net;
  try {
    net = createNetSession('guest', code);
    state.net = net;
    await net.start();
  } catch (err) {
    if (state.net === net) cleanupPeer();
    resetStartButton();
    showSetupError(`Could not connect: ${err.message || err}. Check your internet connection and try again.`);
    return;
  }
  if (state.net !== net) return;

  els.startActionBtn.textContent = 'Looking for room...';

  // Keep knocking until the host answers with init-game
  const knock = () => sendPeerData({ type: 'join-hello' });
  knock();
  state.joinHelloTimer = setInterval(knock, 1500);

  state.joinTimeoutId = setTimeout(() => {
    if (state.net === net && !state.gameId) {
      cleanupPeer();
      state.mode = 'local';
      resetStartButton();
      showSetupError(`Room "${code}" was not found or is not responding. Make sure your friend still has the room open and the code is correct.`);
    }
  }, 25000);
}

function hostSendInitGame() {
  sendPeerData({
    type: 'init-game',
    gameId: state.gameId,
    guestColor: state.myColor === 'w' ? 'b' : 'w',
    minutes: state.timeMinutes,
    increment: state.timeIncrement,
    modsConfig: state.modsConfigSnapshot,
    pgn: state.chess.history().length ? state.chess.pgn() : '',
    fen: isModsEnabled() ? state.chess.fen() : '',
    modSnapshot: isModsEnabled() ? serializeModSnapshot() : null,
    clocks: state.clocks,
    over: !state.gameActive && !!state.gameOverReason
  });
}

function handleNetStatus({ connected }) {
  if (!isOnlineMode()) return;
  const wasConnected = state.connected;
  state.connected = connected;

  if (connected) {
    if (state.gameId || state.mode === 'online-host') {
      setConnectionStatus('connected', 'Friend Connected');
    }
    if (!wasConnected && state.everConnected && state.gameId) {
      // Recovered after a drop: resync in both directions
      sendPeerData({ type: 'sync-request' });
      if (state.mode === 'online-join') sendPeerData({ type: 'join-hello' });
    }
  } else if (wasConnected || state.everConnected) {
    setConnectionStatus('disconnected', 'Connection lost — reconnecting...');
  }

  updateRoomHint();
  updateUI();
}

function updateRoomHint() {
  if (!isOnlineMode() || !state.net) return;
  const via = state.net.describe();
  const ready = state.net.describe(state.net.readyTransports());
  if (state.connected) {
    els.roomHintText.textContent = `Connected via ${via || ready}.`;
  } else if (state.everConnected) {
    els.roomHintText.textContent = 'Friend connection lost. Trying to reconnect automatically...';
  } else if (state.mode === 'online-host') {
    els.roomHintText.textContent = `Room open (${ready}). Share the code or invite link — works on the same Wi-Fi or any other network.`;
  } else {
    els.roomHintText.textContent = `Joining room (${ready})...`;
  }
}

function loadGameFromPgn(pgn, clocks) {
  if (!pgn) return false;
  const ok = state.chess.load_pgn(pgn);
  if (!ok) return false;
  const hist = state.chess.history({ verbose: true });
  const last = hist[hist.length - 1];
  state.lastMove = last ? { from: last.from, to: last.to } : null;
  state.selectedSquare = null;
  state.legalMoves = [];
  if (clocks && !state.unlimitedTime) state.clocks = { w: clocks.w, b: clocks.b };
  if (hist.length >= 1 && state.gameActive && !state.unlimitedTime) startClockIfNeeded();
  renderBoard();
  updateUI();
  checkGameOverConditions();
  return true;
}

function handlePeerMessage(data) {
  if (!data || !data.type) return;
  const sameGame = !data.gameId || !state.gameId || data.gameId === state.gameId;

  switch (data.type) {
    case 'join-hello': {
      if (state.mode !== 'online-host') break;
      const firstJoin = !state.gameId;
      if (firstJoin) {
        state.gameId = newGameId();
        state.gameActive = true;
        state.everConnected = true;
        sfx.gameOver();
      }
      hostSendInitGame();
      setConnectionStatus('connected', 'Friend Connected');
      updateRoomHint();
      updateUI();
      break;
    }

    case 'init-game': {
      if (state.mode !== 'online-join') break;
      const firstInit = !state.gameId;
      clearJoinTimers();
      if (data.gameId !== state.gameId) {
        state.gameId = data.gameId;
        state.timeMinutes = data.minutes;
        state.timeIncrement = data.increment;
        state.unlimitedTime = data.minutes === 0;
        state.modsConfigSnapshot = data.modsConfig || null;
        startNewBoardSession({
          myColor: data.guestColor,
          minutes: data.minutes,
          increment: data.increment,
          waitingForPeer: false,
          modsConfig: data.modsConfig
        });
        if (data.modSnapshot) {
          applyModSnapshot(data.fen, data.modSnapshot, data.clocks);
        } else if (data.pgn) {
          loadGameFromPgn(data.pgn, data.clocks);
        }
      } else if (data.modSnapshot) {
        applyModSnapshot(data.fen, data.modSnapshot, data.clocks);
      } else if (data.pgn) {
        // Reconnect: adopt host's position if it is ahead of ours
        const tmp = new Chess();
        if (tmp.load_pgn(data.pgn) && tmp.history().length > state.chess.history().length) {
          loadGameFromPgn(data.pgn, data.clocks);
        }
      }
      state.everConnected = true;
      resetStartButton();
      els.setupModal.classList.add('hidden');
      els.roomBanner.classList.remove('hidden');
      els.displayRoomCode.textContent = state.roomCode;
      setConnectionStatus('connected', 'Friend Connected');
      if (firstInit) sfx.gameOver();
      updateRoomHint();
      updateUI();
      break;
    }

    case 'move': {
      if (!sameGame || !state.gameId) break;
      if (isModsEnabled()) {
        const expectedPly = state.moveLog.length + 1;
        const ply = typeof data.ply === 'number' ? data.ply : expectedPly;
        if (ply <= state.moveLog.length) break;
        if (ply > expectedPly) {
          sendPeerData({ type: 'sync-request' });
          break;
        }
        applyMoveOnBoard(data.from, data.to, data.promotion, false);
        if (data.clocks && !state.unlimitedTime) {
          state.clocks = { w: data.clocks.w, b: data.clocks.b };
          renderClocks();
        }
        break;
      }
      const len = state.chess.history().length;
      const ply = typeof data.ply === 'number' ? data.ply : len + 1;
      if (ply <= len) break; // duplicate / already applied
      if (ply > len + 1) {
        sendPeerData({ type: 'sync-request' });
        break;
      }
      applyMoveOnBoard(data.from, data.to, data.promotion, false);
      if (data.clocks && !state.unlimitedTime) {
        state.clocks = { w: data.clocks.w, b: data.clocks.b };
        renderClocks();
      }
      break;
    }

    case 'mod-shockwave': {
      if (!sameGame || !isModsEnabled()) break;
      activateKingShockwave(false, data.color);
      break;
    }

    case 'mod-perk-draft': {
      if (!sameGame || !isModsEnabled() || !state.modState) break;
      const hand = state.modState.hands[data.color];
      if (hand && hand.length < 2 && data.perkId) {
        hand.push(data.perkId);
        renderPerksBar();
      }
      break;
    }

    case 'mod-perk-use': {
      if (!sameGame || !isModsEnabled()) break;
      executePerkEffect(data.color, data.perkId, data.payload || {}, false);
      break;
    }

    case 'sync-request': {
      if (!sameGame || !state.gameId) break;
      sendPeerData({
        type: 'sync',
        pgn: state.chess.pgn(),
        fen: isModsEnabled() ? state.chess.fen() : '',
        modSnapshot: isModsEnabled() ? serializeModSnapshot() : null,
        clocks: state.clocks
      });
      break;
    }

    case 'sync': {
      if (!sameGame || !state.gameId) break;
      if (data.modSnapshot) {
        applyModSnapshot(data.fen, data.modSnapshot, data.clocks);
        break;
      }
      if (!data.pgn) break;
      const tmp = new Chess();
      if (tmp.load_pgn(data.pgn) && tmp.history().length > state.chess.history().length) {
        loadGameFromPgn(data.pgn, data.clocks);
      }
      break;
    }

    case 'resign': {
      if (!sameGame || !state.gameActive) break;
      const winner = data.color === 'w' ? 'Black' : 'White';
      endGame('Resignation', `${winner} wins by resignation`, '🏆');
      break;
    }

    case 'draw-offer': {
      if (!sameGame || !state.gameActive) break;
      els.drawOfferBanner.classList.remove('hidden');
      break;
    }

    case 'draw-accept': {
      if (!sameGame || !state.gameActive) break;
      els.drawOfferBanner.classList.add('hidden');
      endGame('Draw Agreed', 'Game drawn by mutual agreement', '🤝');
      break;
    }

    case 'draw-decline': {
      if (!sameGame) break;
      flashButtonText(els.offerDrawBtn, 'Declined');
      break;
    }

    case 'rematch': {
      if (data.gameId && data.gameId === state.gameId) break; // already in this rematch
      const myNewColor = data.hostColor === 'w' ? 'b' : 'w';
      state.gameId = data.gameId || newGameId();
      if (data.modsConfig) state.modsConfigSnapshot = data.modsConfig;
      startNewBoardSession({
        myColor: myNewColor,
        minutes: data.minutes,
        increment: data.increment,
        waitingForPeer: false,
        modsConfig: data.modsConfig || state.modsConfigSnapshot
      });
      break;
    }

    case 'timeout': {
      if (!sameGame || !state.gameActive) break;
      const winner = data.loser === 'w' ? 'Black' : 'White';
      endGame('Time Out', `${winner} wins on time`, '⏱️');
      break;
    }

    case 'bye': {
      state.connected = false;
      setConnectionStatus('disconnected', 'Friend left the room');
      if (state.gameActive) {
        endGame('Disconnected', 'Opponent left the room', '🔌');
      } else {
        updateUI();
      }
      break;
    }
  }
}

function sendPeerData(payload) {
  if (!state.net || !isOnlineMode()) return;
  const msg = Object.assign({}, payload);
  if (state.gameId && !msg.gameId) msg.gameId = state.gameId;
  state.net.send(msg);
}

function setConnectionStatus(statusType, text) {
  els.connectionPill.classList.remove('hidden', 'connected', 'disconnected');
  if (statusType === 'connected') els.connectionPill.classList.add('connected');
  if (statusType === 'disconnected') els.connectionPill.classList.add('disconnected');
  els.connStatusText.textContent = text;
}

window.addEventListener('pagehide', () => {
  if (state.net) state.net.close();
});

function isOnlineMode() {
  return state.mode === 'online-host' || state.mode === 'online-join';
}

function isBotMode() {
  return state.mode === 'bot';
}

function selectBotProfile(botId) {
  state.selectedBotId = botId;
  els.botCards.forEach((card) => {
    card.classList.toggle('active', card.dataset.bot === botId);
  });

  if (botId === 'custom') {
    els.botProfilePreview.classList.add('hidden');
    els.customBotEloRow.classList.remove('hidden');
  } else {
    const bot = NAMED_BOTS[botId] || NAMED_BOTS.kvadromech;
    els.customBotEloRow.classList.add('hidden');
    els.botProfilePreview.classList.remove('hidden');
    els.previewBotImg.src = bot.avatar;
    els.previewBotImg.alt = bot.name;
    els.previewBotName.textContent = bot.name;
    els.previewBotElo.textContent = `${bot.elo} ELO`;
    els.previewBotReplica.textContent = `“${bot.replicaBefore}”`;
  }
}

function getActiveBotInfo() {
  if (state.selectedBotId !== 'custom' && NAMED_BOTS[state.selectedBotId]) {
    const bot = NAMED_BOTS[state.selectedBotId];
    return {
      ...bot,
      title: BOT_ELO_TITLES[bot.elo] || 'Bot'
    };
  }
  const elo = state.botElo;
  return {
    id: 'custom',
    name: 'Custom Bot',
    elo,
    title: BOT_ELO_TITLES[elo] || 'Custom',
    avatar: 'assets/bot-custom.svg',
    replicaBefore: null,
    replicaWon: null,
    replicaLost: null
  };
}

// ==========================================
// Game Session & Clocks
// ==========================================
function startNewBoardSession({ myColor = 'w', minutes = 10, increment = 0, waitingForPeer = false, modsConfig = null }) {
  stopClock();
  state.botSessionId++;
  state.botThinking = false;
  if (window.StockfishEngine) {
    window.StockfishEngine.newGame();
  }
  state.chess.reset();
  state.moveLog = [];
  state.activePerkTargeting = null;
  els.perkTargetBanner.classList.add('hidden');
  els.perkDraftOverlay.classList.add('hidden');

  if (window.ChessMods) {
    const cfg = modsConfig || { enabled: false, mods: window.ChessMods.createDefaultModsSelection() };
    state.modState = window.ChessMods.createInitialMatchState(cfg);
    if (cfg.enabled && cfg.startFen) {
      state.chess.load(cfg.startFen);
    }
  } else {
    state.modState = null;
  }

  state.myColor = myColor;
  state.flipped = myColor === 'b';
  state.timeMinutes = minutes;
  state.timeIncrement = increment;
  state.unlimitedTime = minutes === 0;

  const initialMs = minutes * 60 * 1000;
  state.clocks = { w: initialMs, b: initialMs };
  state.selectedSquare = null;
  state.legalMoves = [];
  state.lastMove = null;
  state.pendingPromotion = null;
  state.gameOverReason = null;
  state.gameActive = !waitingForPeer;

  els.gameOverOverlay.classList.add('hidden');
  els.gameOverReplica.classList.add('hidden');
  els.gameOverReplica.innerHTML = '';
  els.promotionOverlay.classList.add('hidden');
  els.drawOfferBanner.classList.add('hidden');

  if (isBotMode()) {
    const bot = getActiveBotInfo();
    if (bot.replicaBefore) {
      els.botChatAvatar.src = bot.avatar;
      els.botChatAvatar.alt = bot.name;
      els.botChatName.textContent = `${bot.name} (${bot.elo} ELO)`;
      els.botChatQuote.textContent = `“${bot.replicaBefore}”`;
      els.botChatBubble.classList.remove('hidden');
    } else {
      els.botChatBubble.classList.add('hidden');
    }
  } else {
    els.botChatBubble.classList.add('hidden');
  }

  // Clear URL invite param cleanly so refreshing doesn't force join modal
  if (window.history && window.history.replaceState) {
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);
  }

  renderBoard();
  updateUI();
}

function startClockIfNeeded() {
  if (state.unlimitedTime || state.clockInterval || !state.gameActive) return;
  state.lastTickTime = performance.now();
  state.clockInterval = setInterval(() => {
    if (!state.gameActive) {
      stopClock();
      return;
    }
    const now = performance.now();
    const dt = now - state.lastTickTime;
    state.lastTickTime = now;

    const turn = state.chess.turn();
    state.clocks[turn] = Math.max(0, state.clocks[turn] - dt);
    renderClocks();

    if (state.clocks[turn] <= 0) {
      state.clocks[turn] = 0;
      renderClocks();
      const winner = turn === 'w' ? 'Black' : 'White';
      const botResult = isBotMode() ? (turn === state.myColor ? 'won' : 'lost') : null;
      endGame('Time Out', `${winner} wins on time`, '⏱️', botResult);
      sendPeerData({ type: 'timeout', loser: turn });
    }
  }, 100);
}

function stopClock() {
  if (state.clockInterval) {
    clearInterval(state.clockInterval);
    state.clockInterval = null;
  }
}

function formatClock(ms) {
  if (state.unlimitedTime) return '∞';
  const totalTenths = Math.ceil(ms / 100);
  const totalSeconds = Math.floor(totalTenths / 10);
  const tenths = totalTenths % 10;
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  if (mins === 0 && totalSeconds < 20) {
    return `${secs}.${tenths}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderClocks() {
  const topColor = state.flipped ? 'w' : 'b';
  const bottomColor = state.flipped ? 'b' : 'w';
  const turn = state.chess.turn();

  els.topClock.textContent = formatClock(state.clocks[topColor]);
  els.bottomClock.textContent = formatClock(state.clocks[bottomColor]);

  els.topClock.classList.toggle('active', state.gameActive && turn === topColor);
  els.bottomClock.classList.toggle('active', state.gameActive && turn === bottomColor);

  els.topClock.classList.toggle('low-time', !state.unlimitedTime && state.clocks[topColor] < 30000);
  els.bottomClock.classList.toggle('low-time', !state.unlimitedTime && state.clocks[bottomColor] < 30000);
}

// ==========================================
// Board Rendering & Move Interaction
// ==========================================
function renderBoard() {
  els.board.innerHTML = '';
  const boardData = state.chess.board();
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  const rowOrder = state.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const colOrder = state.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const inCheck = state.chess.in_check();
  const turn = state.chess.turn();
  const modsOn = isModsEnabled();
  const fogViewer = (isOnlineMode() || isBotMode()) ? state.myColor : turn;
  const visibleSet = (modsOn && state.modState.mods.fog && window.ChessMods)
    ? window.ChessMods.computeVisibleSquares(state.chess, fogViewer)
    : null;
  const targetSet = state.activePerkTargeting
    ? new Set(state.activePerkTargeting.validTargets)
    : null;

  rowOrder.forEach((rIdx, visualRow) => {
    colOrder.forEach((cIdx, visualCol) => {
      const sqName = files[cIdx] + ranks[rIdx];
      const isLight = (rIdx + cIdx) % 2 === 0;
      const piece = boardData[rIdx][cIdx];
      const isFogged = visibleSet ? !visibleSet.has(sqName) : false;

      const sqEl = document.createElement('div');
      sqEl.className = `square ${isLight ? 'light' : 'dark'}`;
      sqEl.dataset.square = sqName;

      if (modsOn && state.modState.mods.koth && window.ChessMods.HILL_SQUARES.includes(sqName)) {
        sqEl.classList.add('hill-square');
      }

      if (modsOn && state.modState.mods.portals && state.modState.portals.includes(sqName)) {
        sqEl.classList.add('portal-square');
      }

      // Last move highlight
      if (!isFogged && state.lastMove && (state.lastMove.from === sqName || state.lastMove.to === sqName)) {
        sqEl.classList.add('last-move');
      }

      // Selected square
      if (state.selectedSquare === sqName || (state.activePerkTargeting && state.activePerkTargeting.firstSq === sqName)) {
        sqEl.classList.add('selected');
      }

      // King in check highlight
      if (!isFogged && inCheck && piece && piece.type === 'k' && piece.color === turn) {
        sqEl.classList.add('in-check');
      }

      // Shield / Freeze indicators
      if (!isFogged && modsOn) {
        if (state.modState.shields[sqName]) {
          sqEl.classList.add('shielded');
          sqEl.insertAdjacentHTML('beforeend', '<span class="sq-status-badge">🛡️</span>');
        } else if (state.modState.freezes[sqName]) {
          sqEl.classList.add('frozen');
          sqEl.insertAdjacentHTML('beforeend', '<span class="sq-status-badge">❄️</span>');
        }
      }

      // Coordinates on outer edges
      if (visualCol === 0) {
        const rankSpan = document.createElement('span');
        rankSpan.className = 'coord-rank';
        rankSpan.textContent = ranks[rIdx];
        sqEl.appendChild(rankSpan);
      }
      if (visualRow === 7) {
        const fileSpan = document.createElement('span');
        fileSpan.className = 'coord-file';
        fileSpan.textContent = files[cIdx];
        sqEl.appendChild(fileSpan);
      }

      // Piece SVG (hidden under fog)
      if (piece && !isFogged) {
        const svgKey = piece.color + piece.type.toUpperCase();
        sqEl.insertAdjacentHTML('beforeend', PIECE_SVGS[svgKey] || '');
      }

      // Legal move indicator
      const legalMove = !isFogged ? state.legalMoves.find((m) => m.to === sqName) : null;
      if (legalMove) {
        const ind = document.createElement('div');
        ind.className = piece || legalMove.flags.includes('e') ? 'capture-ring' : 'move-dot';
        sqEl.appendChild(ind);
      }

      if (targetSet && targetSet.has(sqName)) {
        sqEl.classList.add('perk-target');
      }

      if (isFogged) {
        sqEl.classList.add('fog-hidden');
      }

      // Pointer / Touch interaction
      sqEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handleSquareClick(sqName);
      });

      els.board.appendChild(sqEl);
    });
  });
}

function canPlayerMoveNow() {
  if (!state.gameActive) return false;
  if (isModsEnabled() && state.modState.pendingDraftFor) return false;
  if (isOnlineMode()) {
    return state.connected && state.chess.turn() === state.myColor;
  }
  if (isBotMode()) {
    return !state.botThinking && state.chess.turn() === state.myColor;
  }
  return true;
}

function handleSquareClick(sqName) {
  if (!canPlayerMoveNow()) return;

  if (state.activePerkTargeting) {
    handlePerkTargetClick(sqName);
    return;
  }

  // Check if clicked square is a legal destination for the currently selected piece
  const targetMove = state.legalMoves.find((m) => m.to === sqName);
  if (state.selectedSquare && targetMove) {
    // Check if promotion is required
    if (targetMove.flags.includes('p')) {
      showPromotionDialog(state.selectedSquare, sqName);
    } else {
      applyMoveOnBoard(state.selectedSquare, sqName, 'q', true);
    }
    return;
  }

  // Otherwise check if user clicked one of their own pieces
  const piece = state.chess.get(sqName);
  const allowedColor = isOnlineMode() || isBotMode() ? state.myColor : state.chess.turn();

  if (piece && piece.color === allowedColor && piece.color === state.chess.turn()) {
    if (state.selectedSquare === sqName) {
      state.selectedSquare = null;
      state.legalMoves = [];
    } else {
      state.selectedSquare = sqName;
      const rawMoves = state.chess.moves({ square: sqName, verbose: true });
      state.legalMoves = isModsEnabled()
        ? window.ChessMods.filterLegalMovesForMods(state.chess, state.modState, rawMoves)
        : rawMoves;
    }
    renderBoard();
  } else {
    state.selectedSquare = null;
    state.legalMoves = [];
    renderBoard();
  }
}

function showPromotionDialog(from, to) {
  state.pendingPromotion = { from, to };
  const turn = state.chess.turn();
  const pieces = ['q', 'r', 'b', 'n'];

  els.promotionOptions.innerHTML = '';
  pieces.forEach((p) => {
    const btn = document.createElement('button');
    btn.className = 'promo-btn';
    btn.innerHTML = PIECE_SVGS[turn + p.toUpperCase()];
    btn.addEventListener('click', () => {
      els.promotionOverlay.classList.add('hidden');
      applyMoveOnBoard(from, to, p, true);
      state.pendingPromotion = null;
    });
    els.promotionOptions.appendChild(btn);
  });

  els.promotionOverlay.classList.remove('hidden');
}

function applyMoveOnBoard(from, to, promotion = 'q', isLocalAction = true) {
  const moveCasterTurn = state.chess.turn();
  const moveObj = state.chess.move({ from, to, promotion });
  if (!moveObj) return;

  const modsOn = isModsEnabled();
  if (modsOn) {
    state.moveLog.push({ color: moveCasterTurn, san: moveObj.san });
  }

  // Apply increment after move if clock is running
  const plyNum = modsOn ? state.moveLog.length : state.chess.history().length;
  if (!state.unlimitedTime && plyNum > 1) {
    state.clocks[moveCasterTurn] += state.timeIncrement * 1000;
  }

  // Start clock after first move
  if (!state.unlimitedTime && plyNum >= 1) {
    startClockIfNeeded();
  }

  state.selectedSquare = null;
  state.legalMoves = [];
  state.lastMove = { from, to };
  cancelPerkTargeting(false);

  // --- Mods post-move resolution ---
  let extraTurnGranted = false;
  if (modsOn) {
    const ms = state.modState;
    const isCap = !!(moveObj.captured || moveObj.flags.includes('e'));

    // Clear freezes that belonged to the side that just moved
    Object.keys(ms.freezes).forEach((sq) => {
      if (ms.freezes[sq] === moveCasterTurn) delete ms.freezes[sq];
    });
    // Move shield/freeze tracking if the piece moved
    if (ms.shields[from]) {
      ms.shields[to] = ms.shields[from];
      delete ms.shields[from];
    }

    // Time Chaos: +5s on capture
    if (ms.mods.timeChaos && isCap && !state.unlimitedTime) {
      state.clocks[moveCasterTurn] += 5000;
    }

    // Atomic Captures
    if (ms.mods.atomic && isCap) {
      const blasted = window.ChessMods.executeAtomicExplosion(state.chess, ms, to);
      if (blasted.length > 0) {
        state.moveLog.push({ color: moveCasterTurn, san: `💥×${blasted.length}`, special: true });
      }
    }

    // Portal Squares
    if (ms.mods.portals && state.chess.get(to)) {
      const exitSq = window.ChessMods.applyPortalIfTriggered(state.chess, ms, to);
      if (exitSq) {
        state.lastMove = { from, to: exitSq };
        if (ms.shields[to]) {
          ms.shields[exitSq] = ms.shields[to];
          delete ms.shields[to];
        }
        state.moveLog.push({ color: moveCasterTurn, san: `🌀→${exitSq}`, special: true });
      }
    }

    // Double Move: 1st move cannot give check
    if (ms.doubleMoveActive) {
      ms.doubleMoveActive = false;
      if (!state.chess.in_check() && !state.chess.game_over()) {
        const flippedFen = window.ChessMods.flipFenTurn(state.chess.fen(), moveCasterTurn);
        if (state.chess.load(flippedFen)) {
          extraTurnGranted = true;
          state.moveLog.push({ color: moveCasterTurn, san: '⚡ 2nd Move', special: true });
        }
      }
    }

    // Now resolve turn start for the side whose turn it is next
    const nextTurn = state.chess.turn();
    if (!extraTurnGranted) {
      ms.perkUsedThisTurn = false;
      // Clear shields protecting `nextTurn` (expired after 1 enemy turn)
      Object.keys(ms.shields).forEach((sq) => {
        if (ms.shields[sq] === nextTurn) delete ms.shields[sq];
      });

      // King Shockwave: gain +1 banked charge whenever checked
      if (ms.mods.kingShockwave && state.chess.in_check()) {
        ms.shockwaves[nextTurn] = (ms.shockwaves[nextTurn] || 0) + 1;
      }

      // Time Chaos: -3s when put in check (keep >= 1000ms)
      if (ms.mods.timeChaos && state.chess.in_check() && !state.unlimitedTime) {
        state.clocks[nextTurn] = Math.max(1000, state.clocks[nextTurn] - 3000);
      }
    }
  }

  // Auto-flip in local mode if enabled
  if (state.mode === 'local' && state.autoFlipLocal) {
    state.flipped = state.chess.turn() === 'b';
  }

  // Play sound
  if (state.chess.in_checkmate() || state.chess.in_draw()) {
    sfx.gameOver();
  } else if (state.chess.in_check()) {
    sfx.check();
  } else if (moveObj.captured) {
    sfx.capture();
  } else {
    sfx.move();
  }

  // Broadcast move to peer if online
  if (isLocalAction && isOnlineMode()) {
    sendPeerData({
      type: 'move',
      from,
      to,
      promotion,
      ply: modsOn ? state.moveLog.length : state.chess.history().length,
      clocks: state.clocks
    });
  }

  renderBoard();
  updateUI();
  checkGameOverConditions(moveCasterTurn);

  // Trigger Perk Draft if game still active and not extraMove
  if (modsOn && state.gameActive && !extraTurnGranted) {
    const bigCapture = moveObj.captured === 'q' || moveObj.captured === 'r';
    maybeTriggerPerkDraft(moveCasterTurn, bigCapture);
  }

  if (isBotMode() && state.gameActive && !state.chess.game_over() && state.chess.turn() !== state.myColor) {
    scheduleBotMove();
  }
}

function checkGameOverConditions(lastMoverColor = null) {
  if (isModsEnabled() && state.modState.mods.koth && window.ChessMods) {
    for (let i = 0; i < window.ChessMods.HILL_SQUARES.length; i++) {
      const sq = window.ChessMods.HILL_SQUARES[i];
      const p = state.chess.get(sq);
      if (p && p.type === 'k') {
        const winner = colorName(p.color);
        const botResult = isBotMode() ? (p.color === state.myColor ? 'lost' : 'won') : null;
        endGame('King of the Hill!', `${winner} King reached ${sq}!`, '⛰️', botResult);
        return;
      }
    }
  }

  if (!state.chess.game_over()) return;

  if (state.chess.in_checkmate()) {
    const winner = state.chess.turn() === 'w' ? 'Black' : 'White';
    const botResult = isBotMode() ? (state.chess.turn() === state.myColor ? 'won' : 'lost') : null;
    endGame('Checkmate!', `${winner} wins by checkmate`, '🏆', botResult);
  } else if (state.chess.in_stalemate()) {
    endGame('Stalemate', 'Draw by stalemate', '🤝');
  } else if (state.chess.in_threefold_repetition()) {
    endGame('Draw', 'Draw by threefold repetition', '🤝');
  } else if (state.chess.insufficient_material()) {
    endGame('Draw', 'Draw by insufficient material', '🤝');
  } else if (state.chess.in_draw()) {
    endGame('Draw', 'Draw by 50-move rule', '🤝');
  }
}

function endGame(title, subtitle, icon = '🏆', botResult = null) {
  state.gameActive = false;
  state.botThinking = false;
  state.botSessionId++;
  if (window.StockfishEngine) {
    window.StockfishEngine.stop();
  }
  state.gameOverReason = subtitle;
  stopClock();

  els.gameOverIcon.textContent = icon;
  els.gameOverTitle.textContent = title;
  els.gameOverSubtitle.textContent = subtitle;

  els.gameOverReplica.classList.add('hidden');
  els.gameOverReplica.innerHTML = '';

  if (isBotMode() && botResult) {
    const bot = getActiveBotInfo();
    const replica = botResult === 'won' ? bot.replicaWon : bot.replicaLost;
    if (replica) {
      els.gameOverReplica.innerHTML = `<img src="${bot.avatar}" alt="${bot.name}" /><div><strong>${bot.name}:</strong> “${replica}”</div>`;
      els.gameOverReplica.classList.remove('hidden');
      els.botChatQuote.textContent = `“${replica}”`;
    }
  }

  els.gameOverOverlay.classList.remove('hidden');

  updateUI();
}

// ==========================================
// UI Updates (Player Bars, Captured, Moves)
// ==========================================
function updateUI() {
  updatePlayerBars();
  updateStatusCard();
  updateMoveHistory();
  renderClocks();
  renderPerksBar();

  els.offerDrawBtn.disabled = !state.gameActive || isBotMode();
  els.resignBtn.disabled = !state.gameActive;
}

function setPlayerAvatar(el, color) {
  if (isBotMode() && color !== state.myColor) {
    const bot = getActiveBotInfo();
    el.innerHTML = `<img src="${bot.avatar}" alt="${bot.name}" />`;
    return;
  }
  el.textContent = color === 'w' ? '♔' : '♚';
}

function updatePlayerBars() {
  const topColor = state.flipped ? 'w' : 'b';
  const bottomColor = state.flipped ? 'b' : 'w';

  if (isOnlineMode()) {
    els.topPlayerName.textContent =
      topColor === state.myColor ? `You (${colorName(topColor)})` : `Friend (${colorName(topColor)})`;
    els.bottomPlayerName.textContent =
      bottomColor === state.myColor ? `You (${colorName(bottomColor)})` : `Friend (${colorName(bottomColor)})`;
  } else if (isBotMode()) {
    const bot = getActiveBotInfo();
    const botLabel = `${bot.name} (${bot.elo} ELO)`;
    els.topPlayerName.textContent =
      topColor === state.myColor ? `You (${colorName(topColor)})` : botLabel;
    els.bottomPlayerName.textContent =
      bottomColor === state.myColor ? `You (${colorName(bottomColor)})` : botLabel;
  } else {
    els.topPlayerName.textContent = `${colorName(topColor)} Player`;
    els.bottomPlayerName.textContent = `${colorName(bottomColor)} Player`;
  }

  setPlayerAvatar(els.topAvatar, topColor);
  setPlayerAvatar(els.bottomAvatar, bottomColor);

  // Calculate captured pieces & material advantage
  const { capturedByWhite, capturedByBlack, whiteAdv } = computeMaterialAndCaptures();

  els.topCaptured.textContent = topColor === 'w' ? capturedByWhite : capturedByBlack;
  els.bottomCaptured.textContent = bottomColor === 'w' ? capturedByWhite : capturedByBlack;

  const topAdv = topColor === 'w' ? whiteAdv : -whiteAdv;
  const bottomAdv = bottomColor === 'w' ? whiteAdv : -whiteAdv;

  if (topAdv > 0) {
    els.topMaterialBadge.textContent = `+${topAdv}`;
    els.topMaterialBadge.classList.remove('hidden');
  } else {
    els.topMaterialBadge.classList.add('hidden');
  }

  if (bottomAdv > 0) {
    els.bottomMaterialBadge.textContent = `+${bottomAdv}`;
    els.bottomMaterialBadge.classList.remove('hidden');
  } else {
    els.bottomMaterialBadge.classList.add('hidden');
  }
}

function computeMaterialAndCaptures() {
  const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const current = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 }
  };

  const board = state.chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (sq && sq.type !== 'k') {
        current[sq.color][sq.type]++;
      }
    }
  }

  let capturedByWhite = '';
  let capturedByBlack = '';
  const order = ['q', 'r', 'b', 'n', 'p'];

  order.forEach((type) => {
    const missingBlack = Math.max(0, startCounts[type] - current.b[type]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite += PIECE_UNICODE.b[type];

    const missingWhite = Math.max(0, startCounts[type] - current.w[type]);
    for (let i = 0; i < missingWhite; i++) capturedByBlack += PIECE_UNICODE.w[type];
  });

  let whiteScore = 0;
  let blackScore = 0;
  order.forEach((type) => {
    whiteScore += current.w[type] * PIECE_VALUES[type];
    blackScore += current.b[type] * PIECE_VALUES[type];
  });

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdv: whiteScore - blackScore
  };
}

function updateStatusCard() {
  const turn = state.chess.turn();
  els.turnDot.className = `turn-dot ${turn === 'w' ? 'white' : 'black'}`;

  if (!state.gameActive && state.gameOverReason) {
    els.statusText.textContent = state.gameOverReason;
  } else if (isOnlineMode() && !state.connected) {
    els.statusText.textContent = state.everConnected
      ? 'Connection lost — reconnecting...'
      : 'Waiting for friend to join...';
  } else {
    const checkSuffix = state.chess.in_check() ? ' (Check!)' : '';
    if (isOnlineMode()) {
      els.statusText.textContent =
        turn === state.myColor
          ? `Your turn (${colorName(turn)})${checkSuffix}`
          : `Friend's turn (${colorName(turn)})${checkSuffix}`;
    } else if (isBotMode()) {
      const bot = getActiveBotInfo();
      els.statusText.textContent =
        turn === state.myColor
          ? `Your turn (${colorName(turn)})${checkSuffix}`
          : `${bot.name} (${bot.elo} ELO) is thinking...`;
    } else {
      els.statusText.textContent = `${colorName(turn)} to move${checkSuffix}`;
    }
  }

  if (isOnlineMode()) {
    els.modeTag.textContent = state.connected && state.net
      ? `🌐 Online · ${state.net.describe()}`
      : '🌐 Online';
    els.engineTag.classList.add('hidden');
  } else if (isBotMode()) {
    const bot = getActiveBotInfo();
    els.modeTag.textContent = `🤖 vs ${bot.name} (${bot.elo} ELO)`;
    els.engineTag.textContent = isModsEnabled()
      ? '⚙️ Mods JS AI'
      : (window.StockfishEngine && window.StockfishEngine.isReady() ? '⚡ Stockfish 19' : '⚙️ Built-in Engine');
    els.engineTag.classList.remove('hidden');
  } else {
    els.modeTag.textContent = '📱 Local Pass & Play';
    els.engineTag.classList.add('hidden');
  }
  els.modsTag.classList.toggle('hidden', !isModsEnabled());
  els.timerTag.textContent = state.unlimitedTime
    ? '∞ Unlimited'
    : `⏱️ ${state.timeMinutes}+${state.timeIncrement}`;
}

function updateMoveHistory() {
  if (isModsEnabled()) {
    if (state.moveLog.length === 0) {
      els.movesList.innerHTML = `<div class="moves-empty">No moves yet. Make a move to start!</div>`;
      return;
    }
    els.movesList.innerHTML = '';
    const normalMoves = [];
    state.moveLog.forEach((entry) => {
      if (entry.special) {
        const noteRow = document.createElement('div');
        noteRow.className = 'move-row';
        noteRow.innerHTML = `<span class="move-num">★</span><span class="move-log-special">${colorName(entry.color)}: ${entry.san}</span><span></span>`;
        els.movesList.appendChild(noteRow);
      } else {
        normalMoves.push(entry.san);
        if (normalMoves.length % 2 === 1) {
          const row = document.createElement('div');
          row.className = 'move-row';
          const moveNumber = Math.ceil(normalMoves.length / 2);
          row.innerHTML = `<span class="move-num">${moveNumber}.</span><span class="move-san">${entry.san}</span><span class="move-san"></span>`;
          els.movesList.appendChild(row);
        } else {
          const rows = els.movesList.querySelectorAll('.move-row');
          const lastRow = rows[rows.length - 1];
          if (lastRow) {
            const spans = lastRow.querySelectorAll('.move-san');
            if (spans[1]) spans[1].textContent = entry.san;
          }
        }
      }
    });
    els.movesList.scrollTop = els.movesList.scrollHeight;
    return;
  }

  const history = state.chess.history();
  if (history.length === 0) {
    els.movesList.innerHTML = `<div class="moves-empty">No moves yet. Make a move to start!</div>`;
    return;
  }

  els.movesList.innerHTML = '';
  for (let i = 0; i < history.length; i += 2) {
    const row = document.createElement('div');
    row.className = 'move-row';
    const moveNumber = Math.floor(i / 2) + 1;
    const whiteMove = history[i] || '';
    const blackMove = history[i + 1] || '';

    row.innerHTML = `
      <span class="move-num">${moveNumber}.</span>
      <span class="move-san">${whiteMove}</span>
      <span class="move-san">${blackMove}</span>
    `;
    els.movesList.appendChild(row);
  }
  els.movesList.scrollTop = els.movesList.scrollHeight;
}

function colorName(c) {
  return c === 'w' ? 'White' : 'Black';
}

// ==========================================
// Chess Bot Runner (Stockfish 19 WASM + Built-in JS Fallback)
// ==========================================
function getBotThinkDelayMs(elo) {
  // Low ELOs need a short human-like delay; higher ELOs spend 0.5-1.8s in Stockfish search
  const t = Math.max(0, Math.min(1, (elo - 200) / 3000));
  let delayMs = elo < 1320
    ? 450 + Math.round(t * 1100) + Math.floor(Math.random() * 400)
    : 150 + Math.floor(Math.random() * 200);

  if (!state.unlimitedTime) {
    const botColor = state.myColor === 'w' ? 'b' : 'w';
    const remainingMs = state.clocks[botColor];
    if (remainingMs < 20000) {
      delayMs = Math.min(delayMs, Math.max(100, Math.floor(remainingMs * 0.15)));
    }
  }
  return delayMs;
}

function getBotClockBudgetMs() {
  if (state.unlimitedTime) return null;
  const botColor = state.myColor === 'w' ? 'b' : 'w';
  const remainingMs = state.clocks[botColor];
  if (remainingMs < 8000) return 200;
  if (remainingMs < 20000) return 450;
  return null;
}

function scheduleBotMove() {
  const sessionId = state.botSessionId;
  state.botThinking = true;
  updateStatusCard();

  const bot = getActiveBotInfo();
  const delayMs = getBotThinkDelayMs(bot.elo);
  const fenSnapshot = state.chess.fen();
  const clockCapMs = getBotClockBudgetMs();

  setTimeout(async () => {
    if (sessionId !== state.botSessionId || !state.gameActive || state.chess.game_over()) {
      state.botThinking = false;
      return;
    }

    let chosenMove = null;
    if (isModsEnabled() && window.ChessMods) {
      const botColor = state.chess.turn();
      const pre = window.ChessMods.botDecidePreMoveActions(state.chess, bot.elo, state.modState, botColor);
      if (pre.useShockwave) {
        activateKingShockwave(false, botColor);
      }
      if (pre.perkUse && state.gameActive && !state.chess.game_over()) {
        executePerkEffect(botColor, pre.perkUse.perkId, pre.perkUse.payload, false);
      }
      if (sessionId !== state.botSessionId || !state.gameActive || state.chess.game_over()) {
        state.botThinking = false;
        return;
      }
      chosenMove = window.ChessMods.botChooseMoveForMods(state.chess, bot.elo, state.modState);
    } else if (window.StockfishEngine) {
      const res = await window.StockfishEngine.findBestMoveAsync(fenSnapshot, bot.elo, clockCapMs);
      chosenMove = res ? res.move : null;
    } else if (window.ChessBotEngine) {
      chosenMove = window.ChessBotEngine.findBestMove(fenSnapshot, bot.elo);
    }

    if (sessionId !== state.botSessionId || !state.gameActive || state.chess.game_over()) {
      state.botThinking = false;
      return;
    }

    // Safety fallback against chess.js legal moves
    const legal = state.chess.moves({ verbose: true });
    if (legal.length > 0) {
      const valid = chosenMove && legal.some(
        (m) => m.from === chosenMove.from && m.to === chosenMove.to
      );
      if (!valid) {
        chosenMove = legal[Math.floor(Math.random() * legal.length)];
      }
    }

    state.botThinking = false;

    if (chosenMove && sessionId === state.botSessionId && state.gameActive) {
      applyMoveOnBoard(chosenMove.from, chosenMove.to, chosenMove.promotion || 'q', false);
    }
  }, delayMs);
}

// ==========================================
// Perks & Mods Controller
// ==========================================
function isModsEnabled() {
  return !!(state.modState && state.modState.enabled);
}

function buildModsConfigSnapshot() {
  if (!state.modsLobbyEnabled || !window.ChessMods) {
    return { enabled: false, mods: {} };
  }
  const mods = Object.assign({}, state.modsLobbySelection);
  return {
    enabled: true,
    mods,
    startFen: window.ChessMods.generateStartingFen(!!mods.chess960),
    portals: mods.portals ? window.ChessMods.generatePortalPair() : []
  };
}

function renderModsLobby() {
  if (!window.ChessMods || !els.modsGrid) return;
  els.modsGrid.innerHTML = '';
  window.ChessMods.GLOBAL_MODS.forEach((mod) => {
    const active = !!state.modsLobbySelection[mod.id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mod-chip ${active ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="mod-chip-icon">${mod.icon}</span>
      <div class="mod-chip-body">
        <span class="mod-chip-name">${mod.name}</span>
        <span class="mod-chip-desc">${mod.desc}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      state.modsLobbySelection[mod.id] = !state.modsLobbySelection[mod.id];
      btn.classList.toggle('active', state.modsLobbySelection[mod.id]);
    });
    els.modsGrid.appendChild(btn);
  });
}

function serializeModSnapshot() {
  if (!state.modState) return null;
  return {
    mods: state.modState.mods,
    portals: state.modState.portals,
    hands: state.modState.hands,
    shockwaves: state.modState.shockwaves,
    shields: state.modState.shields,
    freezes: state.modState.freezes,
    perkUsedThisTurn: state.modState.perkUsedThisTurn,
    doubleMoveActive: state.modState.doubleMoveActive,
    moveLog: state.moveLog
  };
}

function applyModSnapshot(fen, snap, clocks) {
  if (!snap || !window.ChessMods) return;
  if (fen) state.chess.load(fen);
  state.modState = window.ChessMods.createInitialMatchState({
    enabled: true,
    mods: snap.mods,
    portals: snap.portals
  });
  state.modState.hands = snap.hands || { w: [], b: [] };
  state.modState.shockwaves = snap.shockwaves || { w: 0, b: 0 };
  state.modState.shields = snap.shields || {};
  state.modState.freezes = snap.freezes || {};
  state.modState.perkUsedThisTurn = !!snap.perkUsedThisTurn;
  state.modState.doubleMoveActive = !!snap.doubleMoveActive;
  if (Array.isArray(snap.moveLog)) state.moveLog = snap.moveLog;
  if (clocks && !state.unlimitedTime) state.clocks = { w: clocks.w, b: clocks.b };
  renderBoard();
  updateUI();
}

function renderPerksBar() {
  if (!isModsEnabled() || !window.ChessMods) {
    els.perksBar.classList.add('hidden');
    return;
  }
  els.perksBar.classList.remove('hidden');

  const ms = state.modState;
  const viewColor = (isOnlineMode() || isBotMode()) ? state.myColor : state.chess.turn();
  const canAct = canPlayerMoveNow();

  // King Shockwave button
  if (ms.mods.kingShockwave) {
    const charges = ms.shockwaves[viewColor] || 0;
    els.shockwaveBtn.classList.remove('hidden');
    els.shockwaveCount.textContent = String(charges);
    els.shockwaveBtn.disabled = !canAct || charges <= 0;
  } else {
    els.shockwaveBtn.classList.add('hidden');
  }

  els.perksTurnHint.textContent = ms.perkUsedThisTurn ? '(used this turn)' : '(1 per turn)';

  const hand = ms.hands[viewColor] || [];
  els.perkHandSlots.innerHTML = '';
  for (let i = 0; i < 2; i++) {
    const pid = hand[i];
    if (!pid || !window.ChessMods.PERK_CATALOG[pid]) {
      const empty = document.createElement('div');
      empty.className = 'perk-slot-empty';
      empty.textContent = i === 0 && hand.length === 0 ? 'Earn perks every 3 turns or Rook/Queen capture' : 'Empty Perk Slot';
      els.perkHandSlots.appendChild(empty);
    } else {
      const p = window.ChessMods.PERK_CATALOG[pid];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'perk-card-btn';
      btn.disabled = !canAct || ms.perkUsedThisTurn;
      btn.innerHTML = `
        <span class="perk-card-icon">${p.icon}</span>
        <div class="perk-card-meta">
          <span class="perk-card-name">${p.name}</span>
          <span class="perk-card-desc">${p.desc}</span>
        </div>
      `;
      btn.addEventListener('click', () => activatePerkFromHand(pid));
      els.perkHandSlots.appendChild(btn);
    }
  }
}

function activatePerkFromHand(perkId) {
  if (!isModsEnabled() || !canPlayerMoveNow() || state.modState.perkUsedThisTurn) return;
  const p = window.ChessMods.PERK_CATALOG[perkId];
  if (!p) return;
  const color = state.chess.turn();

  if (p.targeting === 'instant') {
    executePerkEffect(color, perkId, {}, true);
    return;
  }

  const validTargets = window.ChessMods.getPerkValidTargets(state.chess, state.modState, color, perkId, null);
  if (validTargets.length === 0) {
    flashButtonText(els.perksTurnHint, 'No valid targets!');
    return;
  }

  state.selectedSquare = null;
  state.legalMoves = [];
  state.activePerkTargeting = { perkId, firstSq: null, validTargets };
  els.perkTargetText.textContent = `${p.icon} ${p.name}: Select a highlighted square`;
  els.perkTargetBanner.classList.remove('hidden');
  renderBoard();
}

function cancelPerkTargeting(shouldRender = true) {
  state.activePerkTargeting = null;
  els.perkTargetBanner.classList.add('hidden');
  if (shouldRender) renderBoard();
}

function handlePerkTargetClick(sqName) {
  const tgt = state.activePerkTargeting;
  if (!tgt) return;
  if (!tgt.validTargets.includes(sqName)) {
    cancelPerkTargeting();
    return;
  }

  const color = state.chess.turn();
  if ((tgt.perkId === 'swap' || tgt.perkId === 'recall') && !tgt.firstSq) {
    const secondTargets = window.ChessMods.getPerkValidTargets(state.chess, state.modState, color, tgt.perkId, sqName);
    if (secondTargets.length === 0) {
      cancelPerkTargeting();
      return;
    }
    tgt.firstSq = sqName;
    tgt.validTargets = secondTargets;
    els.perkTargetText.textContent = tgt.perkId === 'swap'
      ? '🔄 Swap Places: Now select the 2nd piece'
      : '🛸 Recall: Now select destination in your back 3 ranks';
    renderBoard();
    return;
  }

  const payload = tgt.firstSq ? { firstSq: tgt.firstSq, targetSq: sqName } : { targetSq: sqName };
  const perkId = tgt.perkId;
  cancelPerkTargeting(false);
  executePerkEffect(color, perkId, payload, true);
}

function executePerkEffect(color, perkId, payload, isLocalAction) {
  if (!isModsEnabled() || !window.ChessMods) return;
  const ms = state.modState;
  const hand = ms.hands[color] || [];
  const idx = hand.indexOf(perkId);
  if (idx !== -1) hand.splice(idx, 1);
  ms.perkUsedThisTurn = true;

  let logMsg = '';
  if (perkId === 'doubleMove') {
    ms.doubleMoveActive = true;
    logMsg = '⚡ Double Move armed!';
  } else if (perkId === 'timeSurge') {
    if (!state.unlimitedTime) {
      const opp = color === 'w' ? 'b' : 'w';
      state.clocks[color] += 15000;
      state.clocks[opp] = Math.max(1000, state.clocks[opp] - 10000);
    }
    logMsg = '⏱️ Time Surge (+15s / -10s)';
  } else if (perkId === 'shield' && payload.targetSq) {
    ms.shields[payload.targetSq] = color;
    logMsg = `🛡️ Shielded ${payload.targetSq}`;
  } else if (perkId === 'freeze' && payload.targetSq) {
    const opp = color === 'w' ? 'b' : 'w';
    ms.freezes[payload.targetSq] = opp;
    logMsg = `❄️ Froze ${payload.targetSq}`;
  } else if (perkId === 'knightMorph' && payload.targetSq) {
    const r = parseInt(payload.targetSq[1], 10);
    const upgradeType = ((color === 'w' && r >= 6) || (color === 'b' && r <= 3)) ? 'q' : 'n';
    state.chess.remove(payload.targetSq);
    state.chess.put({ type: upgradeType, color }, payload.targetSq);
    logMsg = upgradeType === 'q' ? `👑 Morphed ${payload.targetSq}→Q` : `🐴 Morphed ${payload.targetSq}→N`;
  } else if (perkId === 'swap' && payload.firstSq && payload.targetSq) {
    const p1 = state.chess.get(payload.firstSq);
    const p2 = state.chess.get(payload.targetSq);
    if (p1 && p2) {
      state.chess.remove(payload.firstSq);
      state.chess.remove(payload.targetSq);
      state.chess.put(p1, payload.targetSq);
      state.chess.put(p2, payload.firstSq);
      logMsg = `🔄 Swapped ${payload.firstSq}↔${payload.targetSq}`;
    }
  } else if (perkId === 'sniper' && payload.targetSq) {
    state.chess.remove(payload.targetSq);
    delete ms.shields[payload.targetSq];
    delete ms.freezes[payload.targetSq];
    logMsg = `🎯 Sniped ${payload.targetSq}`;
  } else if (perkId === 'recall' && payload.firstSq && payload.targetSq) {
    const p = state.chess.get(payload.firstSq);
    if (p) {
      state.chess.remove(payload.firstSq);
      state.chess.put(p, payload.targetSq);
      logMsg = `🛸 Recalled ${payload.firstSq}→${payload.targetSq}`;
    }
  }

  if (logMsg) {
    state.moveLog.push({ color, san: logMsg, special: true });
    sfx.check();
  }

  if (isLocalAction && isOnlineMode()) {
    sendPeerData({ type: 'mod-perk-use', color, perkId, payload });
  }

  renderBoard();
  updateUI();
  checkGameOverConditions(color);
}

function activateKingShockwave(isLocalAction, explicitColor = null) {
  if (!isModsEnabled() || !window.ChessMods) return;
  const color = explicitColor || state.chess.turn();
  if (isLocalAction && !canPlayerMoveNow()) return;

  const destroyed = window.ChessMods.executeKingShockwave(state.chess, state.modState, color);
  state.moveLog.push({
    color,
    san: destroyed.length > 0 ? `⚡ Shockwave! (×${destroyed.length})` : '⚡ Shockwave!',
    special: true
  });
  sfx.capture();

  if (isLocalAction && isOnlineMode()) {
    sendPeerData({ type: 'mod-shockwave', color });
  }

  renderBoard();
  updateUI();
  checkGameOverConditions(color);
}

function maybeTriggerPerkDraft(color, bigCapture) {
  if (!isModsEnabled() || !window.ChessMods) return;
  const ms = state.modState;
  const hand = ms.hands[color] || [];
  if (hand.length >= 2) return;

  const normalMovesCount = state.moveLog.filter((m) => !m.special && m.color === color).length;
  const periodicDraft = normalMovesCount > 0 && normalMovesCount % 3 === 0;
  if (!periodicDraft && !bigCapture) return;

  const choices = window.ChessMods.rollPerkChoices(state.chess, ms, color, state.unlimitedTime);
  if (choices.length === 0) return;

  // If Bot's draft, bot picks automatically
  if (isBotMode() && color !== state.myColor) {
    hand.push(choices[0]);
    renderPerksBar();
    return;
  }

  // In online mode, only the player controlling `color` drafts on their screen
  if (isOnlineMode() && color !== state.myColor) return;

  openPerkDraftModal(color, choices);
}

function openPerkDraftModal(color, choices) {
  const ms = state.modState;
  ms.pendingDraftFor = color;
  ms.pendingDraftChoices = choices;
  els.perkDraftTitle.textContent = `${colorName(color)}: Choose 1 Perk Card`;
  els.perkChoicesGrid.innerHTML = '';

  choices.forEach((pid) => {
    const p = window.ChessMods.PERK_CATALOG[pid];
    if (!p) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'perk-draft-choice';
    btn.innerHTML = `
      <span class="perk-choice-icon">${p.icon}</span>
      <span class="perk-choice-name">${p.name}</span>
      <span class="perk-choice-desc">${p.desc}</span>
    `;
    btn.addEventListener('click', () => finishPerkDraft(color, pid));
    els.perkChoicesGrid.appendChild(btn);
  });

  els.perkDraftOverlay.classList.remove('hidden');
}

function finishPerkDraft(color, perkId) {
  const ms = state.modState;
  ms.pendingDraftFor = null;
  ms.pendingDraftChoices = [];
  if (ms.hands[color].length < 2) {
    ms.hands[color].push(perkId);
  }
  els.perkDraftOverlay.classList.add('hidden');
  sfx.move();

  if (isOnlineMode()) {
    sendPeerData({ type: 'mod-perk-draft', color, perkId });
  }
  updateUI();
}

// Boot the app
init();
