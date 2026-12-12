const form=document.querySelector("#lookup-form");
const input=document.querySelector("#username");
const button=document.querySelector("#search-btn");
const message=document.querySelector("#message");
const result=document.querySelector("#result");
let latest=null;
const fmt=n=>n==null?"—":Intl.NumberFormat("pt-BR",{notation:n>=100000?"compact":"standard",maximumFractionDigits:1}).format(n);
function show(id,value){document.getElementById(id).textContent=value??"—";}
form.addEventListener("submit",async e=>{
 e.preventDefault(); message.textContent=""; result.classList.add("hidden");
 button.disabled=true; button.textContent="CONSULTANDO...";
 try{
  const response=await fetch(`${(window.OSINT_API_BASE || "").replace(/\\/$/, "")}/api/lookup`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:input.value})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Consulta não concluída.");
  latest=data.profile; const p=latest;
  show("nickname",p.nickname||p.username);
  show("verified",p.verified?"✓ VERIFICADO":"");
  show("handle","@"+p.username); show("bio",p.bio||"Sem biografia pública.");
  show("followers",fmt(p.followers));show("following",fmt(p.following));show("likes",fmt(p.likes));show("videos",fmt(p.videos));
  const avatar=document.querySelector("#avatar"); avatar.src=p.avatar||"";avatar.style.visibility=p.avatar?"visible":"hidden";
  const link=document.querySelector("#profile-link");link.href=p.profileUrl;
  const details=document.querySelector("#details");details.replaceChildren();
  [["Conta privada",p.privateAccount?"Sim":"Não informado"],["Região",p.region],["Idioma",p.language]].forEach(([k,v])=>{if(v){const el=document.createElement("span");el.textContent=`${k}: ${v}`;details.append(el)}});
  show("source",`Fonte: ${p.source} · Consultado em ${new Date().toLocaleString("pt-BR")}`);
  result.classList.remove("hidden");result.scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){message.textContent=err.message}
 finally{button.disabled=false;button.innerHTML='PESQUISAR <span>↗</span>'}
});
document.querySelector("#export-btn").addEventListener("click",()=>{
 if(!latest)return;
 const blob=new Blob([JSON.stringify({tool:"TIKTOK OSINT PRO",exportedAt:new Date().toISOString(),profile:latest},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`tiktok-${latest.username}.json`;a.click();URL.revokeObjectURL(url);
});
