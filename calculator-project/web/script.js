/**
 * Casio fx-CG50 + fx-991EX style calculator
 * Working MENU / OPTN / SHIFT / ALPHA, proper roots, graphing, modes
 */
class Calc {
  constructor() {
    this.expr = '';
    this.res = '0';
    this.ans = 0;
    this.mem = 0;
    this.angle = 'D';          // D R G
    this.shift = false;
    this.alpha = false;
    this.just = false;
    this.mode = 'run';
    this.base = 10;
    this.y1 = 'sin(x)';
    this.win = {xMin:-6.3,xMax:6.3,yMin:-3.1,yMax:3.1};
    this.view = 'text';        // text | graph | menu | optn
    this.menuSel = 0;
    this.optnSel = 0;
    this.cursor = 0;           // for future multi-line editing

    this.$ = id => document.getElementById(id);
    this.exprEl = this.$('expr');
    this.resEl  = this.$('result');
    this.sMode  = this.$('s-mode');
    this.sAng   = this.$('s-angle');
    this.sSh    = this.$('s-shift');
    this.sAl    = this.$('s-alpha');
    this.sMem   = this.$('s-mem');
    this.sBase  = this.$('s-base');
    this.bSh    = this.$('b-shift');
    this.bAl    = this.$('b-alpha');
    this.can    = this.$('gcan');
    this.ctx    = this.can.getContext('2d');
    this.dispT  = this.$('disp-text');
    this.menuV  = this.$('menu-view');
    this.optnV  = this.$('optn-view');
    this.soft   = this.$('soft');

    this.modes = [
      {id:'run',    name:'1:Run-Matrix'},
      {id:'stat',   name:'2:Statistics'},
      {id:'dist',   name:'3:Distribution'},
      {id:'ssheet', name:'4:Spreadsheet'},
      {id:'graph',  name:'5:Graph'},
      {id:'table',  name:'6:Table'},
      {id:'equa',   name:'7:Equation'},
      {id:'ineq',   name:'8:Inequality'},
      {id:'matrix', name:'9:Matrix'},
      {id:'vector', name:'A:Vector'},
      {id:'complex',name:'B:Complex'},
      {id:'base',   name:'C:Base-N'},
      {id:'ratio',  name:'D:Ratio'},
      {id:'conv',   name:'E:Conversion'}
    ];

    this.optnItems = [
      {g:'Numeric', items:[
        {t:'Abs(', v:'Abs('}, {t:'Int(', v:'Int('}, {t:'Frac(', v:'Frac('},
        {t:'Rnd(', v:'Rnd('}, {t:'RndFix(', v:'RndFix('}
      ]},
      {g:'Angle', items:[
        {t:'Deg', v:'°'}, {t:'Rad', v:'ʳ'}, {t:'Gra', v:'ᵍ'},
        {t:'▶DMS', v:'▶DMS'}, {t:'▶DEG', v:'▶DEG'}
      ]},
      {g:'Hyperbolic', items:[
        {t:'sinh(', v:'sinh('}, {t:'cosh(', v:'cosh('}, {t:'tanh(', v:'tanh('},
        {t:'sinh⁻¹(', v:'asinh('}, {t:'cosh⁻¹(', v:'acosh('}, {t:'tanh⁻¹(', v:'atanh('}
      ]},
      {g:'Probability', items:[
        {t:'nCr(', v:'nCr('}, {t:'nPr(', v:'nPr('}, {t:'x!', v:'!'},
        {t:'Ran#', v:'Ran#'}, {t:'RanInt#(', v:'RanInt('}
      ]},
      {g:'Complex', items:[
        {t:'i', v:'i'}, {t:'Arg(', v:'Arg('}, {t:'Conjg(', v:'Conjg('},
        {t:'Re(', v:'ReP('}, {t:'Im(', v:'ImP('}
      ]},
      {g:'Calc', items:[
        {t:'∫(', v:'∫('}, {t:'d/dx(', v:'d/dx('}, {t:'Σ(', v:'Σ('},
        {t:'Solve(', v:'Solve('}, {t:'Pol(', v:'Pol('}, {t:'Rec(', v:'Rec('}
      ]},
      {g:'Engineering', items:[
        {t:'ENG→', v:'ENG'}, {t:'×10³', v:'e3'}, {t:'×10⁻³', v:'e-3'},
        {t:'k', v:'*1e3'}, {t:'M', v:'*1e6'}, {t:'m', v:'*1e-3'}, {t:'μ', v:'*1e-6'}, {t:'n', v:'*1e-9'}
      ]}
    ];

    this.bind();
    this.showText();
    this.upd();
  }

