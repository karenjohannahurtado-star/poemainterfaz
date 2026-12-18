/* ===== 9. LAS 7 ESCENAS DEL STORYBOARD =====
   lines: [texto, fase]  (la línea cobra vida cuando se cumple esa fase de acción) */
const ESC = [
  { cam: 0, burro: 130, fases: 1,
    lines: [["Esta fabulilla,",1],["salga bien o mal,",1],["me ha ocurrido ahora",1],["por casualidad.",1]] },
  { cam: 1, burro: 80, fases: 1,
    lines: [["Cerca de unos prados",1],["que hay en mi lugar,",1],["pasaba un borrico",1],["por casualidad.",1]] },
  { cam: 1, burro: 68, fases: 1,
    lines: [["Una flauta en ellos",1],["halló, que un zagal",1],["se dejó olvidada",1],["por casualidad.",1]] },
  { cam: 1, burro: 76, fases: 2,
    lines: [["Acercóse a olerla",1],["el dicho animal,",1],["y dio un resoplido",2],["por casualidad.",2]] },
  { cam: 1, burro: 46, fases: 1,
    lines: [["En la flauta el aire",1],["se hubo de colar,",1],["y sonó la flauta",1],["por casualidad.",1]] },
  { cam: 1, burro: 62, fases: 1,
    lines: [["«¡Oh!», dijo el borrico,",1],["«¡qué bien sé tocar!",1],["¡Y dirán que es mala",1],["la música asnal!»",1]] },
  { cam: 1, burro: 54, escala: 1.6, fases: 1,
    lines: [["Sin reglas del arte,",1],["borriquitos hay",1],["que una vez aciertan",1],["por casualidad.",1]] }
];
const FLAUTA_X = 21;

/* ===== 10. ESTADO ===== */
const $ = id => document.getElementById(id);
const esc = $("escena"), burro = $("burro"), cuerpo = $("cuerpo"), flauta = $("flauta"), sombrero = $("sombrero");
const rand = (a, b) => a + Math.random() * (b - a);
let MODO = "ciego";                 // 1.er intento: sin poema. 2.º intento: con poema.
let paso = 0, fase = 0, burroX = 130, bloq = false, audio = null;
let arrastraB = null, arrastraF = null, mirando = false, clics = 0;
/* Ayuda gradual (solo hay dos gestos: clic o arrastre):
   1.º la diana dorada, si pasan 5 s sin avanzar o hay más de 5 intentos fallidos;
   2.º la palabra «Arrastre» / «Da click», si con la diana visible fallan 3 intentos más. */
let ayuda = false, etiqueta = false, idle = null, fallos = 0, fallosAyuda = 0;
for (let i = 0; i < 7; i++) $("puntos").appendChild(document.createElement("i"));

/* ===== 11. POSICIONES ===== */
const pct = e => (e.clientX - esc.getBoundingClientRect().left) / esc.clientWidth * 100;
const enEsc = e => { const s = esc.getBoundingClientRect(); return { x: e.clientX - s.left, y: e.clientY - s.top }; };
function centro(el) {
  const r = el.getBoundingClientRect(), s = esc.getBoundingClientRect();
  return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top };
}
const setBurro = x => { burroX = x; burro.style.left = x + "%"; };
const setDir = d => cuerpo.style.setProperty("--dir", d);

/* ===== 12. SONIDO ===== */
let master = null, silenciado = false;   // control general de volumen: permite silenciar todo el sonido
function audioInit() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    master = audio.createGain(); master.gain.value = silenciado ? 0 : 1; master.connect(audio.destination);
  }
  if (audio.state === "suspended") audio.resume();
}
function tono(f, d = 0.8, vol = 0.25) {
  audioInit();
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(), v = audio.createOscillator(), vg = audio.createGain();
  o.type = "sine"; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 60;
  v.frequency.value = 5.5; vg.gain.value = 5; v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(master); o.start(t); v.start(t); o.stop(t + d + 0.05); v.stop(t + d + 0.05);
}
const notaAlAzar = () => tono([392, 440, 494, 523, 587, 659][Math.floor(Math.random() * 6)]);
function soplo() {
  audioInit();
  const n = audio.sampleRate * 0.5, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = b; f.type = "bandpass"; f.frequency.value = 700; g.gain.value = 0.5;
  s.connect(f).connect(g).connect(master); s.start();
}

