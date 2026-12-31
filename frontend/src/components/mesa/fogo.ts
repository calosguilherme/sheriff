// O fogo da fogueira: chamas em WebGL, a carta que queima e as faíscas. Tudo desenhado aqui, sem material
// de terceiros. As medidas são as da fogueira de referência, 353 × 250; o CSS a estica para qualquer tela.
export const LARGURA = 353;
export const ALTURA = 250;
const MEIO = LARGURA / 2;
const CHAO = 201;
// O papel da carta que queima e as faíscas passam das bordas da fogueira.
const SOBRA = { esquerda: 60, topo: 90, largura: 473, altura: 340 };
const CARTA = { largura: 122, altura: 194, escala: 73 / 122 };
const QUEIMA_MS = 1900;
const ENTRE_CARTAS_MS = 140;
// Sem movimento a carta só some; o aviso ainda precisa de tempo para ser lido.
const QUEIMA_PARADA_MS = 900;

export interface CartaNoFogo {
  elemento: HTMLElement;
  x: number;
  y: number;
  giro: number;
}

export interface Fogo {
  atear: () => void;
  // Devolve quanto tempo a queima leva.
  queimar: (cartas: CartaNoFogo[]) => number;
  // Troca recusada ou já terminada: nada mais queima.
  parar: () => void;
  apagar: () => void;
}

const VERTICE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
const CHAMA = `precision highp float;uniform vec2 r;uniform float t,forca,semente,larg;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.6+n(p*2.03+7.)*.28+n(p*4.1+3.)*.12;}
void main(){vec2 u=gl_FragCoord.xy/r;float y=u.y;float x=(u.x-.5)*2./larg;
 float vento=(fbm(vec2(x*1.3+semente,y*1.6-t*1.25))-.5);x+=vento*.75*y;
 float copa=max(0.,1.-pow(abs(x),1.9));
 float lingua=.42+.95*pow(n(vec2(x*3.1+semente*3.,t*.85)),1.25);
 float alto=copa*lingua*forca;
 float rasgo=(fbm(vec2(x*3.4+semente,y*3.4-t*2.3))-.5);
 alto=alto/(1.+.22*alto);float c=(alto-y)/max(.16,alto)+rasgo*(.35+y*1.05);c-=smoothstep(.8,1.,y)*1.2;
 c*=smoothstep(0.,.09,copa);
 float a=smoothstep(0.,.035,c);
 vec3 cor=vec3(.36,.07,.03);
 cor=mix(cor,vec3(.83,.2,.05),smoothstep(.055,.085,c));
 cor=mix(cor,vec3(.96,.44,.08),smoothstep(.25,.29,c));
 cor=mix(cor,vec3(1.,.72,.2),smoothstep(.47,.52,c));
 cor=mix(cor,vec3(1.,.93,.6),smoothstep(.7,.76,c));
 gl_FragColor=vec4(cor*a,a);}`;

type Desenhar = (tempo: number, forca: number) => void;

function novaTela(dono: HTMLElement, classe: string, largura: number, altura: number): HTMLCanvasElement {
  const tela = document.createElement('canvas');
  tela.className = classe;
  tela.width = largura;
  tela.height = altura;
  tela.setAttribute('aria-hidden', 'true');
  dono.append(tela);
  return tela;
}

function chama(tela: HTMLCanvasElement, semente: number, largura: number): Desenhar | null {
  const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  const programa = gl?.createProgram();
  if (!gl || !programa) return null;
  const partes: [number, string][] = [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, CHAMA]];
  for (const [tipo, codigo] of partes) {
    const parte = gl.createShader(tipo);
    if (!parte) return null;
    gl.shaderSource(parte, codigo);
    gl.compileShader(parte);
    gl.attachShader(programa, parte);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ponto = gl.getAttribLocation(programa, 'a');
  gl.enableVertexAttribArray(ponto);
  gl.vertexAttribPointer(ponto, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(programa, 'r'), tela.width, tela.height);
  gl.uniform1f(gl.getUniformLocation(programa, 'semente'), semente);
  gl.uniform1f(gl.getUniformLocation(programa, 'larg'), largura);
  const tempoDaChama = gl.getUniformLocation(programa, 't');
  const forcaDaChama = gl.getUniformLocation(programa, 'forca');
  return (tempo, forca) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(tempoDaChama, tempo);
    gl.uniform1f(forcaDaChama, forca);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

const carregar = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const imagem = new Image();
    imagem.onload = () => resolve(imagem);
    imagem.onerror = reject;
    imagem.src = src;
  });

