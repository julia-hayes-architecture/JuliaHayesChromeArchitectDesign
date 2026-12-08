
(() => {
const FP = window.FP;

if (!FP) {
  console.error('furniture.js: add the FP line to floorplan.html first');
  return;
}

// ---------- FURNITURE CATALOG ----------

// [id, name, width ft, depth ft, default color]

const CAT = {
  Living: [
    ['sofa','Sofa',7,3,'#6b7f94'],
    ['loveseat','Loveseat',5,3,'#8a7f9e'],
    ['armchair','Armchair',3,3,'#a1887f'],
    ['coffee','Coffee table',4,2,'#b08968'],
    ['tv','TV stand',5,1.5,'#4a4a4a'],
    ['shelf','Bookshelf',3,1,'#8d6e63'],
    ['rug','Rug',8,5,'#c9b8a3'],
    ['rugr','Round rug',6,6,'#b7c4b1'],
    ['plant','Plant',1.5,1.5,'#4f8a4b'],
    ['lamp','Lamp',1,1,'#e0b84c']
  ],

  Bedroom: [
    ['bedq','Queen bed',5,6.7,'#7a8ea3'],
    ['bedk','King bed',6.3,6.7,'#7a8ea3'],
    ['bedt','Twin bed',3.2,6.3,'#7a8ea3'],
    ['night','Nightstand',1.5,1.5,'#8d6e63'],
    ['dresser','Dresser',5,1.7,'#8d6e63'],
    ['wardrobe','Wardrobe',4,2,'#8d6e63'],
    ['desk','Desk',5,2.5,'#b08968']
  ],

  Kitchen: [
    ['fridge','Refrigerator',3,2.5,'#cfd8dc'],
    ['stove','Stove',2.5,2.5,'#9e9e9e'],
    ['sink','Kitchen sink',3,2,'#b0bec5'],
    ['dish','Dishwasher',2,2,'#bdbdbd'],
    ['micro','Microwave',1.7,1.3,'#9e9e9e'],
    ['table','Dining table',6,3,'#b08968'],
    ['tabler','Round table',4,4,'#b08968'],
    ['chair','Chair',1.5,1.5,'#8d6e63'],
    ['island','Island',6,3,'#a1887f']
  ],

  Bath: [
    ['toilet','Toilet',1.5,2.3,'#eceff1'],
    ['tub','Bathtub',5,2.5,'#eceff1'],
    ['shower','Shower',3,3,'#b3d4e0'],
    ['vanity','Vanity',3,1.8,'#cfd8dc'],
    ['washer','Washer',2.3,2.3,'#e0e0e0'],
    ['dryer','Dryer',2.3,2.3,'#e0e0e0']
  ]
};

const ROUND = new Set(['rugr','tabler','plant','lamp']);
const RUG = new Set(['rug','rugr']);

const COLORS = [
  '#c0392b','#e67e22','#f1c40f','#27ae60',
  '#16a085','#2980b9','#8e44ad','#ecf0f1',
  '#95a5a6','#6b7f94','#b08968','#5d4037',
  '#2c3e50','#e8b4b8'
];

let on = false;
let curId = null;
let cat = 'Living';
let drag = null;

const items = () =>
  FP.plan.items || (FP.plan.items = []);

const cur = () =>
  items().find(i => i.id === curId) || null;

const uid = () =>
  Date.now().toString(36) +
  Math.random().toString(36).slice(2,5);

const q4 = v => Math.round(v * 4) / 4;

const $ = s => panel.querySelector(s);


// ---------- USER INTERFACE ----------

const st = document.createElement('style');

st.textContent = `
#furn {
  position:absolute;
  top:10px;
  right:10px;
  width:250px;
  max-height:calc(100% - 20px);
  overflow:auto;
  background:var(--panel);
  border:1px solid var(--major);
  border-radius:8px;
  padding:8px;
  font-size:13px;
}

#furn[hidden] {
  display:none;
}

#furn .tabs,
#furn .row,
#furn .sw {
  display:flex;
  flex-wrap:wrap;
  gap:4px;
}

#furn .grid {
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:4px;
  margin:8px 0;
}

#furn .grid button {
  display:flex;
  gap:6px;
  align-items:center;
  text-align:left;
  padding:5px 7px;
  font-size:12px;
}

#furn .dot {
  width:12px;
  height:12px;
  border-radius:3px;
  border:1px solid #0004;
  flex:none;
}

#furn .sel {
  border-top:1px solid var(--line);
  padding-top:8px;
}

#furn .chip {
  width:24px;
  height:24px;
  padding:0;
  border-radius:4px;
}

#furn label {
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin:6px 0;
}

#furn input[type=number] {
  width:70px;
  padding:4px;
}

#furn .row button {
  padding:5px 8px;
  font-size:12px;
}

@media(max-width:700px) {
  #furn {
    left:0;
    right:0;
    bottom:0;
    top:auto;
    width:auto;
    max-height:45%;
    border-radius:8px 8px 0 0;
  }
}
`;

document.head.appendChild(st);

const tools = document.getElementById('tools');
const status = document.getElementById('status');

const btn = document.createElement('button');

btn.textContent = 'Furniture';
btn.title = 'Furniture, appliances and decor';

tools.appendChild(btn);

const panel = document.createElement('aside');

panel.id = 'furn';
panel.hidden = true;

panel.innerHTML = `
<div class="tabs"></div>
<div class="grid"></div>

<div class="sel" hidden>
  <strong class="nm"></strong>

  <div class="sw">
    ${COLORS.map(c => `
      <button
        class="chip"
        data-c="${c}"
        style="background:${c}"
        aria-label="Color ${c}">
      </button>
    `).join('')}
  </div>

  <label>
    Custom color
    <input type="color" class="cc">
  </label>

  <label>
    Width (ft)
    <input type="number" class="iw" min="0.5" step="0.25">
  </label>

  <label>
    Depth (ft)
    <input type="number" class="ih" min="0.5" step="0.25">
  </label>

  <div class="row">
    <button data-a="rl">Rotate -15°</button>
    <button data-a="rr">Rotate +15°</button>
    <button data-a="r9">Rotate 90°</button>
    <button data-a="dup">Duplicate</button>
    <button data-a="del">Delete</button>
  </div>
</div>
`;

document.querySelector('main').appendChild(panel);


// ---------- CATALOG DISPLAY ----------

function renderCat() {
  $('.tabs').innerHTML =
    Object.keys(CAT).map(c => `
      <button data-cat="${c}"
        aria-pressed="${c === cat}">
        ${c}
      </button>
    `).join('');

  $('.grid').innerHTML =
    CAT[cat].map(([k,n,, ,c]) => `
      <button data-k="${k}">
        <span class="dot" style="background:${c}"></span>
        ${n}
      </button>
    `).join('');
}

renderCat();


// ---------- SELECTED ITEM ----------

function sync() {
  const it = cur();

  $('.sel').hidden = !it;

  if (!it) return;

  $('.nm').textContent = it.name;

  [
    ['.cc',it.c],
    ['.iw',it.w],
    ['.ih',it.h]
  ].forEach(([s,v]) => {
    const el = $(s);

    if (document.activeElement !== el) {
      el.value = v;
    }
  });
}

function edit(fn) {
  const it = cur();

  if (!it) return;

  fn(it);

  FP.commit();
  FP.draw();
}


// ---------- ADD FURNITURE ----------

function add(k) {
  const [kind,name,w,h,c] =
    Object.values(CAT).flat().find(r => r[0] === k);

  const p = FP.toW(
    FP.cv.clientWidth / 2,
    FP.cv.clientHeight / 2
  );

  const it = {
    id:uid(),
    kind,
    name,
    x:q4(p.x),
    y:q4(p.y),
    w,
    h,
    a:0,
    c
  };

  items().push(it);

  curId = it.id;

  FP.commit();
  FP.draw();
}


// ---------- ITEM ACTIONS ----------

function act(a) {
  const it = cur();

  if (!it) return;

  if (a === 'del') {
    items().splice(items().indexOf(it),1);

    curId = null;

    FP.commit();
    FP.draw();

  } else if (a === 'dup') {

    const d = {
      ...it,
      id:uid(),
      x:it.x+1,
      y:it.y+1
    };

    items().push(d);

    curId = d.id;

    FP.commit();
    FP.draw();

  } else {
    edit(i => {
      i.a += {
        rl:-Math.PI/12,
        rr:Math.PI/12,
        r9:Math.PI/2
      }[a];
    });
  }
}


// ---------- PANEL BUTTON EVENTS ----------

panel.addEventListener('click',e => {
  const t = e.target.closest('button');

  if (!t) return;

  if (t.dataset.cat) {
    cat = t.dataset.cat;
    renderCat();

  } else if (t.dataset.k) {
    add(t.dataset.k);

  } else if (t.dataset.c) {
    edit(i => {
      i.c = t.dataset.c;
    });

  } else if (t.dataset.a) {
    act(t.dataset.a);
  }
});

$('.cc').addEventListener('input',e => {
  const it = cur();

  if (it) {
    it.c = e.target.value;
    FP.draw();
  }
});

$('.cc').addEventListener('change',() => FP.commit());

$('.iw').addEventListener('change',e => {
  edit(i => {
    i.w = Math.max(0.5,+e.target.value || i.w);
  });
});

$('.ih').addEventListener('change',e => {
  edit(i => {
    i.h = Math.max(0.5,+e.target.value || i.h);
  });
});


// ---------- FURNITURE MODE ----------

function setOn(v) {
  on = v;

  panel.hidden = !v;

  if (v) {
    FP.setTool('select');

    tools.querySelector('[data-t=select]')
      .setAttribute('aria-pressed','false');

    btn.setAttribute('aria-pressed','true');

    status.textContent =
      'Furniture: choose an item, then drag it into place. Q and E rotate.';

  } else {
    curId = null;
    drag = null;
  }

  FP.draw();
}

btn.onclick = () =>
  on ? FP.setTool('select') : setOn(true);

new MutationObserver(() => {
  if (on && btn.getAttribute('aria-pressed') === 'false') {
    setOn(false);
  }
}).observe(btn,{
  attributes:true,
  attributeFilter:['aria-pressed']
});


// ---------- MOUSE AND KEYBOARD ----------

const pos = e => {
  const r = FP.cv.getBoundingClientRect();

  return FP.toW(
    e.clientX-r.left,
    e.clientY-r.top
  );
};

function hit(p) {
  const list = items();

  for (const pass of [false,true]) {
    for (let i=list.length-1;i>=0;i--) {
      const it = list[i];

      if (RUG.has(it.kind)!==pass) continue;

      const dx=p.x-it.x;
      const dy=p.y-it.y;

      const c=Math.cos(-it.a);
      const s=Math.sin(-it.a);

      if (
        Math.abs(dx*c-dy*s)<=it.w/2 &&
        Math.abs(dx*s+dy*c)<=it.h/2
      ) {
        return it;
      }
    }
  }

  return null;
}

FP.cv.addEventListener('pointerdown',e => {
  if (!on || e.button===1) return;

  e.stopImmediatePropagation();

  FP.cv.setPointerCapture(e.pointerId);

  const p=pos(e);
  const it=hit(p);

  curId=it?it.id:null;

  drag=it ? {
    from:p,
    ox:it.x,
    oy:it.y,
    moved:false
  } : null;

  FP.draw();

},true);

FP.cv.addEventListener('pointermove',e => {
  if (!on || !drag) return;

  e.stopImmediatePropagation();

  const p=pos(e);
  const it=cur();

  if (!it) return;

  const x=q4(drag.ox+p.x-drag.from.x);
  const y=q4(drag.oy+p.y-drag.from.y);

  if (x!==it.x || y!==it.y) {
    it.x=x;
    it.y=y;
    drag.moved=true;
  }

  FP.draw();

},true);

FP.cv.addEventListener('pointerup',e => {
  if (!on || !drag) return;

  e.stopImmediatePropagation();

  if (drag.moved) FP.commit();

  drag=null;

  FP.draw();

},true);

addEventListener('keydown',e => {
  if (!on || e.target.tagName==='INPUT') return;

  const k=e.key.toLowerCase();
  const it=cur();

  if (it && (k==='delete'||k==='backspace')) {
    e.stopImmediatePropagation();
    act('del');

  } else if (it && (k==='q'||k==='e')) {
    act(k==='q'?'rl':'rr');
  }

},true);


// ---------- DRAWING FUNCTIONS ----------

const hexTo=(h,f) => {
  const n=parseInt(h.slice(1),16);
  const m=f<0?0:255;
  const t=Math.abs(f);

  const ch=v=>Math.round(v+(m-v)*t);

  return `rgb(
    ${ch(n>>16)},
    ${ch((n>>8)&255)},
    ${ch(n&255)}
  )`;
};

const rr=(c,x,y,w,h,r) => {
  c.beginPath();

  if (c.roundRect) {
    c.roundRect(x,y,w,h,r);
  } else {
    c.rect(x,y,w,h);
  }
};

function drawItem(c,it,s,selected) {
  const p=FP.sp(it.x,it.y);

  const w=it.w*s;
  const h=it.h*s;
  const m=Math.min(w,h);

  const dark=hexTo(it.c,-0.4);
  const light=hexTo(it.c,0.4);
  const k=it.kind;

  c.save();

  c.translate(p.x,p.y);
  c.rotate(it.a);

  c.fillStyle=it.c;
  c.strokeStyle=dark;
  c.lineWidth=1.5;

  if (ROUND.has(k)) {
    c.beginPath();
    c.ellipse(0,0,w/2,h/2,0,0,7);
  } else {
    rr(c,-w/2,-h/2,w,h,m*0.08);
  }

  c.fill();
  c.stroke();

  c.fillStyle=light;
  c.strokeStyle=dark;

  const L=(a,b,d,e) => {
    c.beginPath();
    c.moveTo(a,b);
    c.lineTo(d,e);
    c.stroke();
  };

  const R=(x,y,a,b) => {
    rr(c,x,y,a,b,Math.min(a,b)*0.2);
    c.fill();
    c.stroke();
  };

  const C=(x,y,r) => {
    c.beginPath();
    c.arc(x,y,Math.max(1,r),0,7);
    c.fill();
    c.stroke();
  };


  // BED SYMBOLS
  if (k.startsWith('bed')) {
    const n=k==='bedt'?1:2;
    const pw=w/(n+0.4);
    const g=(w-n*pw)/(n+1);

    for(let i=0;i<n;i++) {
      R(
        -w/2+g+i*(pw+g),
        -h/2+h*0.04,
        pw,
        h*0.17
      );
    }

    L(
      -w/2,
      -h/2+h*0.32,
      w/2,
      -h/2+h*0.32
    );

  // SOFAS AND CHAIRS
  } else if (
    k==='sofa' ||
    k==='loveseat' ||
    k==='armchair'
  ) {
    R(
      -w/2+m*0.05,
      -h/2+m*0.05,
      w-m*0.1,
      h*0.28
    );

    R(
      -w/2+m*0.03,
      -h/2+h*0.2,
      w*0.1,
      h*0.77
    );

    R(
      w/2-w*0.13,
      -h/2+h*0.2,
      w*0.1,
      h*0.77
    );

  // REFRIGERATOR
  } else if (k==='fridge') {
    L(-w/2,-h*0.1,w/2,-h*0.1);
    R(w*0.3,-h*0.4,w*0.08,h*0.2);
    R(w*0.3,-h*0.02,w*0.08,h*0.2);

  // STOVE
  } else if (k==='stove') {
    [-1,1].forEach(a => {
      [-1,1].forEach(b => {
        C(a*w*0.22,b*h*0.22,m*0.13);
      });
    });

  // SINK AND VANITY
  } else if (k==='sink'||k==='vanity') {
    R(-w*0.38,-h*0.3,w*0.76,h*0.6);
    C(0,-h*0.4,m*0.06);

  // DISHWASHER
  } else if (k==='dish') {
    L(-w/2,-h*0.3,w/2,-h*0.3);
    C(0,-h*0.4,m*0.05);

  // MICROWAVE
  } else if (k==='micro') {
    R(-w*0.4,-h*0.3,w*0.55,h*0.6);
    C(w*0.3,0,m*0.1);

  // TOILET
  } else if (k==='toilet') {
    R(-w*0.4,-h/2+h*0.05,w*0.8,h*0.28);

    c.beginPath();
    c.ellipse(0,h*0.15,w*0.38,h*0.33,0,0,7);
    c.fill();
    c.stroke();

  // BATHTUB
  } else if (k==='tub') {
    R(-w*0.45,-h*0.38,w*0.9,h*0.76);
    C(w*0.32,0,m*0.06);

  // SHOWER
  } else if (k==='shower') {
    L(-w/2,-h/2,w/2,h/2);
    L(-w/2,h/2,w/2,-h/2);
    C(0,0,m*0.07);

  // WASHER AND DRYER
  } else if (k==='washer'||k==='dryer') {
    C(0,h*0.08,m*0.33);
    L(-w/2,-h*0.3,w/2,-h*0.3);

  // CHAIR
  } else if (k==='chair') {
    R(-w*0.4,-h/2+h*0.05,w*0.8,h*0.22);

  // PLANT
  } else if (k==='plant') {
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;

      L(
        0,
        0,
        Math.cos(a)*w*0.45,
        Math.sin(a)*h*0.45
      );
    }

    C(0,0,m*0.12);

  // LAMP
  } else if (k==='lamp') {
    C(0,0,m*0.25);

  // NIGHTSTAND
  } else if (k==='night') {
    C(0,0,m*0.15);

  // TABLES, DESK AND ISLAND
  } else if (
    k==='coffee' ||
    k==='island' ||
    k==='desk' ||
    k==='table'
  ) {
    c.strokeRect(-w*0.42,-h*0.38,w*0.84,h*0.76);

  // TV
  } else if (k==='tv') {
    L(-w*0.4,0,w*0.4,0);

  // BOOKSHELF
  } else if (k==='shelf') {
    for(let i=1;i<4;i++) {
      L(
        -w/2+w*i/4,
        -h/2,
        -w/2+w*i/4,
        h/2
      );
    }

  // DRESSER
  } else if (k==='dresser') {
    L(-w/6,-h/2,-w/6,h/2);
    L(w/6,-h/2,w/6,h/2);

  // WARDROBE
  } else if (k==='wardrobe') {
    L(0,-h/2,0,h/2);
    C(-w*0.06,0,m*0.05);
    C(w*0.06,0,m*0.05);

  // RUG
  } else if (k==='rug') {
    c.strokeRect(-w*0.44,-h*0.42,w*0.88,h*0.84);

  // ROUND RUG AND TABLE
  } else if (k==='rugr'||k==='tabler') {
    c.beginPath();
    c.ellipse(0,0,w*0.4,h*0.4,0,0,7);
    c.stroke();
  }


  // SELECTED ITEM OUTLINE
  if(selected) {
    c.setLineDash([6,4]);
    c.strokeStyle='#c2410c';
    c.lineWidth=2;

    c.strokeRect(
      -w/2-4,
      -h/2-4,
      w+8,
      h+8
    );
  }

  c.restore();
}


// ---------- FURNITURE RENDERING ----------

window.FP_draw = forExport => {
  const s=FP.S();
  const c=FP.ctx;
  const list=items();

  // Rugs are drawn underneath furniture.
  [true,false].forEach(rug => {
    list.forEach(it => {
      if(RUG.has(it.kind)===rug) {
        drawItem(
          c,
          it,
          s,
          on&&it.id===curId&&!forExport
        );
      }
    });
  });

  if(!forExport) sync();
};

FP.draw();

})();