/* ===== 13. PARTÍCULAS ===== */
function notas(desde, n = 1) {
  const c = centro(desde);
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"); s.className = "mus";
    s.textContent = ["♪", "♫", "♩"][Math.floor(Math.random() * 3)];
    s.style.left = (c.x + rand(-20, 20)) + "px"; s.style.top = c.y + "px";
    s.style.setProperty("--dx", rand(-50, 50) + "px"); esc.appendChild(s);
    setTimeout(() => s.remove(), 2300);
  }
}
function puff() {
  const c = centro($("dBoca"));
  for (let i = 0; i < 9; i++) {
    const p = document.createElement("span"); p.className = "polvo";
    p.style.left = c.x + "px"; p.style.top = (c.y + rand(-8, 8)) + "px";
    p.style.setProperty("--dx", (-rand(50, 140)) + "px"); p.style.setProperty("--dy", rand(-12, 24) + "px");
    esc.appendChild(p); setTimeout(() => p.remove(), 1200);
  }
}

/* ===== 14. TEXTO (solo se muestra en el segundo intento) Y ESTADO DE ESCENA ===== */
function aplicar() {
  $("estrofa").querySelectorAll(".v").forEach(p => {
    const vivo = +p.dataset.f <= fase;
    p.classList.toggle("vivo", vivo);
  });
}
function pintarTexto() {
  const cont = $("estrofa"), mostrarPoema = MODO === "poema";
  cont.classList.add("sale");
  setTimeout(() => {
    cont.innerHTML = mostrarPoema ? ESC[paso].lines.map(([t, f]) =>
      '<p class="v" data-f="' + f + '">' + t + "</p>").join("") : "";
    cont.classList.remove("sale"); aplicar();
  }, paso > 0 ? 500 : 0);
}
function reiniciarAyuda() {          // empieza una acción nueva: se borra la ayuda y se cuentan de nuevo el tiempo y los fallos
  ayuda = false; etiqueta = false; fallos = 0; fallosAyuda = 0; clearTimeout(idle);
  idle = setTimeout(mostrarAyuda, 5000);
  dianas();
}
function actividad() { if (!ayuda) { clearTimeout(idle); idle = setTimeout(mostrarAyuda, 5000); } }   // mientras arrastra no cuenta como "demora"
function mostrarAyuda() { if (ayuda || bloq) return; ayuda = true; fallosAyuda = 0; dianas(); }
function registrarFallo() {          // un intento que no cumple la acción: clic fuera, soltar a medias…
  if (bloq) return;
  fallos++;
  if (!ayuda) { if (fallos > 5) mostrarAyuda(); }
  else if (++fallosAyuda >= 3) etiqueta = true;
  dianas();
}
const TAREAS = [["#dNota", "Da click"], ["#dOjo", "Arrastre"], ["#dOjo", "Arrastre"], null, ["#dFlauta", "Da click"], ["#dFlauta", "Arrastre"], ["#dFlauta", "Da click"]];
function actualizarEtiqueta() {
  const el = $("etiqueta");
  const t = paso === 3 ? (fase === 0 ? ["#dOjo", "Arrastre"] : ["#dBoca", "Da click"]) : TAREAS[paso];
  if (!etiqueta || bloq || !t) { el.classList.remove("ver"); return; }
  const c = centro(document.querySelector(t[0]));
  el.textContent = t[1]; el.style.left = c.x + "px"; el.style.top = c.y + "px"; el.classList.add("ver");
}
function dianas() {
  const mostrar = {
    dNota:   paso === 0 && fase === 0,
    dOjo:    (paso === 1 || paso === 2 || paso === 3) && fase === 0,
    dBoca:   (paso === 3 && fase === 1) || paso === 5,
    dFlauta: paso >= 2 && fase === 0
  };
  Object.entries(mostrar).forEach(([id, v]) => {
    const el = $(id); el.classList.toggle("off", !v || bloq); el.classList.toggle("ver", v && ayuda && !bloq);
  });
  actualizarEtiqueta();
}
function irA(n) {
  paso = n; fase = 0; bloq = false;
  const e = ESC[n];
  esc.style.setProperty("--cam", e.cam);
  burro.style.setProperty("--s", e.escala || 1);
  setBurro(e.burro);
  if (n >= 2) setDir(-1);
  flauta.classList.toggle("visible", n >= 2);
  sombrero.classList.toggle("visible", n >= 2 && n < 6);      // el sombrero espera junto a la flauta…
  if (n === 6) setTimeout(() => burro.classList.add("sentado"), 900);   // …y en la última escena se lo pone y se sienta
  [...$("puntos").children].forEach((d, i) => d.classList.toggle("on", i < n));
  $("anuncio").textContent = "Escena " + (n + 1) + " de 7.";
  clics = 0;
  pintarTexto(); reiniciarAyuda();
}
function hecho() {
  fase++; aplicar(); tono(659, 0.5, 0.2); setTimeout(() => tono(784, 0.6, 0.2), 140);
  if (fase >= ESC[paso].fases) {
    bloq = true;
    setTimeout(() => paso < 6 ? irA(paso + 1) : final(), paso === 6 ? 2400 : 2200);
  }
  reiniciarAyuda();
}

