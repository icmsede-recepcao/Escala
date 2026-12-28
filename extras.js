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
const[sMs,bMs]=novaAba("mensagens","✉","Mensagens",`<div class="card"><h2>Solicitações recebidas
