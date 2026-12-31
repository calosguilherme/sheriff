// Todos os sons são sintetizados aqui, sem arquivo de áudio nem material de terceiros.
const STORAGE_KEY = 'sheriff-som';
const MASTER_VOLUME = 0.5;

type Saida = { ctx: BaseAudioContext; destino: AudioNode; t: number };

function envelope({ ctx, destino }: Saida, inicio: number, pico: number, duracao: number): GainNode {
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(pico, inicio + 0.004);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  ganho.connect(destino);
  return ganho;
}

function tom(saida: Saida, inicio: number, de: number, ate: number, duracao: number, pico: number, tipo: OscillatorType = 'sine') {
  const oscilador = saida.ctx.createOscillator();
  oscilador.type = tipo;
  oscilador.frequency.setValueAtTime(de, inicio);
  oscilador.frequency.exponentialRampToValueAtTime(ate, inicio + duracao);
  oscilador.connect(envelope(saida, inicio, pico, duracao));
  oscilador.start(inicio);
  oscilador.stop(inicio + duracao + 0.02);
}

function chiado(saida: Saida, inicio: number, frequencia: number, duracao: number, pico: number, q = 0.8) {
  const amostras = Math.ceil(saida.ctx.sampleRate * duracao);
  const buffer = saida.ctx.createBuffer(1, amostras, saida.ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < amostras; i += 1) dados[i] = Math.random() * 2 - 1;
  const fonte = saida.ctx.createBufferSource();
  fonte.buffer = buffer;
  const filtro = saida.ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = frequencia;
  filtro.Q.value = q;
  fonte.connect(filtro);
  filtro.connect(envelope(saida, inicio, pico, duracao));
  fonte.start(inicio);
}

export const SONS = {
  // Estalo de botão de pressão. Sobe de tom a cada botão, para dar para acompanhar de ouvido.
  botao: (s: Saida, numero = 1) => {
    const altura = 1 + (numero - 1) * 0.22;
    chiado(s, s.t, 3200 * altura, 0.03, 0.9, 1.4);
    tom(s, s.t, 900 * altura, 240 * altura, 0.06, 0.5, 'triangle');
    chiado(s, s.t + 0.045, 1900 * altura, 0.025, 0.35, 2);
  },
  fechar: (s: Saida) => {
    tom(s, s.t, 260, 150, 0.07, 0.5, 'triangle');
    chiado(s, s.t, 1400, 0.03, 0.5, 1.2);
  },
  pano: (s: Saida) => {
    chiado(s, s.t, 700, 0.22, 0.5, 0.6);
    chiado(s, s.t + 0.08, 1100, 0.18, 0.3, 0.7);
  },
  // Bolsa solta na mesa e outra puxada: um baque surdo e depois o pano.
  largar: (s: Saida) => {
    tom(s, s.t, 150, 62, 0.13, 0.75);
    chiado(s, s.t, 420, 0.09, 0.5, 0.7);
    chiado(s, s.t + 0.2, 800, 0.2, 0.45, 0.6);
    chiado(s, s.t + 0.27, 1200, 0.15, 0.28, 0.7);
  },
  carta: (s: Saida) => {
    chiado(s, s.t, 2600, 0.07, 0.5, 0.7);
    tom(s, s.t + 0.05, 190, 120, 0.05, 0.3);
  },
  // Carta caindo na fogueira: o sopro das chamas e uns estalos de lenha.
  fogo: (s: Saida) => {
    chiado(s, s.t, 2600, 0.07, 0.4, 0.7);
    chiado(s, s.t + 0.3, 480, 0.4, 0.55, 0.5);
    for (let i = 0; i < 4; i += 1) chiado(s, s.t + 0.34 + Math.random() * 0.35, 1800 + Math.random() * 2200, 0.02, 0.45, 2.5);
  },
  // As cartas queimando: o fogo cresce e estala enquanto o papel some.
  queimar: (s: Saida, quantas = 1) => {
    const dura = 1.9 + quantas * 0.14;
    for (let i = 0; i < 5; i += 1) chiado(s, s.t + i * 0.32, 340 + i * 40, 0.75, 0.42 - i * 0.05, 0.5);
    for (let i = 0; i < 10 + quantas * 3; i += 1) chiado(s, s.t + 0.1 + Math.random() * dura, 1500 + Math.random() * 3200, 0.018 + Math.random() * 0.02, 0.2 + Math.random() * 0.35, 2.5);
  },
  moeda: (s: Saida, quantas = 3) => {
    for (let i = 0; i < Math.min(5, Math.max(1, quantas)); i += 1) {
      const inicio = s.t + i * 0.065;
      const base = 2100 + (i % 3) * 260;
      tom(s, inicio, base, base * 0.995, 0.16, 0.2);
      tom(s, inicio, base * 1.51, base * 1.5, 0.1, 0.12);
    }
  },
  verdade: (s: Saida) => {
    tom(s, s.t, 130, 60, 0.18, 0.8);
    chiado(s, s.t, 500, 0.08, 0.5);
    tom(s, s.t + 0.16, 392, 392, 0.22, 0.22, 'triangle');
    tom(s, s.t + 0.3, 523, 523, 0.34, 0.22, 'triangle');
  },
  mentira: (s: Saida) => {
    tom(s, s.t, 120, 48, 0.28, 0.95);
    chiado(s, s.t, 380, 0.12, 0.7);
    tom(s, s.t + 0.18, 233, 220, 0.3, 0.2, 'triangle');
    tom(s, s.t + 0.4, 175, 156, 0.45, 0.22, 'triangle');
  },
  balao: (s: Saida) => tom(s, s.t, 420, 700, 0.08, 0.25),
  lapis: (s: Saida) => {
    chiado(s, s.t, 4200, 0.05, 0.22, 0.9);
    chiado(s, s.t + 0.07, 3600, 0.07, 0.2, 0.9);
  },
};

export type NomeDoSom = keyof typeof SONS;

let contexto: AudioContext | null = null;
let mestre: AudioNode | null = null;

// O navegador só deixa tocar depois do primeiro toque da pessoa na página.
function preparar(): void {
  if (contexto) {
    if (contexto.state === 'suspended') void contexto.resume();
    return;
  }
  contexto = new AudioContext();
  const ganho = contexto.createGain();
  ganho.gain.value = MASTER_VOLUME;
  const limitador = contexto.createDynamicsCompressor();
  ganho.connect(limitador);
  limitador.connect(contexto.destination);
  mestre = ganho;
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', preparar);
  window.addEventListener('keydown', preparar);
}

export function somLigado(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== 'nao';
}

export function ligarSom(ligado: boolean): void {
  localStorage.setItem(STORAGE_KEY, ligado ? 'sim' : 'nao');
}

export function tocar(nome: NomeDoSom, valor?: number): void {
  if (!contexto || !mestre || contexto.state !== 'running' || !somLigado()) return;
  SONS[nome]({ ctx: contexto, destino: mestre, t: contexto.currentTime + 0.01 }, valor);
}