/* ===== 15. ESCENA 1: el narrador ===== */
function tocarCuaderno() { if (paso !== 0 || bloq) return; audioInit(); tono(330, 0.3, 0.15); hecho(); }
$("dNota").addEventListener("pointerdown", tocarCuaderno);
$("dNota").addEventListener("click", e => { if (e.detail === 0) tocarCuaderno(); });   // e.detail === 0: activado con el teclado

/* ===== 16. ESCENAS 2 y 4: arrastrar al burro ===== */
burro.addEventListener("pointerdown", e => {
  if (bloq || !(paso === 1 || (paso === 3 && fase === 0))) return;
  audioInit(); arrastraB = { off: burroX - pct(e), izq: false };
  burro.setPointerCapture(e.pointerId); burro.classList.add("arrastra");
});
burro.addEventListener("pointermove", e => {
  if (!arrastraB) return;
  const x = Math.max(12, Math.min(92, pct(e) + arrastraB.off));
  if (Math.abs(x - burroX) > 0.2) setDir(x < burroX ? -1 : 1);
  setBurro(x); actividad();
  if (paso === 1) {
    if (x < 32) arrastraB.izq = true;
    if (arrastraB.izq && x > 68) soltarBurro(true);
  } else if (Math.abs(x - FLAUTA_X) < 17) { setDir(-1); soltarBurro(true); }
});
function soltarBurro(ok) {
  const intento = !!arrastraB; arrastraB = null; burro.classList.remove("arrastra");
  if (ok) hecho(); else if (intento) registrarFallo();   // soltó a medias
}
burro.addEventListener("pointerup", () => soltarBurro(false));
burro.addEventListener("pointercancel", () => soltarBurro(false));

/* ===== 17. ESCENA 3: la mirada hasta la flauta ===== */
function linea(e) {
  const o = centro($("dOjo")), p = enEsc(e), l = $("linea");
  l.setAttribute("x1", o.x); l.setAttribute("y1", o.y); l.setAttribute("x2", p.x); l.setAttribute("y2", p.y); l.setAttribute("opacity", 1);
}
$("dOjo").addEventListener("pointerdown", e => {
  if (bloq || paso !== 2) return;
  e.stopPropagation(); audioInit(); mirando = true; $("dOjo").setPointerCapture(e.pointerId); linea(e);
});
$("dOjo").addEventListener("pointermove", e => { if (mirando) linea(e); });
$("dOjo").addEventListener("pointerup", e => {
  if (!mirando) return;
  mirando = false; $("linea").setAttribute("opacity", 0);
  const p = enEsc(e), f = centro(flauta);
  if (Math.hypot(p.x - f.x, p.y - f.y) < esc.clientWidth * 0.1) { flauta.classList.add("brilla"); sombrero.classList.add("brilla"); hecho(); }
  else registrarFallo();
});

/* ===== 18. ESCENA 4 (parte 2): resoplido ===== */
function resoplar() {
  if (bloq || paso !== 3 || fase !== 1) return;
  soplo(); puff();
  cuerpo.classList.add("resopla"); setTimeout(() => cuerpo.classList.remove("resopla"), 600);
  flauta.classList.add("vibra"); setTimeout(() => flauta.classList.remove("vibra"), 700);
  hecho();
}
$("dBoca").addEventListener("pointerdown", resoplar);
$("dBoca").addEventListener("click", e => { if (e.detail === 0) resoplar(); });

