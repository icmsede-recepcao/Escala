(()=>{document.head.insertAdjacentHTML("beforeend",`<style>
nav button,nav button[data-t=mensagens]::after{font-size:.76rem;font-weight:800;letter-spacing:-.04em}
nav button[data-t=mensagens]{font-size:0}
nav button{padding:12px 0 10px}
nav button span{width:31px;height:31px}
</style>`);
document.head.insertAdjacentHTML("beforeend",`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;800&display=swap">
<style>
body{font:14px/1.5 Sora,system-ui,sans-serif}
.hero p:first-child,.hero h1{display:none}
header b{font-size:1.25rem;font-weight:800}
button,.zap{border-radius:99px}
nav{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr}nav button{border-radius:0;font-size:.6rem;padding:8px 0;min-width:0}nav [aria-selected=true]{color:#fff;box-shadow:inset 0 3px #e9909b}
.dia{display:flex;gap:14px}.arco{flex:none;width:62px;height:82px;border-radius:31px 31px 12px 12px;background:#b8354b;border-bottom:6px solid #e9909b;text-align:center;padding-top:16px}.arco b{display:block;font-size:1.6rem;line-height:1.1}
.turnos{flex:1;min-width:0}.t{padding:4px 0 12px}.t+.t{border-top:1px solid var(--l);padding-top:12px}.t button{padding:8px 12px}
.grid b{color:#e9909b}
.post{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--l)}.post>div{flex:1;min-width:0}.post p{margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere}.feito{opacity:.55}
.fab{position:fixed;right:18px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:2;width:60px;height:60px;border-radius:50%;background:#b8354b;font-size:2rem;line-height:1;padding:0;box-shadow:0 8px 20px #0008}
.folha{position:fixed;inset:0;z-index:2;background:#000a;display:grid;align-items:end;padding:12px}.folha form{background:#111426;width:100%;max-width:640px;margin:0 auto}
@media print{.arco{background:none;border:1px solid #000}.fab{display:none}}
</style>`);

$("header b").textContent="Recepção 2027";
$("#escala .card.c")?.remove();

const nav=$("nav"),adm=nav.querySelector('[data-t="admin"]');
const novaAba=(id,icone,nome,html)=>{
 const s=document.createElement("section");s.id=id;s.hidden=true;s.innerHTML=html;$("main").append(s);
 const b=document.createElement("button");b.dataset.t=id;b.setAttribute("aria-selected","false");b.innerHTML=`<span>${icone}</span>${nome}`;nav.insertBefore(b,adm);return[s,b]};
const[sAv,bAv]=novaAba("avisos","✦","Avisos",'<div class="card"><h2>Mural de avisos</h2><div id="feed"></div></div>');
const[sMs,bMs]=novaAba("mensagens","✉","Mensagens",'<div class="card"><h2>Solicitações recebidas</h2><div class="row"><button id="recarregar">Atualizar</button></div></div>');
const bRes=nav.querySelector('[data-t="resumo"]');
bMs.hidden=bRes.hidden=true;

document.body.insertAdjacentHTML("beforeend",`<button class="fab" id="mais" aria-label="Escrever aviso" hidden>+</button>
<div class="folha" id="folha" hidden><form id="postar" class="card"><h2>Novo aviso</h2><textarea name="texto" rows="4" maxlength="280" placeholder="Escreva sua mensagem para a equipe" aria-label="Texto do aviso" required></textarea><div class="row"><small id="conta" style="flex:1">0/280</small><button type="button" id="fechar">Cancelar</button><button class="red">Publicar</button></div></form></div>`);

const cartao=$("#pedidos").closest(".card");cartao.querySelector("h2").remove();sMs.append(cartao);
const ger=$("#gerar").closest(".card");$("#painel").prepend(ger);
ger.querySelector("h2").textContent="Gerador rápido de domingos";
$("#gerar").textContent="⚡ Gerar domingos do mês";$("#gerar").className="red";

const quando=d=>new Date(d).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});

