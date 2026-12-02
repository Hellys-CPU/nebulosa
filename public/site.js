// Nebulosa Studios: o céu (nebulosa em WebGL), a Nebi, a abertura e o berçário.
(function () {
  'use strict';
  var raiz = document.documentElement;
  var reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var comAbertura = raiz.classList.contains('com-abertura');
  var COR = { fundo: '#080A18', k: ['#2C3D8F', '#34BDB8', '#A8402A', '#F08A3C', '#B05A92', '#FFE39A'], nuc: '#FFF4D8' };
  function rgb(h) { var c = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16) / 255; }); }

  var cv = document.getElementById('ceu');
  var veu = document.querySelector('.veu');
  var nebi = document.getElementById('nebi');

  // Estado
  var nasc = comAbertura ? 0 : 1;          // 0 = gás espalhado, 1 = Nebi formada
  var mouse = { x: innerWidth * .62, y: innerHeight * .45 }, forca = 0, forcaAlvo = 0;
  var rol = 0, inicio = performance.now();

  // ---------- WebGL ----------
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 r,cn,m,cam;uniform float t,nasc,W,mf,zoom;uniform vec3 fundo,k0,k1,k2,k3,k4,k5,nuc;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 mm=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=mm*p;a*=.5;}return v;}',
    'float bola(vec2 w,vec2 c,float k){vec2 d=w-c;return k/(dot(d,d)+.012);}',
    'void main(){',
    ' vec2 px=gl_FragCoord.xy;float mn=min(r.x,r.y);',
    ' vec2 uv=(px-.5*r)/mn;',
    ' vec2 p=uv*zoom+cam;float tt=t*.05;',
    ' vec2 dm=(px-m)/mn;float infl=exp(-dot(dm,dm)*9.)*mf;vec2 gira=vec2(-dm.y,dm.x)*infl;',
    ' p+=gira*.6;',
    ' vec2 q=vec2(fbm(p*1.3+vec2(tt,-tt*.6)),fbm(p*1.3+vec2(5.2-tt*.7,1.3+tt)));',
    ' vec2 q2=vec2(fbm(p*2.6+q*2.+vec2(1.7,9.2)+tt*1.3),fbm(p*2.6+q*2.+vec2(8.3,2.8)-tt*1.1));',
    ' vec2 dw=.35*(q-.5)+.1*(q2-.5);vec2 w=p+dw;',
    ' float nv=fbm(w*1.15+q2*.9);',
    ' float nuvem=smoothstep(.22,.68,nv)*smoothstep(1.8,.3,length(uv-vec2(.15,0.)));',
    // A Nebi, em coordenadas da caixa dela
    ' vec2 nl=(px-cn)/W*1.15;',
    ' vec2 wl=nl+dw*.8+gira*.5;',
    ' float sp=1.+(1.-nasc)*3.;',
    ' float f=bola(wl,vec2(-.04+.02*sin(t*.45),-.01)*sp,.060)+bola(wl,vec2(.15,.06+.02*cos(t*.38))*sp,.032)+bola(wl,vec2(-.19,.11+.015*sin(t*.5))*sp,.022)+bola(wl,vec2(.05,-.17)*sp,.026)+bola(wl,vec2(-.02,.19+.02*cos(t*.33))*sp,.018);',
    ' float corpo=smoothstep(.9,3.2,f)*smoothstep(0.,.5,nasc);',
    ' float d=fbm(w*4.+q2*1.6-tt*2.);',
    ' float dens=clamp(nuvem*(.35+.95*d)+corpo*(.25+1.05*d),0.,1.);',
    ' float fio=smoothstep(.45,.75,fbm(w*7.+q*3.+tt))*(.35*nuvem+.55*smoothstep(.35,1.1,f));',
    ' dens=max(dens,fio*.8);',
    ' dens*=smoothstep(0.,.6,nasc*1.2+.25*nv-.15);',
    // Cor: lado frio e lado quente, magenta no encontro, poeira escura, miolo amarelo
    ' float temp=smoothstep(-.35,.35,uv.x*1.1+(fbm(w*1.2+vec2(3.1,7.7)+tt*.6)-.5)*1.3);',
    ' vec3 frio=mix(k0,k1,smoothstep(.15,.7,dens));',
    ' vec3 quente=mix(k2,k3,smoothstep(.25,.85,dens));',
    ' vec3 cl=mix(frio,quente,temp);',
    ' float borda=1.-abs(temp*2.-1.);',
    ' cl=mix(cl,k4,clamp(borda*.7*smoothstep(.2,.6,dens)*(.4+fbm(w*5.+q*2.)),0.,1.));',
    ' vec2 nc=nl-vec2(.01,-.035);float rosto=exp(-dot(nc,nc)*8.);',
    ' float poeira=smoothstep(.58,.82,fbm(w*5.5-q2*1.4+tt*1.3))*(1.-rosto);',
    ' cl*=1.-poeira*.7*smoothstep(.15,.5,dens);',
    ' cl=mix(cl,k5,exp(-dot(nc,nc)*14.)*.6*corpo);',
    ' cl*=1.25;',
    ' float nucleo=exp(-dot(nc,nc)*140.)*smoothstep(.55,1.,nasc)*(.88+.12*sin(t*1.7));',
    ' float aura=exp(-dot(nc,nc)*10.)*.25*corpo;',
    ' cl=mix(cl,nuc,clamp(nucleo*.9+aura*.4,0.,1.));',
    ' float a=clamp(dens*1.35+nucleo,0.,1.);',
    // Estrelas ao fundo
    ' vec2 sg=uv*150.+cam*40.;vec2 id=floor(sg);vec2 fr=fract(sg)-.5;float hs=h(id);',
    ' float est=step(.986,hs)*smoothstep(.16,0.,length(fr-(vec2(h(id+3.1),h(id+7.7))-.5)*.5))*(.6+.4*sin(t*1.3+hs*60.));',
    ' vec3 bg=fundo+vec3(.85,.88,1.)*est*smoothstep(0.,.4,nasc);',
    ' gl_FragColor=vec4(mix(bg,cl,a),1.);',
    '}'
  ].join('\n');

  var gl = null, U = {};
  function iniciarGL() {
    try { gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    if (!gl) return false;
    function sh(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; }
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) { gl = null; return false; }
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['r', 'cn', 'm', 'cam', 't', 'nasc', 'W', 'mf', 'zoom', 'fundo', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'nuc'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.uniform3fv(U.fundo, rgb(COR.fundo)); gl.uniform3fv(U.nuc, rgb(COR.nuc));
    COR.k.forEach(function (c, i) { gl.uniform3fv(U['k' + i], rgb(c)); });
    cv.style.background = 'none';
    return true;
  }

  var esc = 1;
  function medir() {
    // O gás é macio: meia resolução basta e poupa a placa de vídeo
    esc = Math.min(window.devicePixelRatio || 1, 1.5) * 0.55;
    var w = Math.round(cv.clientWidth * esc), h = Math.round(cv.clientHeight * esc);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }

  function desenhar(seg) {
    if (!gl) return;
    medir();
    var H = cv.clientHeight, caixa = nebi.getBoundingClientRect();
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.r, cv.width, cv.height);
    gl.uniform2f(U.cn, (caixa.left + caixa.width / 2) * esc, (H - (caixa.top + caixa.height / 2)) * esc);
    gl.uniform1f(U.W, caixa.width * esc);
    gl.uniform2f(U.m, mouse.x * esc, (H - mouse.y) * esc);
    gl.uniform1f(U.mf, forca);
    gl.uniform2f(U.cam, rol * .22, -rol * .14);
    gl.uniform1f(U.zoom, 1 + rol * .35);
    gl.uniform1f(U.t, seg);
    gl.uniform1f(U.nasc, nasc);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- Rolagem, cursor e Nebi ----------
  function aoRolar() {
    rol = Math.min(scrollY / Math.max(innerHeight, 1), 3);
    veu.style.opacity = Math.min(Math.max((rol - .35) * .9, 0), .72).toFixed(3);
    if (reduzir) desenhar(12);
  }
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', function () { if (reduzir) desenhar(12); });

  function olharPara(x, y) {
    var c = nebi.getBoundingClientRect();
    var dx = x - (c.left + c.width / 2), dy = y - (c.top + c.height / 2), dist = Math.hypot(dx, dy) || 1;
    var k = Math.min(dist / 300, 1) * 1.6;
    nebi.style.setProperty('--ox', (dx / dist * k).toFixed(2));
    nebi.style.setProperty('--oy', (dy / dist * k).toFixed(2));
  }
  addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    forcaAlvo = Math.min(forcaAlvo + Math.hypot(e.movementX || 0, e.movementY || 0) / 160, 1.4);
    olharPara(e.clientX, e.clientY);
    if (reduzir) desenhar(12);
  }, { passive: true });

  var timerFeliz = 0;
  nebi.addEventListener('click', function () {
    var c = nebi.getBoundingClientRect();
    mouse.x = c.left + c.width / 2; mouse.y = c.top + c.height / 2;
    forcaAlvo = 2.2;
    nebi.classList.add('feliz');
    clearTimeout(timerFeliz);
    timerFeliz = setTimeout(function () { nebi.classList.remove('feliz'); }, 1400);
  });

  // ---------- Berçário ----------
  var frases = ['A protoestrela esquentou um pouco.', 'A Nebi gostou do sopro.', 'Ela ainda está se formando. Volte para ver ela acender.'];
  var nFrase = 0, astro = document.getElementById('alimentar'), sopro = document.getElementById('sopro');
  astro.addEventListener('click', function () {
    astro.classList.remove('soprou'); void astro.offsetWidth; astro.classList.add('soprou');
    sopro.textContent = frases[nFrase++ % frases.length];
  });

  // ---------- Abertura ----------
  function abrirTudo() {
    nasc = 1;
    nebi.classList.add('acordada');
    raiz.classList.add('aberta');
    raiz.classList.remove('com-abertura');
    simbolo.style.opacity = '';
    try { sessionStorage.setItem('nebulosa:abertura', '1'); } catch (e) {}
  }
  var simbolo = document.getElementById('simbolo');
  var temGL = iniciarGL();
  if (!comAbertura) {
    nebi.classList.add('acordada');
  } else {
    raiz.classList.add('abrindo');
    abertura();
  }

  // A estrela sai de trás da nuvem, brilha, e o clarão vira a nebulosa.
  // Depois o logo voa para o lugar dele no título.
  function abertura() {
    var ab = document.querySelector('.abertura'), logo = ab.querySelector('.ab-logo');
    var nuvem = ab.querySelector('.ab-nuvem'), estrela = ab.querySelector('.ab-estrela'), raios = ab.querySelector('.ab-raios');
    var clarao = ab.querySelector('.ab-clarao'), fundo = ab.querySelector('.ab-fundo');
    var anims = [], timers = [], acabou = false, ENT = 'cubic-bezier(0.22, 1, 0.36, 1)';
    var lado = logo.getBoundingClientRect().width;
    var x0 = (innerWidth - lado) / 2, y0 = (innerHeight - lado) / 2 - lado * .06;
    logo.style.left = x0 + 'px'; logo.style.top = y0 + 'px';
    clarao.style.left = (x0 + lado * .5) + 'px'; clarao.style.top = (y0 + lado * .31) + 'px';

    function anima(el, quadros, op) { op.fill = 'forwards'; var an = el.animate(quadros, op); anims.push(an); return an; }
    function depois(ms, fn) { timers.push(setTimeout(fn, ms)); }

    anima(nuvem, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 700, delay: 150, easing: ENT });
    anima(estrela, [{ opacity: 0, transform: 'translateY(32px) scale(.5)' }, { opacity: 1, transform: 'translateY(16px) scale(.7)', offset: .35 }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 1000, delay: 550, easing: ENT });
    anima(estrela, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)', offset: .3 }, { transform: 'scale(1)' }], { duration: 700, delay: 1550, easing: 'ease-out' });
    anima(raios, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.9)', offset: .25 }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 1000, delay: 1550, easing: 'ease-out' });
    anima(clarao, [{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 1, offset: .15 }, { transform: 'scale(42)', opacity: 0 }], { duration: 1700, delay: 1600, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
    anima(fundo, [{ opacity: 1 }, { opacity: 0 }], { duration: 1000, delay: 1700, easing: 'ease-in-out' });

    var nascendo = false, nascInicio = 0, DUR = 2200, olhosAbertos = false, textoAberto = false;
    depois(1650, function () { nascInicio = performance.now(); nascendo = true; });
    depois(2500, function voar() {
      var alvo = simbolo.getBoundingClientRect(), atual = logo.getBoundingClientRect();
      var s = alvo.width / atual.width;
      anima(logo, [{ transform: 'translate(0, 0) scale(1)' }, { transform: 'translate(' + (alvo.left - atual.left) + 'px, ' + (alvo.top - atual.top) + 'px) scale(' + s + ')' }], { duration: 900, easing: ENT })
        .onfinish = function () { simbolo.style.opacity = '1'; ab.style.display = 'none'; };
    });

    (function passo() {
      if (acabou) return;
      if (nascendo) {
        var p = Math.min((performance.now() - nascInicio) / DUR, 1);
        nasc = 1 - Math.pow(1 - p, 3);
        if (!textoAberto && p > .35) { textoAberto = true; raiz.classList.add('aberta'); }
        if (!olhosAbertos && p > .8) { olhosAbertos = true; nebi.classList.add('acordada'); }
        if (p >= 1) { acabou = true; abrirTudo(); return; }
      }
      requestAnimationFrame(passo);
    })();

    // Qualquer toque ou tecla pula a abertura
    function pular() {
      if (acabou) return;
      acabou = true;
      timers.forEach(clearTimeout);
      anims.forEach(function (an) { try { an.cancel(); } catch (e) {} });
      ab.style.display = 'none';
      abrirTudo();
    }
    addEventListener('keydown', pular, { once: true });
    addEventListener('pointerdown', pular, { once: true });
  }

  // ---------- Laço ----------
  aoRolar();
  if (reduzir || !temGL) { desenhar(12); return; }
  var visivel = true;
  document.addEventListener('visibilitychange', function () { visivel = !document.hidden; if (visivel) requestAnimationFrame(laco); });
  var ultimo = 0;
  function laco(agora) {
    if (!visivel) return;
    // Longe do topo, o céu fica atrás do véu: meio quadro basta
    var intervalo = rol > 1.4 ? 33 : 0;
    if (agora - ultimo >= intervalo) {
      forca += (forcaAlvo - forca) * .08;
      forcaAlvo *= .965;
      desenhar((agora - inicio) / 1000);
      ultimo = agora;
    }
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);
})();
