// Riquadro «Collegati» in fondo alle schede dei film: legge ../lezioni.json e ../collegati.json (ogni collegamento vale nei due sensi).
// shortcut: i progetti (Padlet, Sites) qui non compaiono perché i loro dati stanno solo in index.html; spostarli in un JSON se servono anche qui.
(async()=>{
  try{
    const page=location.pathname.split('/').pop();
    const [d,c]=await Promise.all(['../lezioni.json','../collegati.json'].map(u=>fetch(u,{cache:'no-cache'}).then(r=>r.json())));
    const film=(d.films||[]).find(f=>(f.link||'').split('/').pop()===page); if(!film) return;
    const items=new Map();
    (d.subjects||[]).forEach(s=>(s.files||[]).forEach(f=>items.set(f.id,{o:0,label:'Lezione',title:f.title,href:'../#lezione-'+f.id})));
    (d.essays||[]).forEach(e=>e.work&&items.set('opera:'+e.work.id,{o:1,label:'Saggio',title:e.work.title+(e.work.author?' — '+e.work.author:''),href:'../#opera-'+e.work.id}));
    (d.films||[]).forEach(f=>f.link&&items.set(f.id,{o:2,label:'Film',title:f.title,href:'../'+f.link}));
    (d.apps||[]).forEach(f=>items.set(f.id,{o:3,label:'Pagina sparsa',title:f.title,href:'../#app-'+f.id}));
    (c.reel||[]).forEach(r=>items.set('reel:'+r.id,{o:2.5,label:'Reel',title:r.title,href:'../#reel-'+r.id}));
    const rel=new Set();
    Object.entries(c.collegamenti||{}).forEach(([a,l])=>(l||[]).forEach(b=>{ if(a===film.id) rel.add(b); if(b===film.id) rel.add(a); }));
    (c.reel||[]).forEach(r=>(r.collegati||[]).includes(film.id)&&rel.add('reel:'+r.id));
    const list=[...rel].map(r=>items.get(r)).filter(Boolean).sort((a,b)=>a.o-b.o);
    if(!list.length) return;
    const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
    const sec=document.createElement('section');
    sec.className='qa-rel'; sec.setAttribute('aria-label','Collegati');
    sec.innerHTML=`<style>
.qa-rel{max-width:960px;margin:3rem auto 2rem;padding:1.6rem 1.5rem 0;border-top:2px solid currentColor;font-family:inherit;color:inherit}
.qa-rel h2{margin:0 0 .3rem;font-size:1.5rem}
.qa-rel p{margin:0 0 1rem;opacity:.75}
.qa-rel div{display:flex;flex-wrap:wrap;gap:.5rem}
.qa-rel a{display:inline-block;padding:.45rem .85rem;border:1px solid;border-radius:999px;text-decoration:none;color:inherit;font-size:.95rem;line-height:1.3}
.qa-rel a:hover,.qa-rel a:focus-visible{background:rgba(127,127,127,.12)}
.qa-rel a span{font-size:.7em;letter-spacing:.08em;text-transform:uppercase;opacity:.7;margin-right:.45rem}
@media print{.qa-rel{display:none}}
</style><h2>Collegati</h2><p>Lezioni, saggi, film e reel del Quaderno Aperto da affiancare a questa visione.</p><div>${list.map(i=>`<a href="${esc(i.href)}"><span>${i.label}</span>${esc(i.title)}</a>`).join('')}</div>`;
    const foot=document.querySelector('footer');
    foot ? foot.before(sec) : document.body.append(sec);
  }catch(e){}
})();