/* ===== 19. FLAUTA: escena 5 (clic), 6 (arrastrarla a la boca), 7 (cinco clics) ===== */
flauta.addEventListener("pointerdown", e => {
  if (bloq || fase !== 0) return;
  audioInit();
  if (paso === 4) {
    notaAlAzar(); notas(flauta, 5);
    flauta.classList.add("vibra"); setTimeout(() => flauta.classList.remove("vibra"), 700);
    hecho();
  } else if (paso === 5) {
    arrastraF = { x0: e.clientX, y0: e.clientY };
    flauta.setPointerCapture(e.pointerId); flauta.classList.add("arrastra");
  } else if (paso === 6) {
    clics++; notaAlAzar(); notas(flauta, 2);                    // una nota por clic
    cuerpo.classList.remove("resopla"); void cuerpo.offsetWidth; cuerpo.classList.add("resopla");   // el burro se anima con cada nota
    if (clics >= 5) hecho();
  }
});
flauta.addEventListener("pointermove", e => {
  if (!arrastraF) return;
  flauta.style.setProperty("--dx", (e.clientX - arrastraF.x0) + "px");
  flauta.style.setProperty("--dy", (e.clientY - arrastraF.y0) + "px");
});
function soltarFlauta() {
  if (!arrastraF) return;
  arrastraF = null; flauta.classList.remove("arrastra");
  const c = centro(flauta), b = centro($("dBoca"));
  if (Math.hypot(c.x - b.x, c.y - b.y) < esc.clientWidth * 0.12) {
    flauta.classList.add("acopla");
    const dx = parseFloat(flauta.style.getPropertyValue("--dx")) + (b.x - c.x), dy = parseFloat(flauta.style.getPropertyValue("--dy")) + (b.y - c.y);
    flauta.style.setProperty("--dx", dx + "px"); flauta.style.setProperty("--dy", dy + "px");
    setTimeout(() => {
      flauta.classList.remove("acopla", "brilla"); flauta.style.removeProperty("--dx"); flauta.style.removeProperty("--dy");
      flauta.classList.add("enBoca"); cuerpo.appendChild(flauta);
      burro.style.setProperty("--s", 1.12);
      notaAlAzar(); notas(flauta, 3); hecho();
    }, 380);
  } else {
    registrarFallo();
    flauta.classList.add("acopla"); flauta.style.setProperty("--dx", "0px"); flauta.style.setProperty("--dy", "0px");
    setTimeout(() => flauta.classList.remove("acopla"), 400);
  }
}
flauta.addEventListener("pointerup", soltarFlauta);
flauta.addEventListener("pointercancel", soltarFlauta);

/* ===== 20. FINAL: 1.er intento → invitación a repetir con poema; 2.º intento → poema completo ===== */
function final() {
  [...$("puntos").children].forEach(d => d.classList.add("on"));
  let k = 0; const t = setInterval(() => { notas(flauta, 1); if (++k > 8) clearInterval(t); }, 700);
  if (MODO === "ciego") { $("cierre").classList.add("on"); return; }
  const limpio = t => t;
  $("estrofa").innerHTML = '<div class="completo">' + ESC.map(e => "<p>" + e.lines.map(l => limpio(l[0])).join("<br>") + "</p>").join("") +
    '</div><p class="pregunta">¿Tocaste tú la flauta… o sonó por casualidad?</p><button class="boton" id="otra" type="button">Volver a empezar</button>';
  $("otra").addEventListener("click", () => reiniciar("ciego"));
}

/* ===== 21. REINICIAR (sin recargar la página) ===== */
function reiniciar(modo) {
  MODO = modo;
  $("app").classList.toggle("sin-poema", modo === "ciego");
  $("cierre").classList.remove("on");
  clics = 0; arrastraB = arrastraF = null; mirando = false;
  flauta.classList.remove("enBoca", "brilla", "vibra", "arrastra", "acopla");
  flauta.style.removeProperty("--dx"); flauta.style.removeProperty("--dy"); esc.appendChild(flauta);
  sombrero.classList.remove("brilla");
  burro.classList.remove("sentado"); $("estrofa").innerHTML = "";
  document.querySelectorAll(".mus, .polvo").forEach(n => n.remove());
  irA(0);
}
$("repetir").addEventListener("click", () => reiniciar("poema"));

/* un clic fuera del lugar correcto cuenta como intento fallido */
esc.addEventListener("pointerdown", e => {
  if (bloq) return;
  const objetivo = ["#dNota", "#burro", "#dOjo", fase === 0 ? "#burro" : "#dBoca", "#flauta", "#flauta", "#flauta"][paso];
  if (!e.target.closest(objetivo)) registrarFallo();
});

/* ===== 22. ACCESIBILIDAD: silenciar sonido y leer el poema completo como texto real ===== */
$("sonido").addEventListener("click", () => {
  silenciado = !silenciado;
  if (master) master.gain.value = silenciado ? 0 : 1;
  $("sonido").textContent = silenciado ? "Activar sonido" : "Silenciar sonido";
});
const dialogo = $("poema-completo");
function abrirPoema(e) { if (e) e.preventDefault(); dialogo.hidden = false; $("cerrarPoema").focus(); }
function cerrarPoema() { dialogo.hidden = true; $("verPoema").focus(); }
$("verPoema").addEventListener("click", abrirPoema);
$("cerrarPoema").addEventListener("click", cerrarPoema);
dialogo.addEventListener("click", e => { if (e.target === dialogo) cerrarPoema(); });
document.addEventListener("keydown", e => {
  if (dialogo.hidden) return;
  if (e.key === "Escape") cerrarPoema();
  if (e.key === "Tab") { e.preventDefault(); $("cerrarPoema").focus(); }   // el foco se queda dentro del diálogo
});

irA(0);