const original=render;
render=function(){
 original();
 const m=$("#mes").value,dias={};
 doMes(m).forEach(t=>(dias[t.data]??=[]).push(t));
 const caixa=$("#tabela");caixa.className="";
 caixa.innerHTML=Object.entries(dias).map(([d,l])=>`<div class="card dia"><div class="arco"><b>${d.slice(8,10)}</b>${M[m-1].slice(0,3).toLowerCase()}</div><div class="turnos">${l.map(t=>`<div class="t"><b>${esc(t.horario.slice(0,5))}</b><small>Recepção: ${esc(t.recepcionistas)||"a definir"}</small>${t.ceia?`<small>Ceia: ${esc(t.ceia)}</small>`:""}${t.observacao?`<small>${esc(t.observacao)}</small>`:""}<div class="row nop"><button data-a="trocar" data-id="${t.id}">Trocar</button>${logado?`<button data-a="editar" data-id="${t.id}" aria-label="Editar">✏️</button><button data-a="excluir" data-id="${t.id}" aria-label="Excluir">🗑️</button>`:""}</div></div>`).join("")}</div></div>`).join("")||'<div class="card c soft">Nenhum turno cadastrado para este mês ainda.</div>';
};
$("#mes").onchange=$("#mesAdmin").onchange=$("#quem").onchange=render;

$("#tabela").onclick=async e=>{
 const b=e.target.closest("button");if(!b)return;
 const t=turnos.find(x=>String(x.id)===b.dataset.id);if(!t)return;
 if(b.dataset.a==="trocar"){const f=$("#troca");f.elements.data.value=t.data;f.elements.horario.value=t.horario.slice(0,5);aba("trocas")}
 if(b.dataset.a==="editar"){const f=$("#turno");for(const k of["id","data","observacao"])f.elements[k].value=t[k]??"";f.elements.horario.value=t.horario.slice(0,5);caixas(t);$("#tituloForm").textContent="Editar turno";aba("admin");f.scrollIntoView()}
 if(b.dataset.a==="excluir"){
  if(!b.dataset.c){b.dataset.c=1;b.textContent="Confirmar?";return}
  feito(await db.from("escalas").delete().eq("id",t.id),"Excluído.");
 }
};

async function mural(){
 if(!db)return;
 const{data,error}=await db.from("avisos").select("*").order("criado",{ascending:false}).limit(50);
 if(error)return $("#feed").innerHTML='<p class="soft">Não foi possível carregar os avisos.</p>';
 $("#feed").innerHTML=data.map(a=>`<article class="post"><div><b>Coordenação</b><small>${quando(a.criado)}</small><p>${esc(a.texto)}</p>${logado?`<button data-apagar="${a.id}">Excluir</button>`:""}</div></article>`).join("")||'<p class="soft">Nenhum aviso publicado ainda.</p>';
}
pedidos=async function(){
 const{data,error}=await db.from("pedidos").select("*").order("criado",{ascending:false}).limit(100);
 if(error)return $("#pedidos").innerHTML='<p class="soft">Não foi possível carregar as mensagens.</p>';
 data.sort((a,b)=>a.resolvido-b.resolvido);
 const n=data.filter(p=>!p.resolvido).length;
 bMs.innerHTML=`<span>✉</span>Mensagens${n?` (${n})`:""}`;
 $("#pedidos").innerHTML=data.map(p=>`<article class="post ${p.resolvido?"feito":""}"><div><b>${esc(p.nome)}</b><small>${esc(p.tipo)} · culto ${p.data?dt(p.data):""} ${esc(p.horario)} · enviado ${quando(p.criado)}</small><p>${esc(p.mensagem)}</p>${p.resolvido?"<small>✓ Resolvido</small>":`<button data-ok="${p.id}">Marcar como resolvido</button>`}</div></article>`).join("")||'<p class="soft">Nenhuma mensagem ainda.</p>';
};

$("#mais").onclick=()=>$("#folha").hidden=false;
$("#fechar").onclick=()=>$("#folha").hidden=true;
$("#postar").oninput=e=>$("#conta").textContent=`${e.target.value.length}/280`;
$("#postar").onsubmit=async e=>{
 e.preventDefault();const f=e.target,texto=f.elements.texto.value.trim();if(!texto)return;
 const{error}=await db.from("avisos").insert({texto});
 if(error)return aviso("Não foi possível publicar. Confira o login.");
 f.reset();$("#conta").textContent="0/280";$("#folha").hidden=true;aviso("Aviso publicado.");aba("avisos");mural();
};
sAv.onclick=async e=>{
 const b=e.target,id=b.dataset.apagar;if(!id)return;
 if(!b.dataset.c){b.dataset.c=1;b.textContent="Confirmar exclusão";return}
 const{error}=await db.from("avisos").delete().eq("id",id);
 error?aviso("Não foi possível excluir."):mural();
};
sMs.onclick=async e=>{
 const id=e.target.dataset.ok;
 if(id){const{error}=await db.from("pedidos").update({resolvido:true}).eq("id",id);if(error)aviso("Não foi possível salvar.");pedidos()}
 if(e.target.id==="recarregar")pedidos();
};
bAv.onclick=()=>{aba("avisos");mural()};
bMs.onclick=()=>{aba("mensagens");pedidos()};