  bind() {
    document.querySelectorAll('.k, .fkeys button').forEach(b => {
      b.addEventListener('click', () => this.press(b));
    });
    document.addEventListener('keydown', e => this.key(e));
  }

  /* ---------- UI helpers ---------- */
  showText() {
    this.view = 'text';
    this.dispT.classList.remove('hidden');
    this.can.classList.add('hidden');
    this.menuV.classList.add('hidden');
    this.optnV.classList.add('hidden');
  }
  showGraph() {
    this.view = 'graph';
    this.dispT.classList.add('hidden');
    this.can.classList.remove('hidden');
    this.menuV.classList.add('hidden');
    this.optnV.classList.add('hidden');
  }
  showMenu() {
    this.view = 'menu';
    this.dispT.classList.add('hidden');
    this.can.classList.add('hidden');
    this.menuV.classList.remove('hidden');
    this.optnV.classList.add('hidden');
    this.renderMenu();
  }
  showOptn() {
    this.view = 'optn';
    this.dispT.classList.add('hidden');
    this.can.classList.add('hidden');
    this.menuV.classList.add('hidden');
    this.optnV.classList.remove('hidden');
    this.renderOptn();
  }

  renderMenu() {
    let h = '';
    this.modes.forEach((m,i) => {
      h += `<div class="${i===this.menuSel?'sel':''}" data-i="${i}">${m.name}</div>`;
    });
    this.menuV.innerHTML = h;
    this.menuV.querySelectorAll('div').forEach(d => {
      d.onclick = () => { this.menuSel = +d.dataset.i; this.enterMode(this.modes[this.menuSel].id); };
    });
    this.soft.innerHTML = '<span>Select</span><span></span><span></span><span></span><span></span><span>EXE</span>';
  }
  renderOptn() {
    let h = '';
    this.optnItems.forEach(g => {
      h += `<div style="color:#6a8aaa;margin-top:4px">${g.g}</div>`;
      g.items.forEach(it => {
        h += `<div data-v="${it.v}">${it.t}</div>`;
      });
    });
    this.optnV.innerHTML = h;
    this.optnV.querySelectorAll('div[data-v]').forEach(d => {
      d.onclick = () => { this.ins(d.dataset.v); this.showText(); this.clearMod(); };
    });
    this.soft.innerHTML = '<span></span><span></span><span></span><span></span><span></span><span>EXIT</span>';
  }

  enterMode(id) {
    this.mode = id;
    const m = this.modes.find(x => x.id===id);
    this.sMode.textContent = m ? m.name : id;
    this.showText();
    this.clearMod();
    if (id === 'graph') { this.y1 = this.expr || 'sin(x)'; this.drawGraph(); }
    if (id === 'table') this.doTable();
    if (id === 'equa') { this.expr=''; this.res='aX²+bX+c=0'; this.just=true; }
    if (id === 'matrix') { this.expr=''; this.res='Mat A  (use OPTN)'; this.just=true; }
    if (id === 'vector') { this.expr=''; this.res='Vct A  (use OPTN)'; this.just=true; }
    if (id === 'complex') { this.expr=''; this.res='a+bi form'; this.just=true; }
    if (id === 'base') { this.base=10; this.sBase.textContent='Dec'; this.res='Base-N mode'; this.just=true; }
    if (id === 'stat' || id === 'dist' || id === 'ssheet') {
      this.res = id.toUpperCase() + ' – enter data / use OPTN';
      this.just = true;
    }
    this.upd();
  }