// Copia a carta da tela para um desenho que dá para queimar ponto a ponto.
async function fotografar(elemento: HTMLElement, giro: number): Promise<HTMLCanvasElement> {
  const carta = elemento.querySelector<HTMLElement>('.good-card')!;
  const foto = document.createElement('canvas');
  foto.width = CARTA.largura;
  foto.height = CARTA.altura;
  const pincel = foto.getContext('2d')!;
  const escala = CARTA.largura / carta.offsetWidth;
  const fundo = /url\("?(.+?)"?\)/.exec(getComputedStyle(carta).backgroundImage)?.[1];

  // Desfaz o giro da carta para achar o lugar certo de cada desenho dentro dela.
  const caixa = carta.getBoundingClientRect();
  const angulo = (-giro * Math.PI) / 180;
  const luzes = document.getElementById('luz-bola')?.closest('defs');
  const desenhos = await Promise.all(
    [...carta.querySelectorAll('svg')].map(async (svg) => {
      const lugar = svg.getBoundingClientRect();
      const dx = lugar.x + lugar.width / 2 - (caixa.x + caixa.width / 2);
      const dy = lugar.y + lugar.height / 2 - (caixa.y + caixa.height / 2);
      const largura = svg.clientWidth * escala;
      const altura = svg.clientHeight * escala;
      const copia = svg.cloneNode(true) as SVGSVGElement;
      if (luzes) copia.prepend(luzes.cloneNode(true));
      copia.setAttribute('width', String(largura * 2));
      copia.setAttribute('height', String(altura * 2));
      copia.style.color = getComputedStyle(svg).color;
      const imagem = await carregar(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copia))}`);
      return {
        imagem,
        largura,
        altura,
        x: CARTA.largura / 2 + (dx * Math.cos(angulo) - dy * Math.sin(angulo)) * escala - largura / 2,
        y: CARTA.altura / 2 + (dx * Math.sin(angulo) + dy * Math.cos(angulo)) * escala - altura / 2,
      };
    }),
  );
  if (fundo) pincel.drawImage(await carregar(fundo), 0, 0, CARTA.largura, CARTA.altura);
  desenhos.forEach((desenho) => pincel.drawImage(desenho.imagem, desenho.x, desenho.y, desenho.largura, desenho.altura));

  pincel.textAlign = 'center';
  pincel.textBaseline = 'middle';
  for (const texto of carta.querySelectorAll<HTMLElement>('.good-card__value, .good-card__penalty, .good-card__name')) {
    const estilo = getComputedStyle(texto);
    pincel.font = `${estilo.fontWeight} ${parseFloat(estilo.fontSize) * escala}px ${estilo.fontFamily}`;
    pincel.fillStyle = estilo.color;
    pincel.fillText(texto.firstChild?.textContent + (texto.childNodes[1]?.nodeType === Node.TEXT_NODE ? texto.childNodes[1].textContent ?? '' : ''), (texto.offsetLeft + texto.offsetWidth / 2) * escala, (texto.offsetTop + texto.offsetHeight / 2) * escala);
  }
  // Avisa já, e não no meio da queima, se o navegador não deixar ler o desenho.
  pincel.getImageData(0, 0, 1, 1);
  return foto;
}

// O desenho do fogo comendo o papel: manchas que não se repetem de uma carta para outra.
const manchas = (() => {
  let pronto: Float32Array | null = null;
  const sorte = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const ruido = (x: number, y: number) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const u = (x - i) ** 2 * (3 - 2 * (x - i));
    const v = (y - j) ** 2 * (3 - 2 * (y - j));
    return (sorte(i, j) * (1 - u) + sorte(i + 1, j) * u) * (1 - v) + (sorte(i, j + 1) * (1 - u) + sorte(i + 1, j + 1) * u) * v;
  };
  return () => {
    if (pronto) return pronto;
    pronto = new Float32Array(CARTA.largura * CARTA.altura);
    for (let y = 0; y < CARTA.altura; y += 1) {
      for (let x = 0; x < CARTA.largura; x += 1) {
        pronto[y * CARTA.largura + x] = ruido(x / 19, y / 19) * 0.62 + ruido(x / 7 + 9, y / 7) * 0.26 + ruido(x / 3, y / 3 + 5) * 0.12;
      }
    }
    return pronto;
  };
})();

// Queima de baixo para cima: o papel escurece, a borda acende e o que o fogo passou some.
function queimarPapel(papel: ImageData, quanto: number, desvio: number) {
  const pontos = papel.data;
  const mapa = manchas();
  const frente = quanto * 1.42 - 0.12;
  for (let y = 0; y < CARTA.altura; y += 1) {
    for (let x = 0; x < CARTA.largura; x += 1) {
      const i = (y * CARTA.largura + x) * 4;
      if (!pontos[i + 3]) continue;
      const resiste = (1 - y / CARTA.altura) * 0.72 + mapa[((y + desvio) % CARTA.altura) * CARTA.largura + x] * 0.42 - Math.abs(x / CARTA.largura - 0.5) * 0.16;
      const v = frente - resiste;
      if (v > 0.05) pontos[i + 3] = 0;
      else if (v > 0.022) [pontos[i], pontos[i + 1], pontos[i + 2]] = [255, 214, 96];
      else if (v > -0.004) [pontos[i], pontos[i + 1], pontos[i + 2]] = [240, 104, 22];
      else if (v > -0.24) {
        const inteiro = Math.max(0.1, 0.12 + 0.88 * ((-v - 0.06) / 0.18));
        pontos[i] = pontos[i] * inteiro + 26 * (1 - inteiro);
        pontos[i + 1] = pontos[i + 1] * inteiro * (0.72 + 0.28 * inteiro) + 12 * (1 - inteiro);
        pontos[i + 2] = pontos[i + 2] * inteiro * (0.5 + 0.5 * inteiro) + 6 * (1 - inteiro);
      }
    }
  }
}

interface Faisca { x: number; y: number; vx: number; vy: number; vida: number; dura: number; raio: number; cinza: boolean; giro: number }
interface Queimando extends CartaNoFogo { foto: HTMLCanvasElement; inicio: number; desvio: number }

export function acenderFogo(dono: HTMLElement, parado: boolean): Fogo {
  const telas = [
    novaTela(dono, 'fogueira__chama fogueira__chama--tras', 480, 328),
    novaTela(dono, 'fogueira__papel', 1, 1),
    novaTela(dono, 'fogueira__chama fogueira__chama--frente', 480, 164),
    novaTela(dono, 'fogueira__faiscas', 1, 1),
  ];
  const [telaTras, telaPapel, telaFrente, telaFaiscas] = telas;
  const tras = chama(telaTras, 2.7, 0.92);
  const frente = chama(telaFrente, 11.3, 0.86);
  const semChama = () => dono.classList.add('fogueira--sem-chama');
  if (!tras || !frente) semChama();
  telaTras.addEventListener('webglcontextlost', semChama);

  const papel = telaPapel.getContext('2d')!;
  const ceu = telaFaiscas.getContext('2d')!;
  const rascunho = document.createElement('canvas');
  rascunho.width = CARTA.largura;
  rascunho.height = CARTA.altura;
  const lapis = rascunho.getContext('2d', { willReadFrequently: true })!;

  let faiscas: Faisca[] = [];
  let queimando: Queimando[] = [];
  let forca = 1;
  let alvo = 1;
  let quadro = 0;
  let antes = 0;
  // Muda a cada queima, para uma foto que ficou pronta tarde não acender depois da hora.
  let vez = 0;
  const esperas: number[] = [];
  const depois = (ms: number, agir: () => void) => esperas.push(window.setTimeout(agir, ms));

  const medir = () => {
    const escala = (dono.clientWidth / LARGURA) * Math.min(window.devicePixelRatio || 1, 2);
    for (const tela of [telaPapel, telaFaiscas]) {
      tela.width = Math.max(1, Math.round(SOBRA.largura * escala));
      tela.height = Math.max(1, Math.round(SOBRA.altura * escala));
      tela.getContext('2d')!.setTransform(escala, 0, 0, escala, SOBRA.esquerda * escala, SOBRA.topo * escala);
    }
  };
  const observador = new ResizeObserver(medir);
  observador.observe(dono);
  medir();

  const soltar = (x: number, y: number, cinza: boolean) => faiscas.push({
    x, y, cinza,
    vx: (Math.random() - 0.5) * 34,
    vy: -46 - Math.random() * 78,
    vida: 0,
    dura: 0.8 + Math.random() * 0.9,
    raio: cinza ? 2 + Math.random() * 2.2 : 1 + Math.random() * 1.5,
    giro: Math.random() * 6,
  });

  const limpar = (pincel: CanvasRenderingContext2D) => pincel.clearRect(-SOBRA.esquerda, -SOBRA.topo, SOBRA.largura, SOBRA.altura);

  const desenharPapel = (agora: number) => {
    limpar(papel);
    for (const carta of queimando) {
      const quanto = Math.max(0, (agora - carta.inicio) / QUEIMA_MS);
      if (quanto >= 1) continue;
      lapis.clearRect(0, 0, CARTA.largura, CARTA.altura);
      lapis.drawImage(carta.foto, 0, 0);
      const pontos = lapis.getImageData(0, 0, CARTA.largura, CARTA.altura);
      queimarPapel(pontos, quanto, carta.desvio);
      lapis.putImageData(pontos, 0, 0);
      const cai = quanto * quanto * 24;
      papel.save();
      papel.translate(carta.x, carta.y + cai);
      papel.rotate(((carta.giro + Math.sin(agora / 110 + carta.desvio) * 1.2 * Math.min(1, quanto * 8) + quanto * (carta.giro < 0 ? -6 : 6)) * Math.PI) / 180);
      papel.scale(CARTA.escala, CARTA.escala * (1 - quanto * 0.1));
      papel.drawImage(rascunho, -CARTA.largura / 2, -CARTA.altura / 2);
      papel.restore();
      if (quanto > 0 && Math.random() < 0.75) soltar(carta.x + (Math.random() - 0.5) * 70, carta.y + cai + 55 - quanto * 105, quanto > 0.3 && Math.random() < 0.45);
    }
  };

  const desenharFaiscas = (dt: number) => {
    limpar(ceu);
    if (Math.random() < dt * 9) soltar(MEIO + (Math.random() - 0.5) * 170, CHAO - 50 - Math.random() * 50, false);
    faiscas = faiscas.filter((faisca) => (faisca.vida += dt) < faisca.dura);
    for (const faisca of faiscas) {
      faisca.x += (faisca.vx + Math.sin(faisca.vida * 7 + faisca.giro) * 26) * dt;
      faisca.y += faisca.vy * dt;
      const resta = 1 - faisca.vida / faisca.dura;
      ceu.globalAlpha = Math.min(1, resta * 1.6);
      ceu.beginPath();
      if (faisca.cinza) {
        ceu.fillStyle = '#3a322c';
        ceu.ellipse(faisca.x, faisca.y, faisca.raio, faisca.raio * 0.5, faisca.giro + faisca.vida * 4, 0, 7);
      } else {
        ceu.fillStyle = resta > 0.5 ? '#ffe08a' : '#ff8a2a';
        ceu.arc(faisca.x, faisca.y, faisca.raio, 0, 7);
      }
      ceu.fill();
    }
    ceu.globalAlpha = 1;
  };

  const queimarQuadro = (agora: number) => {
    const dt = antes ? Math.min(0.05, (agora - antes) / 1000) : 0.016;
    antes = agora;
    const tempo = (agora / 1000) % 600;
    forca += (alvo - forca) * Math.min(1, dt * 5);
    const viva = forca * (1 + Math.sin(tempo * 11) * 0.025 + Math.sin(tempo * 6.3) * 0.03);
    tras?.(tempo, viva * 0.78);
    frente?.(tempo + 4, viva * 0.62);
    dono.style.setProperty('--clarao', String(Math.min(1, viva * 0.72).toFixed(2)));
    desenharPapel(agora);
    desenharFaiscas(dt);
    quadro = requestAnimationFrame(queimarQuadro);
  };

  if (parado) {
    tras?.(1.4, 0.78);
    frente?.(5.4, 0.62);
  } else quadro = requestAnimationFrame(queimarQuadro);

  const parar = () => {
    vez += 1;
    esperas.splice(0).forEach((id) => window.clearTimeout(id));
    queimando = [];
    alvo = 1;
  };

  return {
    parar,
    atear: () => {
      if (parado) return;
      depois(330, () => {
        alvo = 1.25;
        for (let i = 0; i < 16; i += 1) soltar(MEIO + (Math.random() - 0.5) * 110, CHAO - 70 + Math.random() * 44, false);
      });
      depois(620, () => { alvo = 1; });
    },
    queimar: (cartas) => {
      if (parado) {
        cartas.forEach((carta) => { carta.elemento.style.visibility = 'hidden'; });
        return QUEIMA_PARADA_MS;
      }
      parar();
      const estaVez = vez;
      alvo = 1.5;
      const comeco = performance.now() + 120;
      cartas.forEach((carta, i) => {
        const inicio = comeco + i * ENTRE_CARTAS_MS;
        void fotografar(carta.elemento, carta.giro)
          .then((foto) => {
            if (vez !== estaVez) return;
            depois(Math.max(0, inicio - performance.now()), () => {
              queimando.push({ ...carta, foto, inicio: Math.max(inicio, performance.now()), desvio: Math.floor(Math.random() * 40) });
              carta.elemento.style.visibility = 'hidden';
            });
          })
          .catch(() => { if (vez === estaVez) carta.elemento.classList.add('card-slot--sumindo'); });
      });
      const dura = 120 + (cartas.length - 1) * ENTRE_CARTAS_MS + QUEIMA_MS + 150;
      depois(dura - 700, () => { alvo = 1; });
      return dura;
    },
    apagar: () => {
      parar();
      cancelAnimationFrame(quadro);
      observador.disconnect();
      telaTras.removeEventListener('webglcontextlost', semChama);
      // O navegador só aguenta alguns desenhos destes por página: devolve os dois ao sair da etapa.
      [telaTras, telaFrente].forEach((tela) => tela.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext());
      telas.forEach((tela) => tela.remove());
    },
  };
}