render();
if(db)db.auth.onAuthStateChange((_,s)=>{
 bMs.hidden=bRes.hidden=$("#mais").hidden=!s;
 if(!s){$("#folha").hidden=true;$("#pedidos").innerHTML="";if(!sMs.hidden||!$("#resumo").hidden)aba("escala")}
 setTimeout(()=>{render();mural()});
});
})();
(()=>{
document.head.insertAdjacentHTML("beforeend",`<style>
.cab{display:flex;align-items:center;gap:8px;margin-bottom:8px}.cab b{font-size:1.15rem}.cab span{color:var(--l,#aaa);opacity:1}.cab i{font-style:normal;color:#c6bfd0}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.chip{font-size:1.05rem;font-weight:600;padding:8px 16px;border-radius:99px;background:#ffffff14;border:1px solid var(--l)}
.chip.vazio{font-style:italic;font-weight:400;color:#c6bfd0;border-style:dashed}
</style>`);
const chips=v=>`<div class="chips">${nomes(v).map(n=>`<span class="chip">${esc(n)}</span>`).join("")||'<span class="chip vazio">A definir</span>'}</div>`;
const antes=render;
render=function(){
 antes();
 all("#tabela .t").forEach(c=>{
  const id=c.querySelector('[data-a="trocar"]')?.dataset.id;
  const t=turnos.find(x=>String(x.id)===id);if(!t)return;
  c.querySelectorAll(":scope>b,:scope>small").forEach(e=>e.remove());
  c.insertAdjacentHTML("afterbegin",`<div class="cab"><b>${esc(t.horario.slice(0,5))}</b><i>• Recepção</i></div>${chips(t.recepcionistas)}${nomes(t.ceia).length?`<div class="cab"><i>• Ceia</i></div>${chips(t.ceia)}`:""}${t.observacao?`<small>${esc(t.observacao)}</small>`:""}`);
 });
};
$("#mes").onchange=$("#mesAdmin").onchange=$("#quem").onchange=render;
render();
})();
(()=>{
const ic={
 escala:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 minha:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 trocas:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
 resumo:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',
 avisos:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
 mensagens:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
 admin:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
};
let css=`body{padding-bottom:120px}
nav{left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));padding:6px;gap:2px;border:1px solid var(--l);border-radius:26px;background:#141428;box-shadow:0 8px 24px #000a}
nav button{position:relative;border-radius:20px;padding:10px 0 8px;font-size:.68rem;letter-spacing:-.02em;color:#c6bfd0}
nav button[aria-selected=true]{background:#b8354b;color:#fff;box-shadow:none}
nav button span{display:block;width:26px;height:26px;margin:0 auto 4px;font-size:0;background:currentColor}
nav button[data-t=mensagens]{font-size:0}nav button[data-t=mensagens]::after{content:"Pedidos";font-size:.68rem}
nav button[data-n]::before{content:attr(data-n);position:absolute;top:2px;right:4px;min-width:18px;border-radius:9px;background:#fff;color:#b8354b;font-size:.7rem;font-weight:800}
.fab{bottom:calc(108px + env(safe-area-inset-bottom))}#msg{bottom:112px}`;
for(const[k,p]of Object.entries(ic)){
 const u=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`)}") center/contain no-repeat`;
 css+=`nav button[data-t=${k}] span{-webkit-mask:${u};mask:${u}}`;
}
const s=document.createElement("style");s.textContent=css;document.head.append(s);
const antes=pedidos;
pedidos=async function(){
 await antes();
 const b=$('nav [data-t="mensagens"]'),n=b.textContent.match(/\((\d+)\)/);
 n?b.dataset.n=n[1]:delete b.dataset.n;
};
})();