  /* ---------- Key handling ---------- */
  press(btn) {
    const a = btn.dataset.a, n = btn.dataset.n, o = btn.dataset.o;
    const m = btn.dataset.m, s = btn.dataset.s, al = btn.dataset.a2 || btn.dataset.alpha;
    const f = btn.dataset.f;

    if (a === 'shift') { this.toggleShift(); return; }
    if (a === 'alpha') { this.toggleAlpha(); return; }
    if (a === 'ac')    { this.ac(); return; }
    if (a === 'del')   { this.del(); return; }
    if (a === 'exe')   { this.exe(); return; }
    if (a === 'menu')  { this.showMenu(); return; }
    if (a === 'optn')  { this.showOptn(); return; }
    if (a === 'exit')  { this.showText(); this.clearMod(); return; }
    if (a === 'vars')  { this.ins('Ans'); this.clearMod(); return; }
    if (a === 'up' || a === 'down' || a === 'left' || a === 'right') {
      if (this.view==='menu') {
        if (a==='down') this.menuSel = Math.min(this.modes.length-1, this.menuSel+1);
        if (a==='up')   this.menuSel = Math.max(0, this.menuSel-1);
        this.renderMenu();
      }
      return;
    }
    if (a === 'neg') { this.neg(); return; }
    if (a === 'exp') { this.ins('×10^('); this.clearMod(); return; }
    if (a === 'ans') { this.ins('Ans'); this.clearMod(); return; }
    if (a === 'eng') { this.eng(); return; }
    if (a === 'x2')  { this.ins('²'); this.clearMod(); return; }
    if (a === 'pow') { this.ins('^('); this.clearMod(); return; }
    if (a === 'log') { this.ins('log('); this.clearMod(); return; }
    if (a === '(' || a === ')' || a === ',') { this.ins(a); this.clearMod(); return; }

    if (f) { this.fKey(+f); return; }

    if (n !== undefined) { this.insNum(n); this.clearMod(); return; }
    if (o !== undefined) { this.insOp(o); this.clearMod(); return; }

    if (m) {
      let fn = m;
      if (this.shift && s) fn = s;
      else if (this.alpha && al) fn = al;
      this.insFn(fn);
      this.clearMod();
    }
  }

  key(e) {
    const k = e.key;
    if (k>='0'&&k<='9'||k==='.') { this.insNum(k); e.preventDefault(); }
    else if ('+-*/%^,'.includes(k)) {
      const map={'*':'×','/':'÷','-':'−'};
      this.insOp(map[k]||k); e.preventDefault();
    }
    else if (k==='Enter'||k==='=') { this.exe(); e.preventDefault(); }
    else if (k==='Backspace') { this.del(); e.preventDefault(); }
    else if (k==='Escape') { this.ac(); e.preventDefault(); }
    else if (k==='('||k===')') { this.ins(k); e.preventDefault(); }
  }

  toggleShift() {
    this.shift = !this.shift; this.alpha = false;
    this.bSh.classList.toggle('on', this.shift);
    this.bAl.classList.remove('on');
    this.sSh.classList.toggle('off', !this.shift); this.sSh.classList.toggle('on', this.shift);
    this.sAl.classList.add('off'); this.sAl.classList.remove('on');
  }
  toggleAlpha() {
    this.alpha = !this.alpha; this.shift = false;
    this.bAl.classList.toggle('on', this.alpha);
    this.bSh.classList.remove('on');
    this.sAl.classList.toggle('off', !this.alpha); this.sAl.classList.toggle('on', this.alpha);
    this.sSh.classList.add('off'); this.sSh.classList.remove('on');
  }
  clearMod() {
    this.shift=false; this.alpha=false;
    this.bSh.classList.remove('on'); this.bAl.classList.remove('on');
    this.sSh.classList.add('off'); this.sSh.classList.remove('on');
    this.sAl.classList.add('off'); this.sAl.classList.remove('on');
  }

