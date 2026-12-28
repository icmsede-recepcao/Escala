// Extras: aba Avisos (mural), aba Mensagens (admin) e gerador em destaque.
// Carregar no index.html DEPOIS do script principal.
(()=>{
const css=document.createElement("style");
css.textContent=`nav{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr}nav button{font-size:.65rem;padding:10px 0;min-width:0}
.post{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--l)}.av{flex:none;width:40px;height:40px;border-radius:50%;background:var(--red);display:grid;place-items:center;font-weight:700}
.post>div{flex:1;min-width:0}.post p{margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere}.feito{opacity:.55}.verde{background:#43936b;width:100%}`;
document.head.append(css);

const nav=$("nav"),adm=nav.querySelector('[data-t="admin"]');
const novaAba=(id,icone,nome,html)=>{
 const s=document.createElement("section");s.id=id;s.hidden=true;s.innerHTML=html;$("main").append(s);
 const b=document.createElement("button");b.dataset.t=id;b.setAttribute("aria-selected","false");b.innerHTML=`<span>${icone}</span>${nome}`;nav.insertBefore(b,adm);return[s,b]};

const[sAv,bAv]=novaAba("avisos","✦","Avisos",`
<form id="postar" class="card" hidden><h2>Novo aviso</h2><textarea name="texto" rows="3" maxlength="280" placeholder="O que a equipe precisa saber?" aria-label="Texto do aviso" required></textarea><div class="row"><small id="conta" style="flex:1">0/280</small><button class="red">Publicar</button></div></form>
<div class="card"><h2>Mural de avisos</h2><div id="feed"></div></div>`);
const[sMs,bMs]=novaAba("mensagens","✉","Mensagens",`<div class="card"><h2>Solicitações recebidas</h2><div class="row"><button id="recarregar">Atualizar</button></div></div>`);
bMs.hidden=true;

// A lista de pedidos sai do painel Admin e vai para a aba Mensagens
const cartao=$("#pedidos").closest(".card");cartao.querySelector("h2").remove();sMs.append(cartao);

// Gerador de domingos no topo do painel
const ger=$("#gerar").closest(".card");$("#painel").prepend(ger);
ger.querySelector("h2").textContent="📅 Gerador rápido de domingos (2027)";
$("#mesGerar").insertAdjacentHTML("beforebegin",'<p class="soft">Escolha o mês para criar os cultos das 09:00 e 19:00 de todos os domingos, sem duplicar.</p>');
$("#gerar").textContent="⚡ Gerar domingos do mês";$("#gerar").className="verde";

const quando=d=>new Date(d).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});

async function mural(){
 if(!db)return $("#feed").innerHTML='<p class="soft">Sem conexão com o banco de dados.</p>';
 const{data,error}=await db.from("avisos").select("*").order("criado",{ascending:false}).limit(50);
 if(error)return $("#feed").innerHTML='<p class="soft">Não foi possível carregar os avisos. Tente novamente.</p>';
 $("#feed").innerHTML=data.map(a=>`<article class="post"><span class="av">RC</span><div><b>Coordenação</b> <small style="display:inline">· ${quando(a.criado)}</small><p>${esc(a.texto)}</p>${logado?`<button data-apagar="${a.id}">Excluir</button>`:""}</div></article>`).join("")||'<p class="soft">Nenhum aviso publicado ainda.</p>';
}

pedidos=async function(){
 const{data,error}=await db.from("pedidos").select("*").order("criado",{ascending:false}).limit(100);
 if(error)return $("#pedidos").innerHTML='<p class="soft">Não foi possível carregar as mensagens.</p>';
 data.sort((a,b)=>a.resolvido-b.resolvido);
 const n=data.filter(p=>!p.resolvido).length;
 bMs.innerHTML=`<span>✉</span>Mensagens${n?` (${n})`:""}`;
 $("#pedidos").innerHTML=data.map(p=>`<article class="post ${p.resolvido?"feito":""}"><div><b>${esc(p.nome)}</b><small>${esc(p.tipo)} · culto ${p.data?dt(p.data):""} ${esc(p.horario)} · enviado ${quando(p.criado)}</small><p>${esc(p.mensagem)}</p>${p.resolvido?"<small>✓ Resolvido</small>":`<button data-ok="${p.id}">Marcar como resolvido</button>`}</div></article>`).join("")||'<p class="soft">Nenhuma mensagem ainda.</p>';
};

$("#postar").oninput=e=>$("#conta").textContent=`${e.target.value.length}/280`;
$("#postar").onsubmit=async e=>{
 e.preventDefault();const f=e.target,texto=f.elements.texto.value.trim();if(!texto)return;
 const{error}=await db.from("avisos").insert({texto});
 if(error)return aviso("Não foi possível publicar. Confira o login.");
 f.reset();$("#conta").textContent="0/280";aviso("Aviso publicado.");mural();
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

if(db)db.auth.onAuthStateChange((_,s)=>{
 bMs.hidden=!s;$("#postar").hidden=!s;
 if(!s){$("#pedidos").innerHTML="";if(!sMs.hidden)aba("admin")}
 setTimeout(mural);
});else mural();
})();