  /* ---------- Input ---------- */
  insNum(n) {
    if (this.just) { this.expr=''; this.just=false; }
    if (n==='.') {
      const parts=this.expr.split(/[+\-×÷^(),]/);
      if ((parts.at(-1)||'').includes('.')) return;
      if (!this.expr || /[+\-×÷^(,]$/.test(this.expr)) this.expr+='0';
    }
    if (this.expr==='0' && n!=='.') this.expr=n;
    else this.expr+=n;
    this.upd();
  }
  insOp(op) {
    if (this.just) { this.expr=this.fmt(this.ans); this.just=false; }
    const d = ({'*':'×','/':'÷','-':'−'})[op] || op;
    if (this.expr==='' && (op==='-'||op==='−')) this.expr='−';
    else if (/[+\-×÷^]$/.test(this.expr.replace(/−/g,'-'))) this.expr=this.expr.slice(0,-1)+d;
    else this.expr+=d;
    this.upd();
  }
  ins(t) {
    if (this.just) { this.expr=''; this.just=false; }
    this.expr += t; this.upd();
  }
  insFn(fn) {
    if (this.just) { this.expr=''; this.just=false; }
    const map = {
      sin:'sin(', cos:'cos(', tan:'tan(',
      asin:'sin⁻¹(', acos:'cos⁻¹(', atan:'tan⁻¹(',
      sinh:'sinh(', cosh:'cosh(', tanh:'tanh(',
      log:'log(', ln:'ln(', '10x':'10^(', ex:'e^(',
      sqrt:'√(', cbrt:'∛(', sqr:'²', cube:'³',
      pow:'^(', nroot:'ˣ√(',   // n-th root: type index then ˣ√ then radicand  e.g. 3ˣ√8
      inv:'⁻¹', abs:'Abs(', fact:'!', nCr:'nCr(', nPr:'nPr(',
      pi:'π', e:'e', frac:'/', mix:' '
    };
    const t = map[fn] || (fn+'(');
    if (['sqr','cube','inv'].includes(fn)) {
      if (!this.expr || /[+\-×÷^(,]$/.test(this.expr)) this.expr += 'Ans';
      this.expr += t;
    } else if (fn==='fact') this.expr += '!';
    else if (['pi','e'].includes(fn)) this.expr += t;
    else if (fn==='nroot') {
      // user types index first, then presses n√, then radicand
      this.expr += 'ˣ√';
    } else this.expr += t;
    this.upd();
  }
  neg() {
    if (this.just) { this.expr='−'+this.fmt(this.ans); this.just=false; }
    else if (this.expr.startsWith('−')) this.expr=this.expr.slice(1);
    else this.expr='−'+this.expr;
    this.upd();
  }
  del() {
    if (this.just) { this.ac(); return; }
    this.expr = this.expr.length<=1 ? '' : this.expr.slice(0,-1);
    this.upd();
  }
  ac() {
    this.expr=''; this.res='0'; this.just=false; this.clearMod();
    this.showText(); this.upd();
  }
  eng() {
    // simple engineering notation toggle on last result
    if (typeof this.ans === 'number') {
      const exp = Math.floor(Math.log10(Math.abs(this.ans||1))/3)*3;
      const m = this.ans / Math.pow(10,exp);
      this.res = this.fmt(m) + '×10^' + exp;
      this.just = true; this.upd();
    }
  }

  /* ---------- EXE ---------- */
  exe() {
    if (this.view === 'menu') {
      this.enterMode(this.modes[this.menuSel].id);
      return;
    }
    if (this.mode === 'graph') { this.drawGraph(); return; }
    if (!this.expr) return;
    const v = this.eval(this.expr);
    if (v === null || (typeof v==='number' && !isFinite(v))) {
      this.res = 'Math ERROR'; this.just=true; this.upd(); return;
    }
    this.ans = v;
    this.res = this.fmt(v);
    this.just = true;
    this.upd();
  }

  /* ---------- Evaluator ---------- */
  eval(raw) {
    try {
      let s = raw
        .replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')
        .replace(/π/g,'Math.PI').replace(/\be\b/g,'Math.E')
        .replace(/Ans/g, String(this.ans))
        .replace(/Ran#/g,'Math.random()')
        .replace(/√\(/g,'Math.sqrt(')
        .replace(/∛\(/g,'Math.cbrt(')
        // n-th root:  aˣ√b  →  Math.pow(b,1/a)
        .replace(/(\d+(?:\.\d+)?)ˣ√(\d+(?:\.\d+)?)/g, (_,a,b)=>`Math.pow(${b},1/${a})`)
        .replace(/(\d+(?:\.\d+)?)ˣ√\(/g, (_,a)=>`Math.pow((1/${a})*(`)  // incomplete open
        .replace(/sin⁻¹\(/g,'_asin(').replace(/cos⁻¹\(/g,'_acos(').replace(/tan⁻¹\(/g,'_atan(')
        .replace(/sinh\(/g,'Math.sinh(').replace(/cosh\(/g,'Math.cosh(').replace(/tanh\(/g,'Math.tanh(')
        .replace(/asinh\(/g,'Math.asinh(').replace(/acosh\(/g,'Math.acosh(').replace(/atanh\(/g,'Math.atanh(')
        .replace(/sin\(/g,'_sin(').replace(/cos\(/g,'_cos(').replace(/tan\(/g,'_tan(')
        .replace(/log\(/g,'Math.log10(').replace(/ln\(/g,'Math.log(')
        .replace(/10\^\(/g,'(10**(').replace(/e\^\(/g,'(Math.E**(')
        .replace(/Abs\(/g,'Math.abs(').replace(/Int\(/g,'Math.trunc(')
        .replace(/nCr\(/g,'_nCr(').replace(/nPr\(/g,'_nPr(')
        .replace(/²/g,'**2').replace(/³/g,'**3').replace(/⁻¹/g,'**(-1)')
        .replace(/\^/g,'**')
        .replace(/(\d+(?:\.\d+)?)!/g,(_,n)=>`_fact(${n})`)
        .replace(/×10\^\(/g,'*Math.pow(10,');

      const open=(s.match(/\(/g)||[]).length, close=(s.match(/\)/g)||[]).length;
      if (open>close) s += ')'.repeat(open-close);

      const toR = x => this.angle==='D' ? x*Math.PI/180 : this.angle==='G' ? x*Math.PI/200 : x;
      const frR = x => this.angle==='D' ? x*180/Math.PI : this.angle==='G' ? x*200/Math.PI : x;
      const _sin=x=>Math.sin(toR(x)), _cos=x=>Math.cos(toR(x)), _tan=x=>Math.tan(toR(x));
      const _asin=x=>frR(Math.asin(x)), _acos=x=>frR(Math.acos(x)), _atan=x=>frR(Math.atan(x));
      const _fact=n=>{n=Math.floor(+n);if(n<0||n>170)throw 0;let r=1;for(let i=2;i<=n;i++)r*=i;return r;};
      const _nCr=(n,r)=>{n=Math.floor(n);r=Math.floor(r);if(r<0||r>n)return 0;return _fact(n)/(_fact(r)*_fact(n-r));};
      const _nPr=(n,r)=>{n=Math.floor(n);r=Math.floor(r);if(r<0||r>n)return 0;return _fact(n)/_fact(n-r);};

      const fn = new Function('_sin','_cos','_tan','_asin','_acos','_atan','_fact','_nCr','_nPr',
        `"use strict";return(${s});`);
      return fn(_sin,_cos,_tan,_asin,_acos,_atan,_fact,_nCr,_nPr);
    } catch(e) { console.warn(e); return null; }
  }

  fmt(n) {
    if (typeof n!=='number'||!isFinite(n)) return 'Math ERROR';
    if (Number.isInteger(n)&&Math.abs(n)<1e12) return String(n);
    if (Math.abs(n)>=1e10||(Math.abs(n)<1e-6&&n!==0)) return n.toExponential(8).replace(/\.?0+e/,'e');
    let s=n.toPrecision(12); if(s.includes('.')) s=s.replace(/\.?0+$/,''); return s;
  }

  upd() {
    this.exprEl.textContent = this.expr;
    if (this.just) {
      this.resEl.textContent = this.res; this.resEl.style.opacity='1';
    } else if (this.expr && /[0-9πeAns)i²³]$/.test(this.expr)) {
      const p=this.eval(this.expr);
      if (p!==null && typeof p==='number' && isFinite(p)) {
        this.resEl.textContent=this.fmt(p); this.resEl.style.opacity='0.45';
      } else this.resEl.textContent='';
    } else {
      this.resEl.textContent = this.expr?'':'0'; this.resEl.style.opacity='1';
    }
    this.sAng.textContent = this.angle;
    this.sMem.classList.toggle('off', this.mem===0);
    this.sMem.classList.toggle('on', this.mem!==0);
  }

  /* ---------- Graph ---------- */
  drawGraph() {
    this.showGraph();
    const c=this.ctx, W=this.can.width, H=this.can.height;
    const {xMin,xMax,yMin,yMax}=this.win;
    c.fillStyle='#08080c'; c.fillRect(0,0,W,H);
    // axes
    const x0=(0-xMin)/(xMax-xMin)*W, y0=(yMax-0)/(yMax-yMin)*H;
    c.strokeStyle='#2a2a38'; c.lineWidth=1;
    c.beginPath(); c.moveTo(0,y0); c.lineTo(W,y0); c.moveTo(x0,0); c.lineTo(x0,H); c.stroke();
    // grid
    c.strokeStyle='#14141c'; c.lineWidth=.5;
    for(let x=Math.ceil(xMin);x<=xMax;x++){const p=(x-xMin)/(xMax-xMin)*W;c.beginPath();c.moveTo(p,0);c.lineTo(p,H);c.stroke();}
    for(let y=Math.ceil(yMin);y<=yMax;y++){const p=(yMax-y)/(yMax-yMin)*H;c.beginPath();c.moveTo(0,p);c.lineTo(W,p);c.stroke();}
    // curve
    c.strokeStyle='#00e8c0'; c.lineWidth=1.5; c.beginPath();
    let first=true;
    for(let px=0;px<=W;px++){
      const x=xMin+(px/W)*(xMax-xMin);
      let y; try{ y=this.eval(this.y1.replace(/\bx\b/gi,`(${x})`)); }catch{first=true;continue;}
      if(typeof y!=='number'||!isFinite(y)){first=true;continue;}
      const py=(yMax-y)/(yMax-yMin)*H;
      if(py<-40||py>H+40){first=true;continue;}
      if(first){c.moveTo(px,py);first=false;} else c.lineTo(px,py);
    }
    c.stroke();
    c.fillStyle='#5a5a6a'; c.font='10px JetBrains Mono';
    c.fillText('Y1='+this.y1,4,12);
    this.soft.innerHTML='<span>Y=</span><span>Window</span><span>Gph</span><span>Trace</span><span>Zoom</span><span>Root</span>';
  }

  fKey(n) {
    if (this.mode!=='graph' && this.view!=='graph') return;
    if (n===1) {
      const f=prompt('Y1=',this.y1); if(f!==null){this.y1=f;this.drawGraph();}
    }
    if (n===2) {
      const w=prompt('xMin,xMax,yMin,yMax',`${this.win.xMin},${this.win.xMax},${this.win.yMin},${this.win.yMax}`);
      if(w){const p=w.split(',').map(Number);if(p.length===4&&p.every(isFinite))this.win={xMin:p[0],xMax:p[1],yMin:p[2],yMax:p[3]};this.drawGraph();}
    }
    if (n===3) this.drawGraph();
    if (n===4) {
      const x=(this.win.xMin+this.win.xMax)/2;
      const y=this.eval(this.y1.replace(/\bx\b/gi,`(${x})`));
      alert(`Trace  X=${this.fmt(x)}  Y=${y!=null?this.fmt(y):'—'}`);
    }
    if (n===5) {
      const cx=(this.win.xMin+this.win.xMax)/2,cy=(this.win.yMin+this.win.yMax)/2;
      const dx=(this.win.xMax-this.win.xMin)/4,dy=(this.win.yMax-this.win.yMin)/4;
      this.win={xMin:cx-dx,xMax:cx+dx,yMin:cy-dy,yMax:cy+dy}; this.drawGraph();
    }
    if (n===6) this.findRoot();
  }

  findRoot() {
    const f=x=>this.eval(this.y1.replace(/\bx\b/gi,`(${x})`));
    let a=this.win.xMin,b=this.win.xMax,fa=f(a),fb=f(b);
    if(fa==null||fb==null||fa*fb>0){alert('No sign change in window');return;}
    for(let i=0;i<50;i++){const m=(a+b)/2,fm=f(m);if(Math.abs(fm)<1e-10){alert('Root ≈ '+this.fmt(m));return;}if(fa*fm<0){b=m;fb=fm;}else{a=m;fa=fm;}}
    alert('Root ≈ '+this.fmt((a+b)/2));
  }

  doTable() {
    this.showText();
    let h='X\tY1\n';
    for(let x=-5;x<=5;x++){
      const y=this.eval((this.y1||'x').replace(/\bx\b/gi,`(${x})`));
      h+=`${x}\t${y!=null&&isFinite(y)?this.fmt(y):'—'}\n`;
    }
    this.expr=h; this.res=''; this.just=false; this.upd();
  }
}

document.addEventListener('DOMContentLoaded',()=>{ window.calc=new Calc(); });
