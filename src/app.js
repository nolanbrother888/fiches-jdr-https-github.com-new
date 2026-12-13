
import { initializeApp } from "firebase/app";
import { CLASSES_2024, niveauSortMax, nbTours, nbPrepares, ressourcesClasse, capacitesClasse, sousClasses, sousLibre, kitClasse } from "./classes2024.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, getDoc, FieldPath, writeBatch, deleteField, query, where, disableNetwork, enableNetwork } from "firebase/firestore";
import { firebaseConfig } from "./firebase-config.js";
import * as NEO from "./neo.js";
const fs={doc,collection,onSnapshot,setDoc,updateDoc,deleteDoc,getDoc,FieldPath,writeBatch,deleteField,query,where};
(function(){
"use strict";
// ---------- Règles ----------
const ABS=[["for","Force"],["dex","Dextérité"],["con","Constitution"],["int","Intelligence"],["sag","Sagesse"],["cha","Charisme"]];
const ABN=Object.fromEntries(ABS);
const SKILLS=[["acrobaties","Acrobaties","dex"],["arcanes","Arcanes","int"],["athletisme","Athlétisme","for"],["discretion","Discrétion","dex"],["dressage","Dressage","sag"],["escamotage","Escamotage","dex"],["histoire","Histoire","int"],["intimidation","Intimidation","cha"],["intuition","Intuition","sag"],["investigation","Investigation","int"],["medecine","Médecine","sag"],["nature","Nature","int"],["perception","Perception","sag"],["persuasion","Persuasion","cha"],["religion","Religion","int"],["representation","Représentation","cha"],["survie","Survie","sag"],["tromperie","Tromperie","cha"]];
const CLASSES=["Artificier","Barbare","Barde","Clerc","Druide","Ensorceleur","Guerrier","Magicien","Moine","Occultiste","Paladin","Rôdeur","Roublard"];
const ARMORS={"Aucune":10,"Légère":25,"Intermédiaire":35,"Moyenne":50,"Lourde":75};
const RES=[["physique","Physique"],["magique","Magique"],["feu","Feu"],["froid","Froid"],["foudre","Foudre"],["poison","Poison"],["necrotique","Nécrotique"],["radiant","Radiant"],["acide","Acide"],["tonnerre","Tonnerre"],["psychique","Psychique"],["force","Force"]];
const ETATS=["Agrippé","À terre","Assourdi","Aveuglé","Charmé","Effrayé","Empoisonné","Entravé","Étourdi","Inconscient","Invisible","Neutralisé","Paralysé","Pétrifié","Concentration"];
const CATS=["Équipé magique","Équipé non magique","Sac","Potions","Bouffe","Objets précieux","Objets pour créations","Objets de quête"];
const ECOLES=["Abjuration","Divination","Enchantement","Évocation","Illusion","Invocation","Nécromancie","Transmutation"];
const RARETES=["Commun","Peu commun","Rare","Très rare","Légendaire","Artefact"];
const COLORS=["#7bd88f","#6cb6ff","#b48cff","#f0a35e","#e5645c","#f2d16b","#5fd3c8","#e88ad0","#c0c0c0"];
const TABS=[["id","Identité","🪪"],["car","Caracs","🎲"],["comp","Compét.","<i class=\"kic kpar\"></i>"],["combat","Combat","<i class=\"emb e-combat\"><i></i></i>"],["sorts","Sorts","✨"],["inv","Inventaire","<i class=\"emb e-inventaire\"><i></i></i>"],["dons","Dons","⭐"],["fam","Familier","🐾"],["perso","Perso","🧩"],["notes","Notes","<i class=\"emb e-journal\"><i></i></i>"]];
const HTABS=[["accueil","Accueil","<i class=\"kic kacc\"></i>"],["persos","Persos","<i class=\"emb e-perso\"><i></i></i>"],["combat","Combat","<i class=\"emb e-combat\"><i></i></i>"],["mj","Vue MJ","<i class=\"emb e-mj\"><i></i></i>"],["biblio","Grimoire","<i class=\"emb e-biblio\"><i></i></i>"],["cartes","Cartes","<i class=\"emb e-carte\"><i></i></i>"],["commun","Commun","<i class=\"emb e-inventaire\"><i></i></i>"],["planning","Planning","<i class=\"emb e-planning\"><i></i><i class=\"pl-s\"></i><i class=\"pl-h\"></i></i>"],["journal","Journal","<i class=\"emb e-journal\"><i></i></i>"],["messages","Messages","<i class=\"kic kmsg\"></i>"],["param","Paramètres","<i class=\"kic kprm\">⚙</i>"]];
const DISPO=["","oui","peut","non"];const DLAB={"":"?","oui":"Oui","peut":"Peut-être","non":"Non"};

const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const n=parseFloat(v);return isNaN(n)?0:n};
const mod=v=>Math.floor((num(v)-10)/2);
const sg=n=>(n>=0?"+":"")+n;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clone=o=>JSON.parse(JSON.stringify(o));
const today=()=>new Date().toISOString().slice(0,10);
const fdate=d=>{if(!d)return"Date à fixer";try{const t=new Date(d+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});return t.charAt(0).toUpperCase()+t.slice(1)}catch(e){return d}};

function blank(){
  return {id:uid(),ownerId:myId||"",nom:"Nouveau perso",joueur:"",race:"",classes:[{nom:"",sous:"",niv:1}],historique:"",alignement:"",divinite:"",xp:0,avatar:"",couleur:COLORS[Math.floor(Math.random()*COLORS.length)],
    car:{for:10,dex:10,con:10,int:10,sag:10,cha:10},sauv:{},maitriseAuto:true,maitrise:2,comp:{},compBonus:{},inspiration:0,
    pv:{act:10,max:10,temp:0},ca:10,initBonus:0,vitesse:9,desVie:"",dsSucc:0,dsEch:0,tombe0:0,morts:0,armure:"Aucune",res:{},etats:[],epuisement:0,attaques:[],
    sortCar:"int",slots:Array.from({length:9},()=>({max:0,used:0})),pacte:{niv:1,max:0,used:0},sorts:[],ressources:[],
    monnaie:{pc:0,pa:0,pe:0,po:0,pp:0},monnaieCustom:[],maxMagEquip:4,items:[],dons:[],histoire:"",notes:"",custom:[],passifs:[],favs:[],familiers:[],retire:false,updated:Date.now()};
}
const SEIKO_LORE="Seiko, est un jeune vagabond provenant de Kuartse, un pays où vit un tyran qui empêche son peuple de s'ouvrir au monde. Plusieurs guerres ont été menées par les shoguns pour le poste de grand Shogun de Kazoku Tokei. Seiko est selon lui la seule personne qui ait pu en ressortir car il détient \"la clé du pays\", un pouvoir qui est convoité par la noblesse et l'empereur lui-même pour la simple raison qu'il puisse s'opposer a lui et ouvrir les portes au pays de Kuartse. Il n'a connu sa famille qu'en se cachant et fuyant l'armée a travers le pays, pris d'une amnésie passagère lors de son passage dans le nouveau monde, il voit des morceaux de verres brisés dans ses rêves dans lesquels ses souvenirs sont rattachés. Souvent il voit ce qui semble être son tuteur, ses amis, son animal de compagnie, un loup gris tacheté. Aujourd'hui, il cherche à créer un groupe de mercenaire dans un seul but, celui de faire connaître son pays qui apparaît comme une légende aux yeux des Hommes en affrontant le Grand Shogun. Il a pour arme de combat un katana et sait manier les armes de jets, armes à feu. Suivant le Bushido Kuro Makutsu de la vallée des Moulins, il détient les arcanes de l'élément du vent et peut manier l'air grâce à son épée Kuroi Ventus.\n\nDans le pays de Kuartse, un puissant sortilège a été tissé pour maintenir une barrière magique autour de ses frontières. Cette barrière empêche quiconque de quitter le pays sans l'autorisation du tyran au pouvoir. Cela signifie que les habitants de Kuartse sont effectivement pris au piège à l'intérieur du pays, empêchés de s'ouvrir au monde extérieur. L'activation du sceau signifie que Seiko est désormais une proie qui va être traqué par le Shogun, car si cette barrière est désactivée c’est que des soldats sont sorties à sa poursuite. S'il venait à mourir ou à être capturé, la barrière se renforcerait automatiquement, piégeant à nouveau tout le monde à l'intérieur de Kuartse. Cette responsabilité pèse lourdement sur les épaules de Seiko car l’insurrection de son pays ne peut commencer seulement quand cette barrière est affaiblie et cela renforce son engagement envers sa mission de libération.";
const VIOLETTE_LORE="Mon père travaillait dans les mines d'Éther et il est mort au travail quand j'avais 10 ans.\n\nMa mère m'a appris à maîtriser la magie, qui s'apprend de mère en fille.\n\nMes cheveux sont bruns, mais en présence de l'éther ils deviennent violets, d'où mon nom.\n\nÀ mes 18 ans, un accident a eu lieu pendant un rituel : ma mère a été si gravement blessée qu'elle est désormais en fauteuil roulant.\n\nDepuis, je cherche un moyen de la guérir en travaillant à la guilde.\n\nJ'ai actuellement 25 ans.";
const ELEM_NOTE="Sort de niveau 4 (invocation). 1 action, portée 27 m, V, S, concentration jusqu'à 1 h. Tu invoques un élémentaire de Feu, d'Air, d'Eau ou de Terre (taille Moyenne, neutre), amical envers toi et tes compagnons. Il a sa propre initiative, obéit à tes ordres verbaux (sans action de ta part) et, sans ordre, ne fait que se défendre. Il disparaît à 0 PV ou à la fin du sort.\nArmure physique 1 par niveau de sort (Terre), armure magique 1 par niveau de sort (Feu, Air, Eau). PV 50 + 10 par niveau au-dessus du 4e. Vitesse 12 m, vol plané 12 m (Air), nage 12 m (Eau). For 18, Dex 15, Con 17, Int 4, Sag 10, Cha 16.\nRésistances : acide (Eau), foudre et tonnerre (Air), perçant et tranchant (Terre). Immunités : feu (Feu), poison, fatigue, paralysie, pétrification. Vision dans le noir 18 m. Amorphe (Air, Feu, Eau).\nAttaque multiple : niveau du sort ÷ 2 attaques (arrondi en dessous). Écrasement : 1d10 + 4 + niveau du sort, contondant (Terre), froid (Eau), foudre (Air) ou feu (Feu).";
const VIO_V=1;
function violettePreset(c){
  if(String(c.nom||"").trim().toLowerCase()!=="violette"||num(c.vioV)>=VIO_V)return;
  if(!String(c.histoire||"").includes("mines d'Éther"))c.histoire=(c.histoire?c.histoire.trim()+"\n\n":"")+VIOLETTE_LORE;
  c.sauv=Object.assign({},c.sauv,{int:true,sag:true});
  if(!c.desVie)c.desVie="d6 + Con";
  c.res=c.res||{};if(!num(c.res.feu))c.res.feu=50;
  const D=(nom,desc)=>{if(!c.dons.some(d=>d.nom===nom))c.dons.push({nom,desc})};
  D("Flamboyante","Trait passif : résistante contre l'élément Feu.");
  D("Maîtrises de magicienne","Armures : aucune. Armes : bâtons, dagues, sceptres, baguettes. Jets de sauvegarde : Intelligence et Mental (Sagesse).");
  D("Focaliseur d'incantation (niv 1)","Tu peux utiliser un objet arcanique (orbe, boule de cristal, baguette, bâton…) comme focaliseur pour tes sorts de magicienne.");
  D("Récupération arcanique (niv 1)","1 fois par repos long, pendant un repos court : tu regagnes des emplacements de sorts pour un total égal à la moitié de ton niveau arrondi au supérieur (6 au niveau 11), répartis à ta guise. Pas d'emplacement au-dessus du niveau 5.");
  D("Efrit (niv 3)","Réaction, somatique, 1 emplacement de niveau 2 : contre une attaque de mêlée, à distance ou magique qui te vise, tu réduis les dégâts de 1d8 + bonus d'Intelligence.");
  D("Catalyseur éthérique (niv 5)","Réaction : quand une créature à 8 m ou moins lance un sort, tu regagnes un emplacement de niveau 1 (sort de niveau 5 ou moins) ou de niveau 2 (sort de niveau 6 ou plus).");
  D("Bouclier arcanique (niv 5)","Réaction, verbale et somatique, portée 9 m, 1 emplacement de niveau 3 : tu rediriges une attaque magique qui te vise vers une autre cible visible si tu réussis un jet de sauvegarde d'Intelligence DD 15 + niveau du sort.");
  D("À venir : Sorts favoris (niv 18)","Choisis un sort de niveau 1 et un sort de niveau 2 de ton grimoire : tu peux les lancer sans emplacement. Il faut un emplacement pour les lancer à un niveau supérieur.");
  D("À venir : Sorts signatures (niv 20)","Choisis deux sorts de niveau 3 de ton grimoire : tu peux les lancer sans emplacement, une fois chacun par repos court. Il faut un emplacement pour un niveau supérieur.");
  if(!c.ressources.some(r=>/R[ée]cup[ée]ration arcanique/i.test(r.nom)))c.ressources.push({nom:"Récupération arcanique",act:1,max:1,reset:"Repos long"});
  if(!c.sorts.some(s=>/Invocation d'[ÉE]l[ée]mentaire/i.test(s.nom)))c.sorts.push({niv:4,nom:"Invocation d'Élémentaire",prep:true,conc:true,note:ELEM_NOTE});
  const E=(el,type)=>{const nom="Élémentaire "+el+" : Écrasement";if(!c.attaques.some(a=>a.nom===nom))c.attaques.push({nom,kind:"autre",carac:"",maitrise:false,modDegats:false,bonusToucher:0,jetAttaque:false,sansPassifs:true,des:[{n:"1d10",type}],fixe:[{label:"4 + niveau du sort (4)",val:8,type}],pct:[],degats:"Attaque de l'élémentaire invoqué (2 attaques par tour avec un emplacement de niveau 4). Avec un emplacement plus haut, ajoute 1 dégât par niveau en plus."})};
  E("de Feu","feu");E("d'Air","foudre");E("d'Eau","froid");E("de Terre","contondant");
  c.vioV=VIO_V;
}
function nettoieBete(p){if(p.forme||!Array.isArray(p.attaques))return p;
  const sig=new Set(betesDe(p).flatMap(b=>b.atk.filter(a=>a.e).map(a=>nrm(a.n)+"|"+nrm(a.e))));
  const L=p.attaques.filter(a=>!(a&&a.kind==="arme"&&sig.has(nrm(a.nom||"")+"|"+nrm(a.degats||""))));
  if(L.length!==p.attaques.length)p.attaques=L;
  // un perso sans aucune attaque reçoit les attaques de base de sa classe (ex. druide : Bâton)
  if(!p.attaques.length&&Array.isArray(p.classes))p.classes.forEach(x=>{if(CLASSES_2024[x.nom]&&num(x.niv))kitClasse(x.nom).forEach(k=>{if(!p.attaques.some(z=>z.nom===k.nom)){k.jetAttaque=RC().toucher!=="auto"&&k.kind!=="autre";p.attaques.push(k)}})});
  return p}
function normPerso(c){const b=blank();for(const k in b){if(c[k]===undefined)c[k]=b[k]}nettoieBete(c);if(!Array.isArray(c.slots)||c.slots.length<9)c.slots=b.slots;
  // Kuroi Ventus : le pouvoir d'arrêt du temps s'appelle Tokidome
  const OLDKV="Kuroi Ventus (katana ancestral)",NEWKV="Kuroi Ventus (Tokidome)";
  if(Array.isArray(c.dons))c.dons.forEach(d=>{if(d&&d.nom===OLDKV)d.nom=NEWKV});
  if(Array.isArray(c.favs))c.favs=c.favs.map(k=>typeof k==="string"?k.replace(OLDKV,NEWKV):k);
  // Histoire de Seiko (fournie par Jon) : ajoutée si elle n'est pas déjà sur la fiche
  if(String(c.nom||"").trim().toLowerCase()==="seiko"&&!String(c.histoire||"").includes("Kuartse"))c.histoire=(c.histoire?c.histoire.trim()+"\n\n":"")+SEIKO_LORE;
  violettePreset(c);
  return c}
const level=c=>Math.max(1,c.classes.reduce((a,x)=>a+num(x.niv),0));
const prof=c=>c.maitriseAuto?2+Math.floor((level(c)-1)/4):num(c.maitrise);
const skillTot=(c,k,a)=>mod(carE(c,a))+prof(c)*num(c.comp[k]||0)+num(c.compBonus[k]||0);
const saveTot=(c,a)=>mod(carE(c,a))+(c.sauv[a]?prof(c):0)+bonusP(c,"jds."+a);
const classLine=c=>c.classes.filter(x=>x.nom).map(x=>x.nom+" "+x.niv).join(" / ")||"Sans classe";

// ---------- Stockage partagé (Firebase) ----------
const COLS=["persos","biblio","sessions","courses","commun"];
const S={};COLS.forEach(c=>S[c]=new Map());
const GDEF=()=>({regles:{items:{},init:false},journal:{texte:""},commun:{monnaie:{pp:0,po:0,pe:0,pa:0,pc:0}},planning:{joueurs:[]},combat:{actif:false,round:1,tour:"",lignes:{}}});
let G=GDEF();
let remote=null,myId=null,me=null,readOnly=false,saveStatus="Connexion…";
const USERS=new Map();
let state={view:"home",home:"accueil",cur:null,tab:"id",bibType:"sort",bibQ:"",bibNiv:"",persoFilter:"actifs",showPast:false};
const LS=()=>"fichesJDR.fb."+(myId||"anon");
let firstPersos=false;
function lsLoad(){try{const r=JSON.parse(localStorage.getItem(LS())||"null");if(r){COLS.forEach(c=>(r.S&&r.S[c]||[]).forEach(o=>S[c].set(o.id,c==="persos"?normPerso(o):o)));G=Object.assign(GDEF(),r.G||{})}}catch(e){}}
function lsSave(){try{const o={S:{},G};COLS.forEach(c=>o.S[c]=[...S[c].values()]);localStorage.setItem(LS(),JSON.stringify(o))}catch(e){}}
const tm={},q={},busy={},lastEdit={};
const keyOf=(col,id)=>col+"/"+id;
function busyKey(k){return tm[k]||busy[k]||(q[k]&&q[k].length)||(Date.now()-(lastEdit[k]||0)<2500)}
function enqueue(k,fn){(q[k]=q[k]||[]).push(fn);run(k)}
async function run(k){if(busy[k])return;busy[k]=true;while(q[k]&&q[k].length){const fn=q[k].shift();try{await fn();setStatus("Synchronisé ✓")}catch(e){handleErr(e)}}busy[k]=false}
function handleErr(e){const c=e&&e.code;
  if(c==="permission-denied")toast("Modification refusée : ce n'est pas ta fiche");
  else if(c==="resource-exhausted")toast("Limite Firebase atteinte pour aujourd'hui");
  else setStatus("Hors ligne, enregistré sur l'appareil")}
const getObj=(col,id)=>col==="groupe"?G[id]:S[col].get(id);
const ref=(col,id)=>fs.doc(remote.db,col,id);
function save(col,id,now){
  const k=keyOf(col,id);lastEdit[k]=Date.now();const o=getObj(col,id);if(o&&col==="persos")o.updated=Date.now();lsSave();
  if(!remote)return;
  setStatus("Enregistrement…");clearTimeout(tm[k]);
  const go=()=>{tm[k]=null;const d=getObj(col,id);if(!d)return;const body=clone(d);enqueue(k,()=>fs.setDoc(ref(col,id),body))};
  if(now)go();else tm[k]=setTimeout(go,700);
}
function upd(col,id,field,sub,val){const k=keyOf(col,id);lastEdit[k]=Date.now();lsSave();if(!remote)return;enqueue(k,()=>fs.updateDoc(ref(col,id),new fs.FieldPath(field,sub),val))}
function del(col,id){const k=keyOf(col,id);S[col].delete(id);clearTimeout(tm[k]);tm[k]=null;lastEdit[k]=Date.now();lsSave();if(remote)enqueue(k,()=>fs.deleteDoc(ref(col,id)))}
function setStatus(s){saveStatus=s;const el=document.getElementById("st");if(el)el.textContent=s}

function subscribe(){
  const db=remote.db;const synced={};
  COLS.forEach(col=>{
    fs.onSnapshot(fs.collection(db,col),snap=>{
      let ch=false;
      snap.docChanges().forEach(x=>{const id=x.doc.id;if(busyKey(keyOf(col,id)))return;
        if(x.type==="removed")S[col].delete(id);else{const o=clone(x.doc.data());o.id=id;const n=col==="persos"?normPerso(o):o,av=S[col].get(id);if(av&&stab(av)===stab(n))return;S[col].set(id,n)}ch=true});
      if(!snap.metadata.fromCache&&!synced[col]){synced[col]=true;setStatus("Synchronisé ✓");
        const ids=new Set(snap.docs.map(d=>d.id));
        [...S[col].keys()].forEach(id=>{if(!ids.has(id)&&!busyKey(keyOf(col,id))){S[col].delete(id);ch=true}});
        if(col==="persos"){firstPersos=true;ch=true}}
      if(ch){lsSave();softRender()}
    },()=>setStatus("Hors ligne, enregistré sur l'appareil"));
  });
  ["journal","commun","planning","combat","regles"].forEach(k=>{
    fs.onSnapshot(ref("groupe",k),snap=>{if(k!=="combat"&&busyKey(keyOf("groupe",k)))return;if(snap.exists()){if(k==="combat"){const was=G.combat&&G.combat.actif,now=snap.data().actif;if(now&&!was&&started&&G.combat)swordsAnim(true)}G[k]=Object.assign(GDEF()[k],clone(snap.data()));lsSave();softRender()}},()=>{});
  });
  fs.onSnapshot(fs.collection(db,"groupe"),snap=>{let ch=false;snap.docChanges().forEach(x=>{const id=x.doc.id;if(id.startsWith("son-")){if(x.type==="removed")SONS.delete(id);else SONS.set(id,Object.assign({id},x.doc.data()));return}if(!id.startsWith("carte-"))return;if(x.type==="removed")CARTES.delete(id);else CARTES.set(id,Object.assign({id},x.doc.data()));ch=true});if(ch&&state.home==="cartes"&&state.view==="home")softRender()},()=>{});
  fs.onSnapshot(fs.collection(db,"users"),snap=>{snap.docs.forEach(d=>USERS.set(d.id,d.data().nom||""));softRender()},()=>{});
  subscribeMsg(db);
}
const ownerName=c=>c.ownerId?(c.ownerId===myId?"toi":(USERS.get(c.ownerId)||"un joueur")):"";

// Import des données de départ (tableur), une seule fois quand la base est vide
async function importSeed(){
  try{
    const r=await fetch("seed.json");const seed=await r.json();
    let batch=fs.writeBatch(remote.db),n=0;
    const push=async(col,id,data)=>{batch.set(ref(col,id),data);n++;if(n%400===0){await batch.commit();batch=fs.writeBatch(remote.db)}};
    for(const col of COLS)for(const o of (seed[col]||[])){const d=clone(o);if(col==="persos")d.ownerId="";await push(col,o.id,d)}
    for(const k of Object.keys(seed.groupe||{}))await push("groupe",k,seed.groupe[k]);
    await batch.commit();toast("Données du groupe importées");
  }catch(e){toast("Import impossible : "+(e.code||e.message))}
}

// ---------- Helpers UI ----------
const cur=()=>S.persos.get(state.cur);
const canEdit=c=>!readOnly&&!!c&&(!myId||!c.ownerId||c.ownerId===myId);
function getP(o,p){return p.split(".").reduce((a,k)=>a==null?a:a[k],o)}
function setP(o,p,v){const ks=p.split(".");let a=o;for(let i=0;i<ks.length-1;i++){if(a[ks[i]]==null)a[ks[i]]={};a=a[ks[i]]}a[ks[ks.length-1]]=v}
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function modal(html){const m=document.createElement("div");m.className="modal";m.innerHTML='<div class="box">'+html+'</div>';m.addEventListener("click",e=>{if(e.target===m)m.remove()});document.body.appendChild(m);return m}
function confirmBox(msg,ok,label){const m=modal('<h2>Confirmer</h2><p>'+esc(msg)+'</p><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn" data-ok style="background:var(--bad);border-color:var(--bad);color:#fff">'+(label||"Supprimer")+'</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelector("[data-ok]").onclick=()=>{m.remove();ok()}}
const F=(lbl,k,c,type,extra)=>'<div><label class="f">'+lbl+'</label><input data-k="'+k+'" type="'+(type||"text")+'" value="'+esc(getP(c,k))+'" '+(extra||"")+'></div>';
const GF=(lbl,gk,val,type,extra)=>'<div><label class="f">'+lbl+'</label><input data-gk="'+gk+'" type="'+(type||"text")+'" value="'+esc(val)+'" '+(extra||"")+'></div>';
const barColor=p=>p>.5?"var(--acc)":p>.25?"var(--warn)":"var(--bad)";
const abColor=v=>v>=18?"var(--violet)":v>=14?"var(--acc)":v>=10?"var(--blue)":"var(--bad)";
const avatar=(c,sz)=>'<div class="av" style="'+(sz?'width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.4)+'px;':'')+'border-color:'+c.couleur+';'+(c.avatar?'background-image:url('+c.avatar+')':'')+'">'+(c.avatar?"":esc((c.nom||"?")[0]))+'</div>';
const persos=()=>[...S.persos.values()].sort((a,b)=>String(a.nom).localeCompare(String(b.nom)));
let pendingRender=false;
// comparaison sans tenir compte de l'ordre des clés (Firestore les renvoie triées)
const stab=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).sort().reduce((r,x)=>(r[x]=v[x],r),{}):v);
function softRender(){const a=document.activeElement;if(a&&app.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){pendingRender=true;return}const y=window.scrollY;render();window.scrollTo(0,y);requestAnimationFrame(()=>{if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)})}

// ---------- Rendu ----------
const app=document.getElementById("app");
const roBanner=()=>readOnly?'<div class="ro">👀 Lecture seule.</div>':'';
function render(){
  document.body.classList.toggle("bgparch",state.view==="home"&&(state.home==="combat"||state.home==="persos"));
  document.body.classList.toggle("bgsac",(state.view==="home"&&state.home==="commun")||(state.view==="sheet"&&state.tab==="inv"));
  setFond();
  if(state.view==="sheet"){const c=cur();if(!c){state.view="home";return render()}
    app.innerHTML='<div class="top"><div class="wrap"><button class="ico" data-act="back">‹</button>'+avatar(c,36)+'<h1 data-d="title">'+esc(c.nom)+'</h1><span class="status" id="st">'+esc(saveStatus)+'</span>'+(__NEO__?'<button class="ico nmenu-b" data-act="neomenu" title="Menu">'+NEO.ico(NEO.I.Menu)+'</button>':'')+'</div></div>'+
      '<div class="wrap">'+roBanner()+(!readOnly&&!canEdit(c)?'<div class="ro">🔒 Fiche d\'un autre joueur : lecture seule.</div>':'')+(!readOnly&&!c.ownerId&&myId?'<div class="ro" style="border-color:var(--acc);color:var(--acc);background:#1f3326">Cette fiche n\'a pas encore de propriétaire. <button class="btn sm" data-act="mine" style="margin-left:6px">C\'est mon perso</button></div>':'')+'<div id="pane">'+(__NEO__&&state.tab==="id"&&!(state.neoEdit||{}).id?neoHero(c)+NEOV._racc(c):'')+pane(c)+'</div></div>'+
      '<nav class="tabs'+(__NEO__?' nbar':'')+'"><div class="in">'+(__NEO__?TABS.filter(t=>NEO.NEO_BAR.includes(t[0])).sort((a,b)=>NEO.NEO_BAR.indexOf(a[0])-NEO.NEO_BAR.indexOf(b[0])).map(t=>[t[0],NEO.NEO_TAB_LAB[t[0]]||t[1],t[2]]):TABS).map(t=>'<button data-tab="'+t[0]+'" class="'+(state.tab===t[0]?"on"+(state._ptab!==state.tab?" pop":""):"")+'"><b>'+t[2]+'</b>'+t[1]+'</button>').join("")+'</div></nav>';
    derive();lockRO();state._ptab=state.tab;state._phome=state.home;return}
  const title={accueil:"<i class=kic></i> JDR Fable",persos:"<i class=kic></i> Persos",combat:"<i class=kic></i> Combat",mj:"<i class=\"kic kmj\"></i> Vue MJ",biblio:"<i class=\"kic kbib\"></i> Grimoire",cartes:"🗺️ Cartes",commun:"💰 Inventaire commun",planning:"<i class=\"kic kplan\"></i> Planning",journal:"📖 Journal",messages:"<i class=\"kic kmsg\"></i> Messages",param:"⚙ Paramètres"}[state.home];
  app.innerHTML='<div class="top"><div class="wrap"><h1>'+title+'</h1><span class="status" id="st">'+esc(saveStatus)+'</span>'+(state.home==="persos"?(estMJ()?'<button class="ico" data-act="io" title="Sauvegarde des fiches (MJ)">⇅</button>':'')+'<button class="ico" data-act="logout" title="Se déconnecter">⎋</button>':'')+'</div></div>'+
    '<div class="wrap">'+roBanner()+'<div id="hpane">'+homePane()+'</div></div>'+
    barHTML();
  lockRO();if(state.home==="combat")derive();
  state._ptab=state.tab;state._phome=state.home;majBadges();
  const ml=document.getElementById("msglist");if(ml)ml.scrollTop=ml.scrollHeight;
}
function lockRO(){if(state.view==="sheet"&&!canEdit(cur())){app.querySelectorAll("#pane input,#pane select,#pane textarea,#pane button:not([data-tab])").forEach(e=>e.disabled=true);return}if(!readOnly)return;app.querySelectorAll("#pane input,#pane select,#pane textarea,#hpane input,#hpane select,#hpane textarea").forEach(e=>{if(!["bibq","bibniv","bibcls","capcl","capsous","capniv"].includes(e.id))e.disabled=true})}

function nextAllDate(){const pl=G.planning.joueurs.filter(Boolean);if(!pl.length)return null;
  return [...S.sessions.values()].filter(s=>s.date&&s.date>=today()&&pl.every(p=>(s.dispo||{})[p]==="oui")).sort((a,b)=>a.date.localeCompare(b.date))[0]||null}

// ---------- Thème Nuit & Or : fond illustré par onglet ----------
const FONDS={param:"visuels",accueil:"accueil",persos:"joueurs",combat:"combat",mj:"visuels",biblio:"grimoire",cartes:"accueil",commun:"inventaire",planning:"joueurs",journal:"envois",messages:"envois"};
const FONDS_FICHE={combat:"combat",sorts:"grimoire",inv:"inventaire"};
function setFond(){
  const f=state.view==="sheet"?(FONDS_FICHE[state.tab]||"joueurs"):(FONDS[state.home]||"accueil");
  const b=document.body;[...b.classList].forEach(k=>{if(k.indexOf("fd-")===0)b.classList.remove(k)});
  b.classList.add("fd","fd-"+f);
  if(state.view==="sheet"){const c=cur();if(c&&myId&&c.ownerId===myId)try{localStorage.setItem("fj_monperso",c.id)}catch(e){}}b.classList.toggle("at-home",state.view==="home"&&state.home==="accueil");
  // bouton 🎲 seulement en combat : écran Combat et onglet Combat de la fiche
  b.classList.toggle("avec-des",state.view==="sheet"?state.tab==="combat":state.home==="combat");
}
const MENU=[["combat","Combat","Lance un combat, gère les tours","img/menu/combat.webp"],
  ["persos","Persos","Fiches, PV et stats du groupe","img/menu/joueurs.webp"],
  ["mj","Vue MJ","Tout le groupe d'un seul regard","img/emb/hd/mj.webp"],
  ["biblio","Grimoire","Sorts et capacités","img/menu/grimoire.webp"],
  ["commun","Inventaire commun","Le butin et la bourse du groupe","img/menu/inventaire.webp"],
  ["cartes","Cartes","Monde, villes, donjons","img/menu/accueil.webp"],
  ["planning","Planning","Les prochaines sessions","img/emb/planning.webp"],
  ["journal","Journal","Résumés, PNJ, quêtes","img/menu/notes.webp"]];
const neoHero=__NEO__?function(c){return NEO.heroHTML(c,{esc,num,level,mod,carE,defMode,resPct,classesTxt:x=>x.classes.filter(k=>k.nom).map(k=>k.nom).join(" · "),dv:dvPool(c)})}:null;
const accueilPaneNeo=__NEO__?function(){
  const mine=persos().filter(c=>c.ownerId===myId&&!c.retire);let last=null;try{last=localStorage.getItem("fj_monperso")}catch(e){}
  const c=mine.find(x=>x.id===last)||mine[0];
  return '<div class="nacc-top"><button class="ico nmenu-b" data-act="neomenu" title="Menu">'+NEO.ico(NEO.I.Menu)+'</button><img class="nacc-logo" src="img/menu/titre-accueil.webp" alt="JDR Fable"></div><p class="nacc-sub">Ton assistant de jeu de rôle</p>'+
    (c?'<button class="nhero-btn" data-act="monperso">'+neoHero(c)+'</button>':'<div class="card nvide">Ouvre ta fiche dans <b>Persos</b> et touche « C\'est mon perso » pour voir ton résumé ici.</div>')+
    '<div class="card nmenu">'+MENU.map(([k,t,st,img])=>'<button class="nm-it" data-htab="'+k+'"><span class="nm-ic"><img src="'+img+'" alt=""></span><span class="nm-tx"><b>'+t+'</b><small>'+st+'</small></span>'+NEO.chevron()+'</button>').join("")+'</div>'+
    '<div class="acc-pied"><button class="btn sm" data-htab="param">⚙ Paramètres</button>'+(estMJ()?'<button class="btn sm" data-act="io">⇅ Sauvegarde (MJ)</button>':'')+'<button class="btn sm" data-act="logout">⎋ Se déconnecter</button></div>';
}:null;
function accueilPane(){
  if(__NEO__)return accueilPaneNeo();
  const an=state._phome!=="accueil"?" anim":"";return '<div class="acc-hero'+an+'"><img class="acc-logo" src="img/menu/titre-accueil.webp" alt="JDR Fable"><p class="acc-sub">Ton assistant de jeu de rôle</p><div class="orn"><i></i><b></b><i></i></div></div>'+
    '<div class="acc-menu'+(state._phome!=="accueil"||state.view!=="home"?" anim":"")+'">'+MENU.map(([k,t,st,img])=>'<button class="cart" data-htab="'+k+'"><span class="cart-ic"><img src="'+img+'" alt=""></span><span class="cart-tx"><b>'+t+'</b><small>'+st+'</small></span><span class="cart-ch">›</span></button>').join("")+'</div>'+
    '<div class="acc-pied">'+(estMJ()?'<button class="btn sm" data-act="io">⇅ Sauvegarde (MJ)</button>':'')+'<button class="btn sm" data-act="logout">⎋ Se déconnecter</button></div>';
}
// ---------- Temps réel : relance la connexion quand l'appli revient au premier plan ----------
// Sur téléphone, Android coupe la connexion de l'appli en arrière-plan ; sans ça, les nouveautés
// (messages, combat…) n'arrivaient qu'après une actualisation.
function reveilTempsReel(db){
  let dernier=0,enCours=false;
  const relancer=()=>{if(document.hidden||enCours)return;const t=Date.now();if(t-dernier<4000)return;dernier=t;enCours=true;
    disableNetwork(db).then(()=>enableNetwork(db)).catch(()=>{}).finally(()=>{enCours=false;softRender()})};
  document.addEventListener("visibilitychange",relancer);
  window.addEventListener("focus",relancer);
  window.addEventListener("online",relancer);
  try{const C=window.Capacitor;if(C&&C.Plugins&&C.Plugins.App)C.Plugins.App.addListener("resume",relancer)}catch(e){}
  // filet de sécurité : si l'appli reste ouverte longtemps, on vérifie la connexion toutes les 2 minutes
  setInterval(()=>{if(!document.hidden&&Date.now()-dernier>120000)relancer()},30000);
}
// ---------- Messagerie interne : MJ <-> joueurs, joueurs <-> joueurs si le MJ l'autorise ----------
let MJ=null,MSG_BLOQ=[],PURGE=0,msgErr="";const MSGS=new Map();
// Ancienne discussion « Guilde » (tout le groupe) : retirée ; le MJ efface ses anciens messages
const GCONV="guilde";
// Petits groupes du MJ : roles/groupes = {g:{id:{nom,membres:[uid],cree}}} ; disparaissent quand le MJ les dissout
let GROUPES={},GROUPES_OK=false;
const gConv=g=>"g_"+g;
const estMembreG=g=>!!(GROUPES[g]&&Array.isArray(GROUPES[g].membres)&&GROUPES[g].membres.includes(myId));
const peutEffacer=m=>m.conv===GCONV?(m.de===myId||estMJ()):(Array.isArray(m.p)&&m.p.includes(myId));
const convId=(a,b)=>[a,b].sort().join("_");
const nomU=u=>u===myId?"Toi":(USERS.get(u)||"Joueur");
const estMJ=()=>!!myId&&MJ===myId;
function luMap(){try{return JSON.parse(localStorage.getItem("fj_lu_"+myId)||"{}")}catch(e){return{}}}
function marquerLu(cv){const m=luMap();m[cv]=Date.now();try{localStorage.setItem("fj_lu_"+myId,JSON.stringify(m))}catch(e){}}
function nonLus(cv){const lu=luMap();let n=0;MSGS.forEach(m=>{if((m.conv===GCONV?false:m.groupe?m.de!==myId&&estMembreG(m.groupe):m.a===myId)&&(!cv||m.conv===cv)&&m.ts>(lu[m.conv]||0))n++});return n}
function peutEcrire(u){if(!myId||!u||u===myId)return false;if(estMJ()||u===MJ)return true;return !MSG_BLOQ.includes(convId(myId,u))}
function subscribeMsg(db){
  fs.onSnapshot(fs.doc(db,"roles","mj"),x=>{MJ=x.exists()?x.data().uid:null;majMsg(true)},()=>{});
  fs.onSnapshot(fs.doc(db,"roles","messagerie"),x=>{const d=x.exists()?x.data():{};MSG_BLOQ=Array.isArray(d.bloques)?d.bloques:[];PURGE=+d.purge||0;purger();majMsg(true)},()=>{});
  fs.onSnapshot(fs.doc(db,"roles","groupes"),x=>{const d=x.exists()?x.data():{};GROUPES=d.g&&typeof d.g==="object"?d.g:{};GROUPES_OK=true;purger();majMsg(true)},()=>{});
  const ecoute=q=>{let first=true;
    fs.onSnapshot(q,snap=>{
      msgErr="";let neuf=null;
      snap.docChanges().forEach(x=>{if(x.type==="removed"){MSGS.delete(x.doc.id);return}const m=Object.assign({id:x.doc.id},x.doc.data());if(x.type==="added"&&!first&&m.de!==myId)neuf=m;MSGS.set(x.doc.id,m)});
      first=false;purger();if(neuf&&(neuf.ts||0)<=PURGE)neuf=null;if(neuf&&(neuf.conv===GCONV||(neuf.groupe&&!estMembreG(neuf.groupe))))neuf=null;
      if(neuf&&!(state.view==="home"&&state.home==="messages"&&state.msgConv===neuf.conv)){toastMsg(neuf);try{navigator.vibrate&&navigator.vibrate([0,60,40,60])}catch(e){}}
      majMsg();
    },e=>{msgErr=e&&e.code==="permission-denied"?"regles":"reseau";majMsg(true)});};
  ecoute(fs.query(fs.collection(db,"messages"),fs.where("p","array-contains",myId)));
  ecoute(fs.query(fs.collection(db,"messages"),fs.where("conv","==",GCONV)));
}
// Fin de campagne : tout message antérieur à la date de purge disparaît, et chacun supprime ceux de ses discussions
function purger(){
  // ancienne discussion de guilde : le MJ l'efface ; groupes dissous : chacun efface ce qu'il en avait
  MSGS.forEach((m,id)=>{const vieux=m.conv===GCONV&&MJ&&estMJ(),dissous=m.groupe&&GROUPES_OK&&!GROUPES[m.groupe];
    if(vieux||dissous){MSGS.delete(id);if(remote&&peutEffacer(m))fs.deleteDoc(fs.doc(remote.db,"messages",id)).catch(()=>{})}});
  if(state.msgG&&GROUPES_OK&&!estMembreG(state.msgG)){state.msgG=null;state.msgConv=null}
  if(!PURGE)return;
  MSGS.forEach((m,id)=>{if((m.ts||0)<=PURGE){MSGS.delete(id);if(remote&&peutEffacer(m))fs.deleteDoc(fs.doc(remote.db,"messages",id)).catch(()=>{})}});
  if(state.msgConv&&!state.msgG&&![...MSGS.values()].some(m=>m.conv===state.msgConv)&&!peutEcrire(state.msgAvec)){state.msgConv=null;state.msgAvec=null}
}
function confirmer(titre,texte,label,fn){
  const m=modal('<h2>'+titre+'</h2><div class="hint" style="margin-bottom:12px">'+texte+'</div><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn bad" data-ok>'+label+'</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelector("[data-ok]").onclick=()=>{m.remove();fn()};
}
function effacerConv(cv){
  if(!remote)return;const ids=[...MSGS.values()].filter(m=>m.conv===cv).map(m=>m.id);if(!ids.length)return;
  const b=fs.writeBatch(remote.db);ids.forEach(id=>b.delete(fs.doc(remote.db,"messages",id)));
  const sauve=ids.map(id=>MSGS.get(id));ids.forEach(id=>MSGS.delete(id));render();
  b.commit().then(()=>toast("🗑️ Discussion effacée")).catch(e=>{sauve.forEach(m=>MSGS.set(m.id,m));render();toast(e&&e.code==="permission-denied"?"Effacement refusé : recolle les nouvelles règles Firebase":"Effacement impossible, vérifie ta connexion")});
}
function finCampagne(){
  if(!remote||!estMJ())return;
  fs.setDoc(fs.doc(remote.db,"roles","groupes"),{g:{}}).catch(()=>{});
  fs.setDoc(fs.doc(remote.db,"roles","messagerie"),{bloques:[],purge:Date.now()}).then(()=>toast("🧹 Messagerie effacée pour tout le groupe")).catch(()=>toast("Effacement impossible, vérifie ta connexion"));
}
function majMsg(full){
  const l=document.getElementById("msglist");
  if(l&&state.msgConv&&!full){marquerLu(state.msgConv);l.innerHTML=bullesHTML(state.msgConv);l.scrollTop=l.scrollHeight;majBadges();return}
  softRender();majBadges();
}
function majBadges(){
  if(!myId)return;const n=nonLus();
  document.querySelectorAll('[data-htab="messages"] .bdg').forEach(b=>b.remove());
  if(n)document.querySelectorAll('[data-htab="messages"]').forEach(b=>{const i=document.createElement("i");i.className="bdg";i.textContent=n>9?"9+":String(n);const ch=b.querySelector(".cart-ch");if(ch)b.insertBefore(i,ch);else b.appendChild(i)});
}
function bullesHTML(cv){
  const ms=[...MSGS.values()].filter(m=>m.conv===cv).sort((a,b)=>a.ts-b.ts);
  if(!ms.length)return '<div class="msg-vide">Aucun message pour l\'instant. Écris le premier !</div>';
  let last="";
  return ms.map(m=>{const d=new Date(m.ts||0);const j=d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});const sep=j!==last?'<div class="msg-jour">'+esc(j)+'</div>':'';last=j;
    return sep+'<div class="bulle'+(m.de===myId?" moi":"")+(m.annonce?" ann":"")+(m.secret?" sec":"")+'">'+(m.groupe&&m.de!==myId?'<div class="b-aut">'+esc(nomU(m.de))+tagMJ(m.de)+'</div>':'')+(m.annonce?'<div class="b-lab">📢 Annonce au groupe</div>':m.secret?'<div class="b-lab">✉️ Message secret</div>':'')+'<div class="bt">'+esc(m.texte).replace(/\n/g,"<br>")+'</div><div class="bh">'+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+'</div></div>'}).join("");
}
const avMini=u=>'<span class="av-mini'+(u===MJ?" mj":"")+'">'+esc(nomU(u).charAt(0).toUpperCase())+'</span>';
const tagMJ=u=>u===MJ?' <span class="tag tag-mj">MJ</span>':'';
function messagesPane(){
  if(!myId)return '<div class="card">Connecte-toi pour utiliser la messagerie.</div>';
  let h=msgErr==="regles"?'<div class="ro">⚠️ La messagerie est bloquée par Firebase : il faut coller le nouveau fichier <b>firestore.rules</b> dans Firestore &gt; Règles, puis Publier.</div>':'';
  if(state.msgG&&GROUPES[state.msgG]){const g=GROUPES[state.msgG],ok=estMembreG(state.msgG);marquerLu(state.msgConv);
    return h+'<div class="card msg-conv"><div class="msg-tete"><button class="ico" data-act="msgback" title="Retour">‹</button><span class="av-mini gu">⚔</span><span class="g-tt"><b>'+esc(g.nom||"Groupe")+'</b><small>'+esc((g.membres||[]).map(nomU).join(", "))+'</small></span>'+
      (estMJ()?'<button class="ico" data-act="gedit" data-g="'+esc(state.msgG)+'" title="Modifier le groupe">✏️</button>':'')+([...MSGS.values()].some(m=>m.conv===state.msgConv)?'<button class="ico msg-del" data-act="msgeffacer" title="Effacer la discussion">🗑️</button>':'')+'</div>'+
      '<div id="msglist" class="msg-list">'+bullesHTML(state.msgConv)+'</div>'+
      (ok?'<div class="msg-saisie"><textarea id="msgtxt" rows="1" maxlength="2000" placeholder="Message au groupe…"></textarea><button class="btn pri" data-act="msgsend">Envoyer</button></div>'
         :'<div class="hint" style="text-align:center;margin-top:10px">Tu ne fais plus partie de ce groupe.</div>')+'</div>';}
  if(state.msgConv){const u=state.msgAvec,ok=peutEcrire(u);marquerLu(state.msgConv);
    return h+'<div class="card msg-conv"><div class="msg-tete"><button class="ico" data-act="msgback" title="Retour">‹</button>'+avMini(u)+'<b>'+esc(nomU(u))+tagMJ(u)+'</b>'+([...MSGS.values()].some(m=>m.conv===state.msgConv)?'<button class="ico msg-del" data-act="msgeffacer" title="Effacer cette discussion">🗑️</button>':'')+'</div>'+
      '<div id="msglist" class="msg-list">'+bullesHTML(state.msgConv)+'</div>'+
      (ok?'<div class="msg-saisie"><textarea id="msgtxt" rows="1" maxlength="2000" placeholder="Ton message…"></textarea><button class="btn pri" data-act="msgsend">Envoyer</button></div>'
         :'<div class="hint" style="text-align:center;margin-top:10px">Le MJ a fermé la discussion entre vous deux.</div>')+'</div>';}
  if(!MJ)h+='<div class="card"><h3>Maître du jeu</h3><div class="hint" style="margin:-4px 0 10px">Aucun MJ n\'est désigné. Le MJ peut écrire à tout le monde, créer des petits groupes et bloquer une discussion entre deux joueurs.</div><button class="btn pri" data-act="msgjemj" style="width:100%">🎲 C\'est moi le MJ</button></div>';
  h+=annoncesHTML();
  const der=u=>{const cv=convId(myId,u);let d=null;MSGS.forEach(m=>{if(m.conv===cv&&(!d||m.ts>d.ts))d=m});return d};
  const cs=[...USERS.keys()].filter(u=>u!==myId&&(peutEcrire(u)||der(u)))
    .sort((a,b)=>(b===MJ)-(a===MJ)||((der(b)||{}).ts||0)-((der(a)||{}).ts||0)||nomU(a).localeCompare(nomU(b)));
  h+=groupesHTML();
  h+='<div class="card"><h3>Discussions</h3>'+(cs.length?cs.map(u=>{const d=der(u),n=nonLus(convId(myId,u));
    return '<button class="msg-ct'+(n?" nl":"")+'" data-act="msgopen" data-u="'+esc(u)+'">'+avMini(u)+'<span class="msg-ci"><b>'+esc(nomU(u))+tagMJ(u)+'</b><small>'+(d?(d.de===myId?"Toi : ":"")+esc(String(d.texte||"").slice(0,70)):"Nouvelle discussion")+'</small></span>'+(n?'<i class="bdg">'+n+'</i>':'<span class="cart-ch">›</span>')+'</button>'}).join("")
    :'<div class="hint">'+(MJ?"Personne d\'autre dans le groupe pour l\'instant.":"Dès qu\'un MJ est désigné, tu pourras lui écrire.")+'</div>')+'</div>';
  if(estMJ()){const js=[...USERS.keys()].filter(u=>u!==MJ).sort((a,b)=>nomU(a).localeCompare(nomU(b)));const pr=[];
    for(let i=0;i<js.length;i++)for(let j=i+1;j<js.length;j++)pr.push([js[i],js[j]]);
    h+=groupesMJHTML()+'<div class="card"><h3>Discussions privées</h3><div class="hint" style="margin:-4px 0 10px">Tous les joueurs peuvent s\'écrire en privé, et toujours écrire au MJ. Décoche un duo pour bloquer leur discussion. Leurs messages restent privés, même pour toi.</div>'+
      (pr.length?pr.map(([a,b])=>{const k=convId(a,b);return '<label class="msg-perm"><input type="checkbox" data-msgperm="'+esc(k)+'"'+(MSG_BLOQ.includes(k)?"":" checked")+'><span>'+esc(nomU(a))+' <i>↔</i> '+esc(nomU(b))+(MSG_BLOQ.includes(k)?' <em class="bloq">bloqué</em>':'')+'</span></label>'}).join(""):'<div class="hint">Il faut au moins deux joueurs dans le groupe.</div>')+
      '<button class="btn sm" data-act="msgpasser" style="margin-top:12px">Passer le rôle de MJ à quelqu\'un d\'autre</button></div>'+
      '<div class="card fin-camp"><h3>Fin de campagne</h3><div class="hint" style="margin:-4px 0 10px">Efface tous les messages (discussions privées, petits groupes, annonces, messages secrets), dissout les groupes et débloque toutes les discussions. C\'est définitif.</div><button class="btn bad" data-act="fincampagne" style="width:100%">🧹 Effacer toute la messagerie</button></div>';}
  return h;
}
function msgDoc(u,txt,extra){return Object.assign({de:myId,a:u,p:[myId,u],conv:convId(myId,u),texte:String(txt).slice(0,2000),ts:Date.now()},extra||{})}
const msgErrTxt=e=>e&&e.code==="permission-denied"?"Message refusé (discussion fermée ou règles Firebase à mettre à jour)":"Message non envoyé, vérifie ta connexion";
function envoyerA(u,txt,extra){
  if(!remote||!txt||!peutEcrire(u))return Promise.reject({code:"permission-denied"});
  const id=uid(),m=msgDoc(u,txt,extra);MSGS.set(id,Object.assign({id},m));majMsg();
  return fs.setDoc(fs.doc(remote.db,"messages",id),m).catch(e=>{MSGS.delete(id);majMsg();throw e});
}
function envoyerG(gid,txt){
  if(!remote||!txt||!estMembreG(gid))return Promise.reject({code:"permission-denied"});
  const p=[...new Set(GROUPES[gid].membres)];
  const id=uid(),m={de:myId,groupe:gid,p,conv:gConv(gid),texte:String(txt).slice(0,2000),ts:Date.now()};MSGS.set(id,Object.assign({id},m));majMsg();
  return fs.setDoc(fs.doc(remote.db,"messages",id),m).catch(e=>{MSGS.delete(id);majMsg();throw e});
}
function envoyerMsg(){
  const t=document.getElementById("msgtxt");if(!t)return;const txt=t.value.trim();if(!txt)return;
  t.value="";t.style.height="";(state.msgG?envoyerG(state.msgG,txt):envoyerA(state.msgAvec,txt)).catch(e=>toast(msgErrTxt(e)));t.focus();
}
function ouvrirGroupe(g){state.view="home";state.home="messages";state.msgAvec=null;state.msgG=g;state.msgConv=gConv(g);render();window.scrollTo(0,0)}
function groupesHTML(){
  const mes=Object.keys(GROUPES).filter(estMembreG);if(!mes.length)return "";
  const der=g=>{let d=null;MSGS.forEach(m=>{if(m.conv===gConv(g)&&(!d||m.ts>d.ts))d=m});return d};
  mes.sort((a,b)=>((der(b)||{}).ts||GROUPES[b].cree||0)-((der(a)||{}).ts||GROUPES[a].cree||0));
  return '<div class="card groupes"><h3>Groupes</h3>'+mes.map(g=>{const d=der(g),n=nonLus(gConv(g));
    return '<button class="msg-ct'+(n?" nl":"")+'" data-act="gopen" data-g="'+esc(g)+'"><span class="av-mini gu">⚔</span><span class="msg-ci"><b>'+esc(GROUPES[g].nom||"Groupe")+'</b><small>'+(d?esc(d.de===myId?"Toi":nomU(d.de))+" : "+esc(String(d.texte||"").slice(0,70)):esc((GROUPES[g].membres||[]).map(nomU).join(", ")))+'</small></span>'+(n?'<i class="bdg">'+n+'</i>':'<span class="cart-ch">›</span>')+'</button>'}).join("")+'</div>';
}
function groupesMJHTML(){
  const ids=Object.keys(GROUPES).sort((a,b)=>(GROUPES[b].cree||0)-(GROUPES[a].cree||0));
  return '<div class="card groupes"><h3>Petits groupes</h3><div class="hint" style="margin:-4px 0 10px">Crée une discussion pour quelques joueurs (une équipe séparée, un secret à plusieurs…). Le groupe et ses messages disparaissent quand tu le dissous.</div>'+
    (ids.length?ids.map(g=>{const G_=GROUPES[g];return '<div class="g-it"><span class="av-mini gu">⚔</span><span class="msg-ci"><b>'+esc(G_.nom||"Groupe")+'</b><small>'+esc((G_.membres||[]).map(nomU).join(", "))+'</small></span><button class="ico" data-act="gedit" data-g="'+esc(g)+'" title="Modifier">✏️</button><button class="btn sm bad" data-act="gdissoudre" data-g="'+esc(g)+'">Dissoudre</button></div>'}).join(""):'<div class="hint">Aucun groupe en cours.</div>')+
    '<button class="btn pri sm" data-act="gnew" style="margin-top:12px">+ Créer un groupe</button></div>';
}
function sauverGroupes(g,ok){
  return fs.setDoc(fs.doc(remote.db,"roles","groupes"),{g}).then(ok).catch(e=>toast(e&&e.code==="permission-denied"?"Refusé : colle les nouvelles règles Firebase":"Non enregistré, vérifie ta connexion"));
}
function editGroupe(gid){
  if(!estMJ()||!remote)return;const G_=gid?GROUPES[gid]:null;const mb=new Set(G_?G_.membres:[myId]);
  const us=[...USERS.keys()].sort((a,b)=>(b===MJ)-(a===MJ)||nomU(a).localeCompare(nomU(b)));
  const m=modal('<h2>'+(G_?"Modifier le groupe":"Nouveau groupe")+'</h2><input id="gnom" maxlength="40" placeholder="Nom (ex. Équipe des Canaux)" value="'+esc(G_?G_.nom:"")+'" style="width:100%;margin-bottom:10px">'+
    '<div class="hint" style="margin-bottom:4px">Membres</div>'+us.map(u=>'<label class="msg-perm"><input type="checkbox" data-gm="'+esc(u)+'"'+(mb.has(u)?" checked":"")+'><span>'+esc(u===myId?(USERS.get(u)||"Toi")+" (toi)":nomU(u))+tagMJ(u)+'</span></label>').join("")+
    (G_?'<div class="hint" style="margin-top:8px">Un joueur ajouté voit les messages à partir de son arrivée. Un joueur retiré ne peut plus écrire.</div>':'')+
    '<div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>'+(G_?"Enregistrer":"Créer")+'</button></div>');
  setTimeout(()=>{const i=m.querySelector("#gnom");if(i&&!G_)i.focus()},50);
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelector("[data-ok]").onclick=()=>{const nom=m.querySelector("#gnom").value.trim();const membres=[...m.querySelectorAll("[data-gm]:checked")].map(x=>x.dataset.gm);
    if(!nom){toast("Donne un nom au groupe");return}if(membres.length<2){toast("Il faut au moins deux membres");return}
    const g=Object.assign({},GROUPES);const id=gid||uid();g[id]={nom,membres,cree:G_&&G_.cree||Date.now()};sauverGroupes(g,()=>{m.remove();toast(G_?"Groupe modifié":"⚔️ Groupe « "+nom+" » créé")})};
}
function ouvrirConv(u){state.view="home";state.home="messages";state.msgG=null;state.msgAvec=u;state.msgConv=convId(myId,u);render();window.scrollTo(0,0)}
function toastMsg(m){
  document.querySelectorAll(".toast-msg").forEach(x=>x.remove());
  const d=document.createElement("button");d.className="toast-msg";
  const gu=!!m.groupe,gn=gu&&GROUPES[m.groupe]?GROUPES[m.groupe].nom:"Groupe";
  d.innerHTML='<span class="tm-ic">'+(m.annonce?"📢":gu?"⚔️":"✉️")+'</span><span class="tm-tx"><b>'+esc(nomU(m.de))+(m.annonce?" · Annonce":gu?" · "+esc(gn):"")+'</b>'+esc(String(m.texte||"").slice(0,90))+'<small>Toucher pour ouvrir</small></span>';
  d.onclick=()=>{d.remove();gu?ouvrirGroupe(m.groupe):ouvrirConv(m.de)};document.body.appendChild(d);setTimeout(()=>d.remove(),6000);
}
function envoyerAnnonce(){
  const t=document.getElementById("annoncetxt");if(!t||!remote||!estMJ())return;const txt=t.value.trim();if(!txt)return;
  const dest=[...USERS.keys()].filter(u=>u!==myId);if(!dest.length){toast("Personne dans le groupe pour l'instant");return}
  const grp=uid(),b=fs.writeBatch(remote.db),ids=[];
  dest.forEach(u=>{const id=uid(),m=msgDoc(u,txt,{annonce:true,grp});ids.push(id);MSGS.set(id,Object.assign({id},m));b.set(fs.doc(remote.db,"messages",id),m)});
  t.value="";majMsg(true);
  b.commit().then(()=>toast("📢 Annonce envoyée à "+dest.length+" joueur"+(dest.length>1?"s":""))).catch(e=>{ids.forEach(i=>MSGS.delete(i));majMsg(true);toast(msgErrTxt(e))});
}
function annoncesHTML(){
  const vu=new Set(),L=[];
  [...MSGS.values()].filter(m=>m.annonce&&(m.a===myId||m.de===myId)).sort((a,b)=>b.ts-a.ts).forEach(m=>{const k=m.grp||m.id;if(vu.has(k))return;vu.add(k);L.push(m)});
  const mj=estMJ();if(!mj&&!L.length)return "";
  return '<div class="card annonces"><h3>📢 Annonces</h3>'+
    (mj?'<div class="msg-saisie ann"><textarea id="annoncetxt" rows="2" maxlength="2000" placeholder="Un message pour tout le groupe…"></textarea><button class="btn pri" data-act="annonce">Envoyer à tous</button></div>':'')+
    L.slice(0,3).map(m=>{const d=new Date(m.ts||0);return '<div class="ann-it"><div class="ann-h"><b>'+esc(m.de===myId?"Toi":nomU(m.de))+'</b><span>'+d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+' · '+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+'</span></div><div class="ann-t">'+esc(m.texte).replace(/\n/g,"<br>")+'</div></div>'}).join("")+
    (mj&&!L.length?'<div class="hint">Aucune annonce envoyée pour l\'instant.</div>':'')+'</div>';
}
function msgSecret(u,nom){
  const m=modal('<h2>✉️ Message secret</h2><div class="hint" style="margin-bottom:8px">Pour '+esc(nom||nomU(u))+' ('+esc(nomU(u))+'). Personne d\'autre ne le verra.</div><textarea id="secrettxt" rows="4" maxlength="2000" placeholder="Tu sens une présence derrière toi…" style="width:100%"></textarea><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-go>Envoyer</button></div>');
  const ta=m.querySelector("#secrettxt");setTimeout(()=>ta.focus(),50);
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelector("[data-go]").onclick=()=>{const txt=ta.value.trim();if(!txt)return;m.remove();envoyerA(u,txt,{secret:true}).then(()=>toast("✉️ Message secret envoyé")).catch(e=>toast(msgErrTxt(e)))};
}
function barHTML(){
  const ic=k=>(HTABS.find(t=>t[0]===k)||[])[2]||"";const live=!!(G.combat&&G.combat.actif);
  const it=[["accueil","Accueil",ic("accueil")],estMJ()?["mj","Vue MJ",ic("mj")]:["persos","Mon perso",ic("persos"),"monperso"],
    ["combat","Combat",ic("combat"),"","mid"+(live?" live":"")],["biblio","Grimoire",ic("biblio")],["messages","Messages",ic("messages")]];
  return '<nav class="tabs bar5"><div class="in">'+it.map(([k,l,i,act,cl])=>{const on=state.home===k;
    return '<button '+(act?'data-act="'+act+'"':'data-htab="'+k+'"')+' class="'+[cl||"",on?"on"+(state._phome!==state.home?" pop":""):""].join(" ").trim()+'"><b>'+i+'</b>'+l+(k==="combat"&&live?'<em class="live-dot"></em>':'')+'</button>'}).join("")+'</div></nav>';
}
function msgAct(a,d){
  if(__NEO__){
    if(a==="neoedit"){state.neoEdit=state.neoEdit||{};state.neoEdit[d.v]=!state.neoEdit[d.v];render();window.scrollTo(0,0);return true}
    if(a==="neopill"){state[d.k]=d.v;rerenderPane();return true}
    if(a==="neoinv"){state.nInv=d.v;state.nInvCat=d.cat||"";rerenderPane();window.scrollTo(0,0);return true}
    if(a==="neoinvcat"){state.nInvCat=d.v;rerenderPane();return true}
    if(a==="neojour"){const c=cur();if(c&&(canEdit(c)||num(d.i)>=0))neoJourModal(c,num(d.i));return true}
    if(a==="neomenu"){neoMenu();return true}
    if(a==="neogo"){if(d.v==="des"){plateauDes();return true}const id=state.cbPerso;if(!S.persos.get(id))return true;state.cur=id;state.view="sheet";state.tab=d.v;render();window.scrollTo(0,0);return true}
  }
  if(a==="gnew"){editGroupe(null);return true}
  if(a==="gedit"){editGroupe(d.g);return true}
  if(a==="gdissoudre"){const G_=GROUPES[d.g];if(!G_||!estMJ())return true;confirmer("Dissoudre « "+esc(G_.nom)+" » ?","Le groupe et toute sa discussion disparaissent pour tous ses membres. C'est définitif.","Dissoudre",()=>{const g=Object.assign({},GROUPES);delete g[d.g];
    const ids=[...MSGS.values()].filter(m=>m.groupe===d.g).map(m=>m.id);if(ids.length&&remote){const b=fs.writeBatch(remote.db);ids.forEach(id=>{b.delete(fs.doc(remote.db,"messages",id));MSGS.delete(id)});b.commit().catch(()=>{})}
    if(state.msgG===d.g){state.msgG=null;state.msgConv=null}sauverGroupes(g,()=>toast("Groupe dissous"))});return true}
  if(a==="gopen"){state.msgAvec=null;state.msgG=d.g;state.msgConv=gConv(d.g);render();setTimeout(()=>{const t=document.getElementById("msgtxt");if(t&&matchMedia("(min-width:900px)").matches)t.focus()},50);return true}
  if(a==="msgopen"){state.msgG=null;state.msgAvec=d.u;state.msgConv=convId(myId,d.u);render();setTimeout(()=>{const t=document.getElementById("msgtxt");if(t&&matchMedia("(min-width:900px)").matches)t.focus()},50);return true}
  if(a==="msgback"){state.msgConv=null;state.msgAvec=null;state.msgG=null;render();return true}
  if(a==="msgsend"){envoyerMsg();return true}
  if(a==="annonce"){envoyerAnnonce();return true}
  if(a==="msgeffacer"&&state.msgG){const cv=state.msgConv,g=GROUPES[state.msgG]||{};confirmer("Effacer cette discussion ?","Tous les messages du groupe "+esc(g.nom||"")+" seront supprimés, pour toi <b>et</b> pour tous ses membres. C'est définitif.","Effacer",()=>effacerConv(cv));return true}
  if(a==="msgeffacer"){const cv=state.msgConv,u=state.msgAvec;confirmer("Effacer cette discussion ?","Tous les messages avec "+esc(nomU(u))+" seront supprimés, pour toi <b>et</b> pour "+esc(nomU(u))+". C'est définitif.","Effacer",()=>effacerConv(cv));return true}
  if(a==="fincampagne"){confirmer("🧹 Effacer toute la messagerie ?","Tous les messages de <b>tout le groupe</b> vont disparaître : discussions, guilde, annonces, messages secrets. Les autorisations entre joueurs seront remises à zéro. C'est définitif.","Tout effacer",finCampagne);return true}
  if(a==="msgsecret"){msgSecret(d.u,d.nom);return true}
  if(a==="monperso"){const mine=persos().filter(c=>c.ownerId===myId&&!c.retire);let last=null;try{last=localStorage.getItem("fj_monperso")}catch(e){}
    const c=mine.find(x=>x.id===last)||mine[0];
    if(!c){state.view="home";state.home="persos";render();toast("Ouvre ta fiche et touche « C'est mon perso »");return true}
    state.cur=c.id;state.view="sheet";state.tab=state.tab||"id";render();window.scrollTo(0,0);return true}
  if(a==="msgjemj"){if(!remote)return true;fs.setDoc(fs.doc(remote.db,"roles","mj"),{uid:myId,nom:(me&&me.nom)||""}).then(()=>toast("Tu es le MJ 🎲")).catch(()=>toast("Impossible : un MJ est peut-être déjà désigné"));return true}
  if(a==="msgpasser"){const js=[...USERS.keys()].filter(u=>u!==myId);
    const m=modal('<h2>Nouveau MJ</h2><div class="hint" style="margin-bottom:10px">Tu perdras les droits de MJ sur la messagerie.</div>'+(js.length?js.map(u=>'<button class="btn" data-newmj="'+esc(u)+'" style="width:100%;margin-bottom:6px">'+esc(nomU(u))+'</button>').join(""):'<div class="hint">Personne d\'autre dans le groupe.</div>')+'<div class="acts"><button class="btn" data-x>Annuler</button></div>');
    m.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x!==undefined){m.remove();return}const nu=b.dataset.newmj;if(!nu)return;
      fs.setDoc(fs.doc(remote.db,"roles","mj"),{uid:nu,nom:USERS.get(nu)||""}).then(()=>{toast(nomU(nu)+" est maintenant le MJ");m.remove()}).catch(()=>toast("Changement refusé"))});return true}
  return false;
}

// ---------- Paramètres ----------
const THEMES_L=[["parch","Parchemin","Feuilles vieillies, encre sépia"],["nuit","Nuit & Or","Bleu nuit et or, fonds illustrés"],["bleu","Néo bleu et or","Moderne, panneaux sombres"]];
let vibOn=true;try{vibOn=localStorage.getItem("fj_vib")!=="0"}catch(e){}
try{const v0=navigator.vibrate&&navigator.vibrate.bind(navigator);if(v0)navigator.vibrate=p=>vibOn?v0(p):false}catch(e){}
const themeCourant=()=>{try{return localStorage.getItem("fj_theme")||"parch"}catch(e){return "parch"}};
const texteCourant=()=>{try{return localStorage.getItem("fj_texte")||""}catch(e){return ""}};
function appliquerTheme(t){const h=document.documentElement;THEMES_L.forEach(([k])=>h.classList.remove("th-"+k));if(t!=="parch")h.classList.add("th-"+t);try{localStorage.setItem("fj_theme",t)}catch(e){}
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="parch"?"#1c1108":"#070d18"}
function appliquerTexte(z){const h=document.documentElement;["tx-m","tx-1","tx-2"].forEach(k=>h.classList.remove(k));if(z)h.classList.add("tx-"+z);try{localStorage.setItem("fj_texte",z)}catch(e){}}
function parametresPane(){
  const th=themeCourant(),tx=texteCourant(),sw=(act,on)=>'<button class="prm-sw'+(on?" on":"")+'" data-act="'+act+'" role="switch" aria-checked="'+on+'"></button>';
  const mine=persos().filter(c=>myId&&c.ownerId===myId&&!c.retire);let mp="";try{mp=localStorage.getItem("fj_monperso")||""}catch(e){}
  return '<div class="card"><h3>Thème</h3><div class="hint" style="margin:-2px 0 10px">Change les couleurs et l\'ambiance. Les onglets et les boutons restent à leur place.</div><div class="prm-themes">'+
    THEMES_L.map(([k,n,d])=>'<button class="prm-th'+(th===k?" on":"")+'" data-act="prmtheme" data-v="'+k+'"><span class="ap ap-'+k+'"><i></i><i class="l"></i><i></i><i class="l"></i><i class="b"></i></span><b>'+n+'</b><small>'+d+'</small></button>').join("")+'</div></div>'+
  '<div class="card"><h3>Affichage</h3>'+
    '<div class="prm-row"><span class="tx"><b>Taille du texte</b><small>Agrandit toute l\'appli d\'un coup</small></span><span class="prm-taille">'+[["m","A−"],["","A"],["1","A+"],["2","A++"]].map(([k,l])=>'<button data-act="prmtexte" data-v="'+k+'" class="'+(tx===k?"on":"")+'">'+l+'</button>').join("")+'</span></div>'+
    '<div class="prm-row"><span class="tx"><b>Animations</b><small>Cartes, ouvertures d\'onglets. À couper si l\'appli rame</small></span>'+sw("fxtog",!fxOff)+'</div>'+
  '</div>'+
  '<div class="card"><h3>Sons et vibrations</h3>'+
    '<div class="prm-row"><span class="tx"><b>Sons</b><small>Sons des cartes et des dés</small></span>'+sw("sndtog",sndOn)+'</div>'+
    '<div class="prm-row"><span class="tx"><b>Vibrations</b><small>Messages, dés, cartes jouées</small></span>'+sw("prmvib",vibOn)+'</div>'+
  '</div>'+
  '<div class="card"><h3>Mon compte</h3>'+
    '<div class="prm-row"><span class="tx"><b>'+esc((me&&me.nom)||"Joueur")+'</b><small>'+(estMJ()?"Maître du jeu":"Joueur")+'</small></span></div>'+
    (mine.length>1?'<div class="prm-row"><span class="tx"><b>Mon perso principal</b><small>Celui qui s\'ouvre avec « Mon perso »</small></span><select data-act-sel="prmperso">'+mine.map(c=>'<option value="'+c.id+'"'+(c.id===mp?" selected":"")+'>'+esc(c.nom)+'</option>').join("")+'</select></div>':'')+
    '<div class="prm-row"><button class="btn sm" data-act="logout">⎋ Se déconnecter</button>'+(estMJ()?'<button class="btn sm" data-act="io">⇅ Sauvegarde du groupe</button>':'')+'</div>'+
  '</div>'+
  '<div class="card"><h3>À propos</h3><div class="prm-cred">JDR Fable, ton assistant de jeu de rôle.<br>Règles et sorts : SRD 5.1 (Wizards of the Coast), licence CC BY 4.0.<br>'+(__NEO__?esc(NEO.GI_CREDIT)+'.<br>Icônes d\'interface : Lucide (ISC).<br>':'')+'Polices : Cinzel, Cormorant Garamond, Inter, Barlow (OFL).</div></div>';
}
function homePane(){
  switch(state.home){
  case "accueil":return accueilPane();
  case "messages":return messagesPane();
  case "param":return parametresPane();
  case "combat":return combatPane();
  case "persos":{const all=persos();const list=all.filter(c=>state.persoFilter==="tous"?true:state.persoFilter==="retires"?c.retire:!c.retire);
    const mine=list.filter(c=>myId&&c.ownerId===myId),others=list.filter(c=>!(myId&&c.ownerId===myId));
    const nx=nextAllDate();
    const card=c=>{const p=c.pv.max?clamp(c.pv.act/c.pv.max,0,1):0;return '<button class="ch" data-open="'+c.id+'" style="--c:'+c.couleur+'">'+avatar(c)+
      '<div style="flex:1;min-width:0"><div class="n">'+esc(c.nom)+(c.retire?' <span class="tag">retiré</span>':'')+'</div>'+(c.familiers||[]).filter(f=>f&&(f.nom||f.espece)).map(f=>'<div class="ch-fam">🐾 '+esc(f.nom||f.espece)+(f.nom&&f.espece?' <span>· '+esc(f.espece)+'</span>':'')+'</div>').join("")+(ownerName(c)?'<div class="owner">Joué par '+esc(ownerName(c))+'</div>':'')+'<div class="mute small">'+esc(classLine(c))+' · niv. '+level(c)+(c.joueur?' · '+esc(c.joueur):'')+'</div>'+
      '<div class="mini"><i style="width:'+(p*100)+'%;background:'+barColor(p)+'"></i></div><div class="small mute" style="margin-top:3px">PV '+c.pv.act+'/'+c.pv.max+' · '+defTxt(c)+(c.etats.length?' · <span style="color:var(--warn)">'+esc(c.etats.join(", "))+'</span>':'')+'</div></div></button>'};
    return (nx?'<button class="card nextses" data-htab="planning">📅 Prochaine session où tout le monde est dispo : <b>'+esc(fdate(nx.date))+'</b></button>':'')+
      '<div class="seg">'+[["actifs","Actifs"],["retires","Retirés"],["tous","Tous"]].map(([k,l])=>'<button data-pf="'+k+'" class="'+(state.persoFilter===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
      (list.length?((mine.length?'<div class="catt">Mes personnages</div><div class="chars">'+mine.map(card).join("")+'</div>':'')+
        (others.length?'<div class="catt">'+(mine.length?'Le reste du groupe':'Le groupe')+'</div><div class="chars">'+others.map(card).join("")+'</div>':''))
       :'<div class="empty"><div class="big1">🐉</div><h2>Aucun personnage ici</h2><p>Crée ta fiche, elle sera visible par tout le groupe.</p>'+(firstPersos&&!S.persos.size?'<button class="btn pri" data-act="seed" style="margin-top:10px">Importer les persos du tableur</button>':'')+'</div>')+
      (readOnly?'':'<button class="btn pri" data-act="new" style="width:100%;margin-top:14px;padding:13px">+ Nouveau personnage</button><button class="btn" data-act="pdfimp" style="width:100%;margin-top:8px">📄 Importer une fiche (PDF ou fichier JDR Fable)</button>');}

  case "mj":{const list=persos().filter(c=>!c.retire);const mt=state.mjTab||"groupe";
    if(mt==="tuto")return mjTabs()+tutoPane();
    if(mt==="regles")return mjTabs()+reglesPane();
    if(!list.length)return mjTabs()+'<div class="empty"><div class="big1">👁️</div><p>Aucun personnage actif.</p></div>';
    return mjTabs()+'<div class="hint" style="margin:0 0 10px">Vue d\'ensemble du groupe, en lecture seule. Chaque joueur gère ses PV dans sa fiche.</div>'+list.map(c=>{const p=c.pv.max?clamp(c.pv.act/c.pv.max,0,1):0;
      const sl=c.slots.map((s,i)=>num(s.max)?'<span class="sl">'+(i+1)+' : '+Math.max(0,num(s.max)-num(s.used))+'/'+num(s.max)+'</span>':'').join("")+(num(c.pacte.max)?'<span class="sl">Pacte : '+Math.max(0,num(c.pacte.max)-num(c.pacte.used))+'/'+num(c.pacte.max)+'</span>':'');
      return '<div class="card mjc" style="border-left:5px solid '+c.couleur+'"><div class="row" style="gap:10px">'+avatar(c,44)+'<div style="flex:1;min-width:0"><button class="lnk" data-open="'+c.id+'">'+esc(c.nom)+'</button><div class="small mute">'+esc(classLine(c))+(c.joueur?' · '+esc(c.joueur):'')+'</div></div></div>'+
        '<div class="bar" style="margin-top:10px;height:20px"><i style="width:'+(p*100)+'%;background:'+barColor(p)+'"></i><div class="t">'+c.pv.act+' / '+c.pv.max+(num(c.pv.temp)?' (+'+c.pv.temp+')':'')+'</div></div>'+
        '<div class="stats4">'+defCell(c)+'<div><small>Init</small><b>'+sg(mod(carE(c,"dex"))+num(c.initBonus))+'</b></div><div><small>Perc. pass.</small><b>'+(10+skillTot(c,"perception","sag"))+'</b></div><div><small>DD sorts</small><b>'+(8+prof(c)+mod(carE(c,c.sortCar)))+'</b></div></div>'+
        (c.etats.length||c.epuisement?'<div class="chips" style="margin-top:8px">'+c.etats.map(e=>'<span class="chip on">'+esc(e)+'</span>').join("")+(c.epuisement?'<span class="chip on" style="background:var(--bad);border-color:var(--bad)">Épuisement '+c.epuisement+'</span>':'')+'</div>':'')+
        (sl?'<div class="small" style="margin-top:8px">✨ '+sl+'</div>':'')+
        (c.inspiration?'<div class="small" style="margin-top:4px">⭐ Inspiration : '+c.inspiration+'</div>':'')+
        '</div>'}).join("");}

  case "biblio":{const t=state.bibType;loadSRD();
    if(t==="cap")return bibSeg(t)+bibCapPane();
    const all=bibList(t,state.bibQ,state.bibNiv,state.bibCls?[state.bibCls]:null);const bv=bibView();const list=all.slice(0,bv==="cartes"?48:80);
    return bibSeg(t)+
      '<div class="seg">'+[["cartes","🃏 Cartes"],["liste","📋 Liste"]].map(([k,l])=>'<button data-act="bibview" data-v="'+k+'" class="'+(bv===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
      '<div class="row" style="margin-bottom:8px"><input id="bibq" placeholder="Rechercher…" value="'+esc(state.bibQ)+'" style="flex:1">'+(t==="sort"?'<select id="bibniv" style="width:100px"><option value="">Tous niv.</option>'+[0,1,2,3,4,5,6,7,8,9].map(n=>'<option value="'+n+'" '+(state.bibNiv===String(n)?"selected":"")+'>'+(n?"Niv "+n:"Tours")+'</option>').join("")+'</select>':'')+'</div>'+
      (t==="sort"?'<select id="bibcls" style="margin-bottom:10px"><option value="">Toutes les classes</option>'+CLASSES_SORTS.map(k=>'<option'+(state.bibCls===k?" selected":"")+'>'+k+'</option>').join("")+'</select><div class="small mute" style="margin-bottom:8px">'+all.length+' sort(s)'+(SRD.length?' · '+SRD.length+' sorts officiels du SRD + ceux du groupe':' · chargement des sorts officiels…')+'</div>':'')+
      (list.length?(bv==="cartes"?bibCards(list,t):list.map(b=>'<button class="bib" data-bib="'+b.id+'"><div class="row"><b style="flex:1">'+esc(b.nom||"Sans nom")+'</b>'+(t==="sort"?'<span class="tag">'+(num(b.niv)?"Niv "+num(b.niv):"Tour")+'</span>'+(b.conc?'<span class="tag">C</span>':'')+(b.rituel?'<span class="tag">R</span>':'')+(b.srd?'':'<span class="tag" style="color:var(--acc)">Groupe</span>'):'<span class="tag">'+esc(b.rarete||"")+'</span>'+(b.harmo?'<span class="tag">Harmo.</span>':''))+'</div>'+
        '<div class="small mute">'+esc(t==="sort"?[b.ecole,b.temps,b.portee,b.classes].filter(Boolean).join(" · "):(b.typeObj||""))+'</div>'+(b.dmg?'<div class="small" style="color:var(--warn)">'+esc((b.dmg.perso?b.dmg.perso[1]:b.dmg.slots&&b.dmg.slots[Object.keys(b.dmg.slots)[0]])+" "+b.dmg.type)+'</div>':'')+'</button>').join(""))+(all.length>list.length?'<div class="small mute" style="text-align:center;margin:8px">'+(all.length-list.length)+' autres : affine la recherche.</div>':'')
       :'<div class="empty"><div class="big1">'+(t==="sort"?"✨":"🗡️")+'</div><p>Rien ne correspond.</p></div>')+
      (readOnly?'':'<button class="btn pri" data-act="newbib" style="width:100%;margin-top:12px;padding:12px">+ Ajouter '+(t==="sort"?"un sort maison":"un objet")+'</button>');}

  case "commun":{const m=G.commun.monnaie||{};const its=[...S.commun.values()].sort((a,b)=>String(a.nom).localeCompare(b.nom));const ps=persos().filter(c=>!c.retire);
    return '<div class="card"><h3>Trésor du groupe</h3><div class="grid g3">'+[["pp","Platine (PP)"],["po","Or (PO)"],["pe","Électrum (PE)"],["pa","Argent (PA)"],["pc","Cuivre (PC)"]].map(([k,n])=>GF(n,"groupe|commun|monnaie."+k,num(m[k]),"number",'data-t="n"')).join("")+'</div>'+
      '<div class="hint">Total en PO : <b>'+(+(num(m.pp)*10+num(m.po)+num(m.pe)*.5+num(m.pa)*.1+num(m.pc)*.01).toFixed(2))+'</b></div></div>'+
      '<div class="card"><h3>Objets communs ('+its.length+')</h3><div class="list">'+its.map(x=>'<div class="it"><input type="number" class="qty" data-gk="commun|'+x.id+'|qty" data-t="n" value="'+num(x.qty)+'"><div class="grow"><input placeholder="Objet" data-gk="commun|'+x.id+'|nom" value="'+esc(x.nom)+'"><input placeholder="Note" data-gk="commun|'+x.id+'|note" value="'+esc(x.note)+'">'+
        '<select data-gk="commun|'+x.id+'|porteur"><option value="">Porté par : personne</option>'+ps.map(c=>'<option value="'+c.id+'" '+(x.porteur===c.id?"selected":"")+'>Porté par : '+esc(c.nom)+'</option>').join("")+'</select></div><button class="del" data-delc="commun|'+x.id+'">✕</button></div>').join("")+
      '</div>'+(readOnly?'':'<button class="btn add" data-act="addcommun">+ Objet commun</button>')+'</div>';}

  case "cartes":return cartesPane();
  case "planning":{const pl=G.planning.joueurs;const t0=today();
    const ses=[...S.sessions.values()].sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999"));
    const up=ses.filter(s=>!s.date||s.date>=t0),past=ses.filter(s=>s.date&&s.date<t0);const nx=nextAllDate();
    const sesCard=s=>{const d=s.dispo||{};const act=pl.filter(Boolean);const nOui=act.filter(p=>d[p]==="oui").length;const all=act.length&&nOui===act.length;const nNon=act.filter(p=>d[p]==="non").length;
      return '<div class="card ses '+(all?"ok":"")+'"><div class="row"><input type="date" data-gk="sessions|'+s.id+'|date" value="'+esc(s.date)+'" style="flex:1"><button class="del" data-delc="sessions|'+s.id+'">✕</button></div>'+
        '<div class="small" style="margin:6px 0 2px;font-weight:600">'+esc(fdate(s.date))+'</div>'+
        '<input placeholder="Note (lieu, heure…)" data-gk="sessions|'+s.id+'|note" value="'+esc(s.note)+'" style="margin:4px 0 8px">'+
        '<div class="dispo">'+act.map(p=>{const v=d[p]||"";return '<button class="dp d-'+(v||"x")+'" data-dispo="'+s.id+'" data-p="'+esc(p)+'"><span>'+esc(p)+'</span><b>'+DLAB[v]+'</b></button>'}).join("")+'</div>'+
        '<div class="small" style="margin-top:8px;color:'+(all?"var(--acc)":nNon?"var(--bad)":"var(--mute)")+'">'+(all?"✅ Tout le monde est dispo !":nOui+" / "+act.length+" dispo"+(nNon?" · "+nNon+" absent(s)":""))+'</div></div>'};
    const cs=[...S.courses.values()].sort((a,b)=>(a.fait?1:0)-(b.fait?1:0)||String(a.nom).localeCompare(b.nom));
    return (nx?'<div class="card nextses">🎉 Prochaine date où tout le monde est dispo : <b>'+esc(fdate(nx.date))+'</b></div>':'')+
      '<div class="card"><h3>Joueurs</h3><div class="hint" style="margin:-4px 0 8px">Touche un nom dans une date pour faire défiler : ? → Oui → Peut-être → Non.</div><div class="list">'+pl.map((p,i)=>'<div class="it"><input data-gk="groupe|planning|joueurs.'+i+'" value="'+esc(p)+'" placeholder="Prénom" data-rr><button class="del" data-rmj="'+i+'">✕</button></div>').join("")+'</div>'+
      (readOnly?'':'<button class="btn add" data-act="addjoueur">+ Joueur</button>')+'</div>'+
      '<div class="catt">Dates à venir</div>'+(up.length?up.map(sesCard).join(""):'<div class="hint" style="margin-bottom:10px">Aucune date proposée.</div>')+
      (readOnly?'':'<button class="btn pri" data-act="addses" style="width:100%;margin-bottom:12px">+ Proposer une date</button>')+
      (past.length?'<button class="btn" data-act="togpast" style="width:100%;margin-bottom:12px">'+(state.showPast?"Masquer":"Voir")+' les dates passées ('+past.length+')</button>'+(state.showPast?past.reverse().map(sesCard).join(""):''):'')+
      '<div class="card"><h3>🛒 Liste de courses</h3><div class="list">'+cs.map(x=>'<div class="it" style="align-items:center"><input type="checkbox" class="tog" data-gk="courses|'+x.id+'|fait" '+(x.fait?"checked":"")+' data-rr><div class="grow" style="grid-template-columns:1fr 110px"><input placeholder="Article" data-gk="courses|'+x.id+'|nom" value="'+esc(x.nom)+'" style="'+(x.fait?"text-decoration:line-through;opacity:.6":"")+'">'+
        '<select data-gk="courses|'+x.id+'|qui"><option value="">Qui ?</option>'+pl.filter(Boolean).map(p=>'<option '+(x.qui===p?"selected":"")+'>'+esc(p)+'</option>').join("")+'</select></div><button class="del" data-delc="courses|'+x.id+'">✕</button></div>').join("")+
      '</div>'+(readOnly?'':'<button class="btn add" data-act="addcourse">+ Article</button>'+(cs.some(x=>x.fait)?'<button class="btn sm" data-act="clearcourses" style="margin-top:8px">Retirer les articles cochés</button>':''))+'</div>';}

  case "journal":return '<div class="card"><h3>Journal de campagne</h3><div class="hint" style="margin:-4px 0 8px">Partagé avec tout le groupe : résumé des sessions, PNJ, quêtes, pactes…</div><textarea data-gk="groupe|journal|texte" style="min-height:60vh" placeholder="Session 1 : …">'+esc(G.journal.texte)+'</textarea></div>';
  }
  return "";
}

// ---------- Thème Néo : onglets de fiche refaits comme la maquette (APK Néo seulement) ----------
// L'affichage est neuf ; « Modifier » rouvre l'éditeur complet d'origine.
const NEOV=__NEO__?(()=>{
  const ic=(n,cl)=>NEO.ico(n,cl),I=NEO.I,AC=NEO.AB_COL;
  const tete=(titre,tab,extra)=>'<div class="ntete"><h2>'+titre+'</h2>'+(extra||'')+(tab?'<button class="nbtn-ed" data-act="neoedit" data-v="'+tab+'">'+ic(I.Pencil)+'Modifier</button>':'')+'</div>';
  const pills=(cle,L,def)=>{const v=state[cle]||def;return '<div class="npills">'+L.map(([k,l])=>'<button data-act="neopill" data-k="'+cle+'" data-v="'+k+'" class="'+(v===k?"on":"")+'">'+l+'</button>').join("")+'</div>'};
  const row=(ico,col,nom,sous,val,attr,fin)=>'<button class="nrow" '+(attr||'')+'><span class="nr-ic" style="--k:'+col+'">'+ico+'</span><span class="nr-tx"><b>'+nom+'</b>'+(sous?'<small>'+sous+'</small>':'')+'</span>'+(val!==""?'<span class="nr-v">'+val+'</span>':'')+(fin||NEO.chevron())+'</button>';
  const V={};
  V.car=c=>tete("Caractéristiques","car",'<span class="nbadge">Niveau '+level(c)+'</span>')+
    '<div class="ncar">'+ABS.map(([k,n])=>{const v=carE(c,k);return '<div class="ncar-b" style="--k:'+AC[k]+'"><span class="ncar-i">'+ic(NEO.AB_ICON[k])+'</span><small>'+k.toUpperCase()+'</small><b>'+v+'</b><i>'+sg(mod(v))+'</i></div>'}).join("")+'</div>'+
    '<div class="card nlist"><h3>Jets de sauvegarde</h3>'+ABS.map(([k,n])=>row(ic(NEO.AB_ICON[k]),AC[k],n,c.sauv[k]?"Maîtrisé":"",sg(saveTot(c,k)),'data-act="neoedit" data-v="car"',c.sauv[k]?'<span class="nok">'+ic(I.Check)+'</span>':NEO.chevron())).join("")+'</div>'+
    '<div class="card nlist">'+row(ic(I.Star),"#E2B866","Bonus de maîtrise",num(c.inspiration)?"Inspiration : "+num(c.inspiration):"",sg(prof(c)),'data-act="neoedit" data-v="car"')+
      row(ic(NEO.SHEET_ICONS.comp),"#4ea8ff","Compétences principales",esc(SKILLS.filter(([k])=>num(c.comp[k])).map(x=>x[1]).join(", ")||"Aucune maîtrise"),"",'data-tab="comp"')+'</div>';
  V.comp=c=>{const f=state.nComp||"toutes";const L=SKILLS.filter(([k,n,a])=>f==="toutes"||(f==="maitrise"?num(c.comp[k]):a===f));
    return tete("Compétences","comp")+pills("nComp",[["toutes","Toutes"],["maitrise","Maîtrisées"],["for","FOR"],["dex","DEX"],["int","INT"],["sag","SAG"],["cha","CHA"]],"toutes")+
    '<div class="card nlist">'+(L.length?L.map(([k,n,a])=>{const p=num(c.comp[k]||0);
      return '<div class="nrow"><span class="nr-ic" style="--k:'+AC[a]+'">'+ic(NEO.AB_ICON[a])+'</span><span class="nr-tx"><b>'+n+' <em>('+a.toUpperCase()+')</em></b>'+(p===2?'<small>Expertise</small>':'')+'</span><span class="nr-v">'+sg(skillTot(c,k,a))+'</span>'+
        '<button class="nprof p'+p+'" data-prof="'+k+'" title="Vide → maîtrise → expertise"'+(canEdit(c)?'':' disabled')+'>'+(p?ic(I.Check):NEO.chevron())+'</button></div>'}).join(""):'<div class="hint">Aucune compétence ici.</div>')+'</div>'+
    '<div class="ncar sens">'+[["Perception","perception","sag"],["Intuition","intuition","sag"],["Investigation","investigation","int"]].map(([n,k,a])=>'<div class="ncar-b" style="--k:'+AC[a]+'"><small>'+n+' passive</small><b>'+(10+skillTot(c,k,a))+'</b></div>').join("")+'</div>'};
  V.sorts=c=>{state._deck=null;const f=state.nSorts||"tous";
    const sl=c.slots.map((s,i)=>[s,i]).filter(([s])=>num(s.max));const pa=num(c.pacte.max);
    const L=c.sorts.map((s,i)=>[s,i]).filter(([s])=>s.nom&&(f==="tous"||(f==="prep"?(!num(s.niv)||s.prep):f==="tours"?!num(s.niv):num(s.niv)))).sort((a,b)=>num(a[0].niv)-num(b[0].niv)||String(a[0].nom).localeCompare(b[0].nom));
    const ecole=s=>{const r=SRD.find(x=>nrm(x.nom)===nrm(s.nom));return r&&r.ecole?r.ecole:""};loadSRD();
    return tete("Sorts","sorts",'<span class="nbadge">DD '+(8+prof(c)+mod(carE(c,c.sortCar)))+' · '+sg(prof(c)+mod(carE(c,c.sortCar)))+'</span>')+
    (sl.length||pa?'<div class="card nslots"><h3>Emplacements de sort</h3><div class="ngems">'+sl.map(([s,i])=>{const r=Math.max(0,num(s.max)-num(s.used)),col=NEO.NIV_COL[i+1];
      return '<button class="ngem-b" style="--k:'+col+'" data-slot="'+i+'" data-v="'+(num(s.used)>=num(s.max)?num(s.max):num(s.used)+1)+'" title="Toucher : utiliser un emplacement">'+NEO.gem(col)+'<small>Niv. '+(i+1)+'</small><b>'+r+'/'+num(s.max)+'</b></button>'}).join("")+
      (pa?'<button class="ngem-b" style="--k:#c77dff" data-pacte="'+(num(c.pacte.used)>=pa?pa:num(c.pacte.used)+1)+'">'+NEO.gem("#c77dff")+'<small>Pacte '+num(c.pacte.niv)+'</small><b>'+Math.max(0,pa-num(c.pacte.used))+'/'+pa+'</b></button>':'')+'</div>'+
      '<div class="nrest"><button class="btn sm" data-act="short">☕ Repos court</button><button class="btn sm" data-act="rest">🌙 Repos long</button></div></div>':'')+
    pills("nSorts",[["tous","Tous"],["prep","Préparés"],["tours","Tours de magie"],["niv","Niveaux 1+"]],"tous")+
    '<div class="card nlist">'+(L.length?L.map(([s,i])=>{const n=num(s.niv),col=NEO.NIV_COL[n],e=ecole(s);
      return row(ic(n?I.Sparkles:I.Wand),col,esc(s.nom),(n?"Niv. "+n:"Tour de magie")+(e?" · École "+esc(e.toLowerCase().replace(/^d'/,"d'"))+"":"")+(s.conc?" · Concentration":"")+(n&&!s.prep?" · non préparé":""),"",'data-act="cardopen" data-key="'+esc("sort:"+s.nom)+'"')}).join(""):'<div class="hint">Aucun sort ici. Touche « Modifier » pour en ajouter.</div>')+'</div>'};
  V.inv=c=>{const eq=SLOTS.map(([k,l])=>[objSlot(c,k),l]).filter(([x])=>x);const m=c.monnaie||{};
    const tab=state.invTab||"equipe";
    return tete("Équipement","inv")+'<div class="npills">'+[["equipe","Équipement"],["tout","Objets"],["sac","Inventaire"]].map(([k,l])=>'<button data-act="neoinv" data-v="'+k+'" class="'+((state.nInv||"equipe")===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
    ((state.nInv||"equipe")==="equipe"?'<div class="card npoupee">'+poupeeHTML(c)+'</div>'+
      (eq.length?'<div class="card nlist">'+eq.map(([x,l])=>{const i=c.items.indexOf(x);return '<button class="nrow" data-itemk="'+i+'"><span class="nr-img">'+(x.img?'<img src="'+x.img+'" alt="">':objI(x))+'</span><span class="nr-tx"><b>'+esc(x.nom||"Objet")+'</b><small>'+esc(l+(x.rarete?" · "+x.rarete:"")+(x.note?" · "+String(x.note).split("\n")[0].slice(0,50):""))+'</small></span>'+NEO.chevron()+'</button>'}).join("")+'</div>':'')
     :(state.nInv==="tout"?(()=>{const fc=state.nInvCat||"";const its=c.items.map((x,i)=>[x,i]).filter(([x])=>!fc||x.cat===fc);
      return '<div class="npills">'+[["","Tous"]].concat(CATS.filter(k=>c.items.some(x=>x.cat===k)).map(k=>[k,k])).map(([k,l])=>'<button data-act="neoinvcat" data-v="'+esc(k)+'" class="'+(fc===k?"on":"")+'">'+esc(l)+'</button>').join("")+'</div>'+
      '<div class="card nlist">'+(its.length?its.map(([x,i])=>'<button class="nrow" data-itemk="'+i+'"><span class="nr-img">'+(x.img?'<img src="'+x.img+'" alt="">':objI(x))+'</span><span class="nr-tx"><b>'+esc(x.nom||"Objet")+(num(x.qty)>1?' <em>×'+num(x.qty)+'</em>':'')+'</b><small>'+esc((x.cat||"")+(slotDe(c,x)?" · porté":""))+'</small></span>'+NEO.chevron()+'</button>').join(""):'<div class="hint">Aucun objet dans cette catégorie.</div>')+'</div>'})()
     :'<div class="card"><h3>Bourse</h3><div class="nbourse">'+[["pp","PP","#d8e2ee"],["po","PO","#f2c14e"],["pe","PE","#9fd0ff"],["pa","PA","#c0c8d4"],["pc","PC","#d08a4e"]].map(([k,l,col])=>'<div style="--k:'+col+'"><b>'+num(m[k])+'</b><small>'+l+'</small></div>').join("")+'</div>'+
       (c.monnaieCustom||[]).filter(x=>x.nom).map(x=>'<div class="small mute">'+esc(x.nom)+' : '+num(x.val)+'</div>').join("")+'</div>'+
       '<div class="card nlist"><h3>Sac</h3>'+CATS.map(cat=>{const L=c.items.filter(x=>x.cat===cat);return L.length?row(ic(I.Package),"#E2B866",esc(cat),L.length+" objet"+(L.length>1?"s":""),"",'data-act="neoinv" data-v="tout" data-cat="'+esc(cat)+'"'):""}).join("")+'</div>'))};
  V.notes=c=>{const f=state.nJour||"note";const J=(c.journalN||[]).filter(e=>(e.type||"note")===f).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    const ICO={note:I.ScrollText,quete:I.MapPin,rencontre:I.Users},COL={note:"#E2B866",quete:"#4ea8ff",rencontre:"#c77dff"};
    return tete("Journal","notes")+pills("nJour",[["note","Notes"],["quete","Quêtes"],["rencontre","Rencontres"],["histoire","Histoire"]],"note")+
    (f==="histoire"?'<div class="card"><h3>Histoire de '+esc(c.nom||"ton perso")+'</h3><div class="ntexte">'+(c.histoire?esc(c.histoire).replace(/\n/g,"<br>"):'<span class="mute">Pas encore d\'histoire. Touche « Modifier » pour l\'écrire.</span>')+'</div></div>':
    '<div class="card nlist njour">'+(J.length?J.map(e=>{const i=(c.journalN||[]).indexOf(e);return '<button class="nrow" data-act="neojour" data-i="'+i+'"><span class="nr-ic" style="--k:'+COL[f]+'">'+ic(ICO[f])+'</span><span class="nr-tx"><b>'+esc(e.titre||"Sans titre")+'</b><small>'+esc(String(e.texte||"").slice(0,120))+'</small></span><span class="nr-d">'+(e.date?new Date(e.date+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short"}):"")+'</span></button>'}).join("")
      :'<div class="hint" style="padding:10px 4px">Rien pour l\'instant. Touche + pour ajouter '+({note:"une note",quete:"une quête",rencontre:"une rencontre"}[f])+'.</div>')+
      (f==="note"&&c.notes?'<div class="nlibre"><b>Notes libres</b><div>'+esc(c.notes).replace(/\n/g,"<br>")+'</div></div>':'')+'</div>'+
      (canEdit(c)?'<button class="nfab" data-act="neojour" data-i="-1" title="Ajouter">'+ic(I.Plus)+'</button>':''))};
  V._racc=c=>'<div class="card nlist">'+row(ic(I.Dices),"#ff6b5e","Caractéristiques","Valeurs, jets de sauvegarde, maîtrise","",'data-tab="car"')+
    row(ic(I.Heart),"#ff4d4d","Combat et points de vie",'PV '+num(c.pv.act)+' / '+num(c.pv.max)+' · '+esc(defTxt(c)),"",'data-tab="combat"')+
    row(ic(I.Star),"#E2B866","Dons et capacités",(c.dons||[]).filter(x=>x.nom).length+" dons / traits","",'data-tab="dons"')+
    row(ic(NEO.SHEET_ICONS.fam),"#3fd6a0","Familier","","",'data-tab="fam"')+'</div><div class="ntete"><h2>Identité</h2></div>';
  return V;
})():null;
// Fenêtre d'ajout / modification d'une entrée du journal (Néo)
const neoJourModal=__NEO__?function(c,i){
  const L=c.journalN||(c.journalN=[]);const e=i>=0?L[i]:{type:state.nJour&&state.nJour!=="histoire"?state.nJour:"note",titre:"",texte:"",date:today()};
  const m=modal('<h2>'+(i>=0?"Modifier":"Nouvelle entrée")+'</h2><div class="npills" style="margin-bottom:10px">'+[["note","Note"],["quete","Quête"],["rencontre","Rencontre"]].map(([k,l])=>'<button data-ty="'+k+'" class="'+(e.type===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
    '<input id="njt" maxlength="80" placeholder="Titre" value="'+esc(e.titre)+'" style="margin-bottom:8px"><input id="njd" type="date" value="'+esc(e.date||today())+'" style="margin-bottom:8px"><textarea id="njx" rows="5" placeholder="Ce qui s\'est passé…">'+esc(e.texte)+'</textarea>'+
    '<div class="acts">'+(i>=0?'<button class="btn bad" data-del style="margin-right:auto">Supprimer</button>':'')+'<button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>Enregistrer</button></div>');
  let ty=e.type;m.querySelectorAll("[data-ty]").forEach(b=>b.onclick=()=>{ty=b.dataset.ty;m.querySelectorAll("[data-ty]").forEach(x=>x.classList.toggle("on",x===b))});
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelector("[data-ok]").onclick=()=>{const t=m.querySelector("#njt").value.trim(),x=m.querySelector("#njx").value.trim();if(!t&&!x){toast("Écris au moins un titre");return}
    const n={id:e.id||uid(),type:ty,titre:t,texte:x,date:m.querySelector("#njd").value||today()};if(i>=0)L[i]=n;else L.push(n);state.nJour=ty;m.remove();schedule(c);rerenderPane()};
  const d=m.querySelector("[data-del]");if(d)d.onclick=()=>{L.splice(i,1);m.remove();schedule(c);rerenderPane()};
}:null;
// Menu latéral (Néo) : toutes les sections, comme l'écran 8 de la maquette
const neoMenu=__NEO__?function(){
  const sh=state.view==="sheet"&&cur();const c=sh?cur():null;
  const L=sh?TABS.map(t=>[t[0],NEO.NEO_TAB_LAB[t[0]]||t[1],t[2],'data-tab']):HTABS.map(t=>[t[0],t[1],t[2],'data-htab']);
  const d=document.createElement("div");d.className="ndrawer";
  d.innerHTML='<div class="nd-pan">'+(c?'<div class="nd-id">'+avatar(c,76)+'<b>'+esc(c.nom||"")+'</b><small>Niveau '+level(c)+'</small></div>':'<div class="nd-id"><img src="img/icon.png" alt="" class="nd-logo"><b>JDR Fable</b><small>'+esc((me&&me.nom)||"")+'</small></div>')+
    '<div class="nd-list">'+L.map(([k,l,i,at])=>'<button '+at+'="'+k+'" class="'+((sh?state.tab:state.home)===k?"on":"")+'">'+i+'<span>'+l+'</span>'+NEO.chevron()+'</button>').join("")+(sh?'<button data-act="back">'+NEO.ico(NEO.I.Users)+'<span>Retour au groupe</span>'+NEO.chevron()+'</button>':'')+'</div>'+
    '<div class="nd-pied">'+NEO.ico(NEO.I.Swords,"nd-orn")+'<p>« Le vrai pouvoir n\'est pas dans la force, mais dans le choix. »</p><small class="nd-cred">'+NEO.GI_CREDIT+'</small></div></div>';
  const y=window.scrollY;document.documentElement.classList.add("nlock");document.body.style.top=-y+"px";
  const fermer=()=>{d.remove();document.documentElement.classList.remove("nlock");document.body.style.top="";window.scrollTo(0,y)};
  d.addEventListener("click",e=>{if(e.target===d)fermer();else if(e.target.closest("button")){const b=e.target.closest("button"),k=b.dataset;fermer();
    // le menu est hors de #app : on navigue ici
    if(k.tab){state.view="sheet";state.tab=k.tab;render();window.scrollTo(0,0)}
    else if(k.htab){if(k.htab==="messages"&&state.home!=="messages"){state.msgConv=null;state.msgAvec=null}tabIntro(k.htab);state.view="home";state.home=k.htab;render();window.scrollTo(0,0)}
    else if(k.act==="back"){state.view="home";render();window.scrollTo(0,0)}}});
  d.addEventListener("touchmove",e=>{if(!e.target.closest(".nd-list"))e.preventDefault()},{passive:false});
  document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add("open"));
}:null;
function pane(c){
  if(__NEO__&&NEOV[state.tab]&&!(state.neoEdit||{})[state.tab])return NEOV[state.tab](c);
  return (__NEO__&&NEOV[state.tab]?'<div class="ntete"><h2>Modifier</h2><button class="nbtn-ed on" data-act="neoedit" data-v="'+state.tab+'">'+NEO.ico(NEO.I.Check)+'Terminé</button></div>':'')+pane0(c)+(state.tab==="combat"?famMini(c):"")}
function pane0(c){
  switch(state.tab){
  case "id": return '<div class="card"><div class="row" style="gap:14px;align-items:center"><label style="cursor:pointer"><div class="av avbig" style="border-color:'+c.couleur+';'+(c.avatar?'background-image:url('+c.avatar+')':'')+'">'+(c.avatar?"":"📷")+'</div><input type="file" accept="image/*" data-file="avatar" hidden></label>'+
    '<div style="flex:1" class="grid">'+F("Nom du personnage","nom",c)+F("Joueur","joueur",c)+'</div></div>'+
    '<div style="margin-top:12px"><label class="f">Couleur de la fiche</label><div class="colors">'+COLORS.map(x=>'<button data-color="'+x+'" class="'+(c.couleur===x?"on":"")+'" style="background:'+x+'"></button>').join("")+'</div></div>'+
    (c.avatar?'<button class="btn sm" data-act="rmavatar" style="margin-top:10px">Retirer la photo</button>':'')+'</div>'+
    '<div class="card"><h3>Classes · niveau total <span data-d="lvl"></span></h3>'+
    c.classes.map((x,i)=>'<div class="cls"><input list="dlc" placeholder="Classe" data-k="classes.'+i+'.nom" value="'+esc(x.nom)+'"><input placeholder="Sous-classe" list="dls'+i+'" data-k="classes.'+i+'.sous" value="'+esc(x.sous)+'"><datalist id="dls'+i+'">'+sousClasses(x.nom).map(n=>'<option value="'+esc(n)+'">').join("")+'</datalist><input type="number" min="1" max="20" data-k="classes.'+i+'.niv" data-t="n" value="'+x.niv+'"><button class="del" data-rm="classes.'+i+'">✕</button></div>').join("")+
    '<datalist id="dlc">'+CLASSES.map(x=>'<option value="'+x+'">').join("")+'</datalist><button class="btn add" data-push="classes">+ Multiclasse</button>'+(c.classes.some(x=>CLASSES_2024[x.nom])?'<div class="hint" style="margin-top:8px">Les capacités de classe, le kit de départ et les ressources sont dans l\'onglet ⭐ Dons.</div>':'')+'</div>'+
    '<div class="card"><h3>Origines</h3><div class="grid g2">'+F("Race / Espèce","race",c)+F("Historique","historique",c)+F("Alignement","alignement",c)+F("Divinité / Patron","divinite",c)+F("Expérience (XP)","xp",c,"number",'data-t="n"')+'</div></div>'+
    (c.ownerId===myId?'<div class="card"><button class="btn" data-act="release" style="width:100%">Libérer cette fiche (ce n\'est pas mon perso)</button></div>':'')+'<div class="card"><button class="btn" data-act="retire" style="width:100%;margin-bottom:8px">'+(c.retire?'Remettre dans le groupe actif':'Marquer comme retiré (mort, en pause…)')+'</button><button class="btn" data-act="dup" style="width:100%;margin-bottom:8px">Dupliquer ce personnage</button><button class="btn bad" data-act="del" style="width:100%">Supprimer ce personnage</button></div>';

  case "car": return '<div class="card"><h3>Caractéristiques</h3><div class="ab">'+ABS.map(([k,n])=>
    '<div class="abil"><div class="nm">'+n+'</div><div class="md" data-d="mod:'+k+'"></div><div class="ring"><i data-d="ring:'+k+'"></i></div>'+
    '<div class="step"><button data-inc="car.'+k+'" data-v="-1">−</button><input type="number" data-k="car.'+k+'" data-t="n" value="'+c.car[k]+'"><button data-inc="car.'+k+'" data-v="1">+</button></div>'+(bonusP(c,"car."+k)?'<div class="small pbon">'+(bonusP(c,"car."+k)>0?"+":"")+bonusP(c,"car."+k)+' particularité = '+carE(c,k)+'</div>':'')+
    '<label class="sv"><input type="checkbox" class="tog" data-k="sauv.'+k+'" '+(c.sauv[k]?"checked":"")+'> JS <b data-d="save:'+k+'"></b></label></div>').join("")+'</div>'+
    '<div class="hint">Total des caracs : <b data-d="sum"></b> · Le rond vert sous chaque carac = maîtrise du jet de sauvegarde.</div></div>'+repartitionHTML(c)+
    '<div class="card"><h3>Bonus de maîtrise</h3><div class="row"><div class="big" style="grid-template-columns:1fr;flex:0 0 90px"><div><div class="v" data-d="prof"></div></div></div>'+
    '<div style="flex:1"><label class="row small"><input type="checkbox" class="tog" data-k="maitriseAuto" '+(c.maitriseAuto?"checked":"")+'> Calcul auto selon le niveau</label>'+
    (c.maitriseAuto?'':'<div style="margin-top:8px">'+F("Valeur manuelle","maitrise",c,"number",'data-t="n"')+'</div>')+'</div></div></div>'+
    '<div class="card"><h3>Inspiration</h3><div class="counter"><button data-inc="inspiration" data-v="-1" data-min="0">−</button><input type="number" data-k="inspiration" data-t="n" value="'+c.inspiration+'"><button data-inc="inspiration" data-v="1">+</button><span class="mute small">points d\'inspiration</span></div></div>';

  case "comp": return '<div class="card"><h3>Compétences</h3><div class="hint" style="margin:-4px 0 6px">Touche le rond : vide → maîtrise (M) → expertise (E). La case de droite = bonus divers.</div>'+
    SKILLS.map(([k,n,a])=>{const p=num(c.comp[k]||0);return '<div class="skill"><button class="prof p'+p+'" data-prof="'+k+'">'+(p===1?"M":p===2?"E":"")+'</button><div class="nm">'+n+'<small>('+ABN[a].slice(0,3)+')</small></div><input type="number" data-k="compBonus.'+k+'" data-t="n" value="'+(c.compBonus[k]||0)+'"><div class="tot" data-d="skill:'+k+'"></div></div>'}).join("")+
    '</div><div class="card"><h3>Sens passifs</h3><div class="big"><div><div class="small mute">Perception</div><div class="v" data-d="pp"></div></div><div><div class="small mute">Intuition</div><div class="v" data-d="pi"></div></div><div><div class="small mute">Investigation</div><div class="v" data-d="pinv"></div></div></div></div>';

  case "combat": {const cap=armCap(c.armure);const dm=defMode(c);return actionsClasseHTML(c)+'<div class="card"><h3>Points de vie</h3><div class="bar" style="height:24px"><i data-d="pvbar"></i><i data-d="tmpbar" style="background:var(--blue);opacity:.7"></i><div class="t" data-d="pvtxt"></div></div>'+
    '<div class="grid g3" style="margin-top:10px">'+F("Actuels","pv.act",c,"number",'data-t="n"')+F("Max","pv.max",c,"number",'data-t="n"')+F("Temporaires","pv.temp",c,"number",'data-t="n"')+'</div>'+(bonusP(c,"pvmax")?'<div class="small pbon">PV max +'+bonusP(c,"pvmax")+' (bonus) = '+pvMaxE(c)+'</div>':'')+bouclierHTML(c)+dvHTML(c)+dmgBoxHTML(c)+'</div>'+
    '<div class="card"><h3>Défense</h3>'+(RC().def!=="perso"?'<div class="small mute" style="margin-bottom:8px">Réglé pour toute la table : '+(RC().def==="pct"?"armure en %":"CA classique")+' (Vue MJ › Règles maison).</div>':'<div class="seg">'+[["ca","🛡️ CA classique"],["pct","📊 Armure en %"]].map(([k,l])=>'<button data-act="defmode" data-v="'+k+'" class="'+(dm===k?"on":"")+'">'+l+'</button>').join("")+'</div>')+''+
    (dm==="pct"?'<div class="big" style="grid-template-columns:1fr 1fr"><div><div class="small mute">Armure physique %</div><input type="number" min="0" max="'+cap+'" data-k="res.physique" data-t="n" value="'+resPct(c,"physique")+'"></div><div><div class="small mute">Armure magique %</div><input type="number" min="0" max="100" data-k="res.magique" data-t="n" value="'+resPct(c,"magique")+'"></div></div>'+
      '<div class="hint" data-d="defhint" style="margin-top:8px">'+defHint(c)+'</div>'+
      '<label class="f" style="margin-top:10px">Type d\'armure</label><select data-k="armure" data-rr>'+Object.keys(ARMORS).map(a=>'<option '+(c.armure===a?"selected":"")+'>'+a+'</option>').join("")+'</select><div class="hint">Armure physique maximum avec ce type : '+cap+' %.</div>'
     :'<div class="big" style="grid-template-columns:1fr"><div><div class="small mute">Classe d\'armure (CA)</div><input type="number" data-k="ca" data-t="n" value="'+c.ca+'">'+(bonusP(c,"ca")?'<div class="small pbon">+'+bonusP(c,"ca")+' particularité = '+(num(c.ca)+bonusP(c,"ca"))+'</div>':'')+'</div></div><div class="hint" style="margin-top:8px">Défense classique : une attaque touche si son jet atteint la CA. Les dégâts sont pris en entier.</div>')+'</div>'+
    '<div class="card"><div class="big" style="grid-template-columns:repeat('+(dm==="pct"?3:2)+',1fr)">'+(dm==="pct"?'<div><div class="small mute">CA</div><input type="number" data-k="ca" data-t="n" value="'+c.ca+'"></div>':'')+'<div><div class="small mute">Initiative</div><div class="v" data-d="init"></div></div><div><div class="small mute">Vitesse (m)</div><input type="number" data-k="vitesse" data-t="n" value="'+c.vitesse+'"></div></div>'+
    '<div class="grid g2" style="margin-top:10px">'+F("Bonus d'initiative","initBonus",c,"number",'data-t="n"')+F("Dés de vie","desVie",c,"text",'placeholder="ex : 3d10 + 8d8"')+'</div></div>'+
    '<div class="card"><h3>Jets contre la mort</h3>'+(RC().mort==="maison"?'<div class="hint" style="margin:-4px 0 8px">DD du prochain jet : <b style="font-size:18px">'+(10+num(c.tombe0)+num(c.dsSucc)+num(c.dsEch))+'</b> (10, +1 par jet déjà fait, +1 par fois où tu es déjà tombé à 0 PV)</div>':'')+'<div class="row" style="justify-content:space-between"><span class="small">Succès</span><div class="pips">'+[1,2,3].map(i=>'<button class="pip '+(c.dsSucc>=i?"on":"")+'" data-pip="dsSucc" data-v="'+i+'"></button>').join("")+'</div>'+
    '<span class="small">Échecs</span><div class="pips">'+[1,2,3].map(i=>'<button class="pip bad '+(c.dsEch>=i?"on":"")+'" data-pip="dsEch" data-v="'+i+'"></button>').join("")+'</div></div>'+
    '<div class="grid g2" style="margin-top:12px"><div><label class="f">Tombé à 0 PV</label><div class="counter"><button data-inc="tombe0" data-v="-1" data-min="0">−</button><input type="number" data-k="tombe0" data-t="n" value="'+c.tombe0+'"><button data-inc="tombe0" data-v="1">+</button></div></div>'+
    '<div><label class="f">Nombre de morts</label><div class="counter"><button data-inc="morts" data-v="-1" data-min="0">−</button><input type="number" data-k="morts" data-t="n" value="'+c.morts+'"><button data-inc="morts" data-v="1">+</button></div></div></div></div>'+
    '<div class="card"><h3>Résistances par élément</h3><div class="hint" style="margin:-4px 0 8px">'+(dm==="pct"?"Pourcentage retiré aux dégâts de ce type. Il apparaît alors dans le choix du type de dégâts.":"Pour mémoire : en CA classique, l\'appli ne retire rien aux dégâts.")+' 🛡️ = immunité : aucun dégât de ce type.</div>'+
    RES.filter(([k])=>k!=="physique"&&k!=="magique").map(([k,n])=>{const v=Math.min(num(c.res[k]||0),100),im=!!(c.immun||{})[k];
      return '<div class="res'+(im?" immune":"")+'"><span class="small">'+n+'</span><input type="range" min="0" max="100" step="1" data-k="res.'+k+'" data-t="n" value="'+v+'"'+(im?" disabled":"")+'>'+
        '<input type="number" class="respct" min="0" max="100" step="1" inputmode="numeric" data-k="res.'+k+'" data-t="n" value="'+v+'"'+(im?" disabled":"")+'><span class="small mute">%</span>'+
        '<button class="chip'+(im?" on":"")+'" data-immun="'+k+'" title="Immunité : aucun dégât de ce type">🛡️<span class="imtxt"> Immunité</span></button></div>'}).join("")+'</div>'+
    '<div class="card"><h3>États</h3><div class="chips">'+ETATS.map(e=>'<button class="chip '+(c.etats.includes(e)?"on":"")+'" data-etat="'+e+'">'+e+'</button>').join("")+'</div>'+
    '<label class="f" style="margin-top:12px">Épuisement (niveau 0 à 6)</label><div class="pips">'+[1,2,3,4,5,6].map(i=>'<button class="pip bad '+(c.epuisement>=i?"on":"")+'" data-pip="epuisement" data-v="'+i+'"></button>').join("")+'</div></div>'+
    atkEditor(c);}

  case "sorts": return '<div class="card"><h3>Incantation</h3><label class="f">Caractéristique d\'incantation</label><select data-k="sortCar">'+ABS.map(([k,n])=>'<option value="'+k+'" '+(c.sortCar===k?"selected":"")+'>'+n+'</option>').join("")+'</select>'+
    '<div class="big" style="margin-top:10px;grid-template-columns:1fr 1fr"><div><div class="small mute">DD des sorts</div><div class="v" data-d="dd"></div></div><div><div class="small mute">Attaque de sort</div><div class="v" data-d="satk"></div></div></div></div>'+
    '<div class="card"><h3>Emplacements de sorts</h3>'+((calcSlots(c).slots.length||calcSlots(c).pacte)?'<button class="btn sm" data-act="slotcalc" style="margin-bottom:8px">✨ Calculer selon les règles D&D</button>':'')+'<div class="hint" style="margin:-4px 0 6px">Indique le max, puis touche les ronds pour marquer ceux utilisés.</div>'+
    c.slots.map((s,i)=>'<div class="slot"><b>Niv '+(i+1)+'</b><input type="number" min="0" max="9" data-k="slots.'+i+'.max" data-t="n" data-rr value="'+s.max+'"><div class="pips">'+Array.from({length:num(s.max)},(_,j)=>'<button class="pip vio '+(s.used>j?"on":"")+'" data-slot="'+i+'" data-v="'+(j+1)+'"></button>').join("")+'</div></div>').join("")+
    // emplacements de pacte : seulement pour un occultiste (ou un perso qui en a déjà)
    ((c.classes||[]).some(x=>x.nom==="Occultiste")||num(c.pacte.max)>0?'<h3 style="margin-top:14px">Emplacements de pacte (occultiste)</h3><div class="grid g2">'+F("Niveau des emplacements","pacte.niv",c,"number",'data-t="n"')+F("Nombre","pacte.max",c,"number",'data-t="n" data-rr')+'</div>'+
    '<div class="pips" style="margin-top:8px">'+Array.from({length:num(c.pacte.max)},(_,j)=>'<button class="pip vio '+(c.pacte.used>j?"on":"")+'" data-pacte="'+(j+1)+'"></button>').join("")+'</div>':'')+
    '<button class="btn" data-act="rest" style="width:100%;margin-top:12px">🌙 Repos long ('+(RC().repos==="maison"?"niveau + Con en PV":"tout récupérer")+')</button></div>'+
    '<div class="card"><h3>Ressources de classe</h3><div class="hint" style="margin:-4px 0 6px">Ex : Inspiration bardique, Second souffle, Ki, Rage, Manifestation d\'écho…</div><div class="list">'+
    c.ressources.map((r,i)=>'<div class="it"><div class="grow"><input placeholder="Nom" data-k="ressources.'+i+'.nom" value="'+esc(r.nom)+'"><div class="row"><div class="counter"><button data-inc="ressources.'+i+'.act" data-v="-1" data-min="0">−</button><input type="number" data-k="ressources.'+i+'.act" data-t="n" value="'+r.act+'"><button data-inc="ressources.'+i+'.act" data-v="1">+</button></div><span class="mute">/</span><input type="number" style="width:56px" data-k="ressources.'+i+'.max" data-t="n" value="'+r.max+'"><select data-k="ressources.'+i+'.reset" style="flex:1"><option '+(r.reset==="Repos court"?"selected":"")+'>Repos court</option><option '+(r.reset==="Repos long"?"selected":"")+'>Repos long</option><option '+(r.reset==="Autre"?"selected":"")+'>Autre</option></select></div></div><button class="del" data-rm="ressources.'+i+'">✕</button></div>').join("")+
    '</div><button class="btn add" data-push="ressources">+ Ressource</button><button class="btn" data-act="short" style="width:100%;margin-top:8px">☕ Repos court</button></div>'+
    '<div class="card"><h3>Sorts connus / préparés</h3>'+compteursSorts(c)+sortViewSeg()+(sortView()==="cartes"?sortCards(c):'<div class="list">'+
    [...c.sorts.map((s,i)=>[s,i])].sort((a,b)=>num(a[0].niv)-num(b[0].niv)).map(([s,i])=>'<div class="it"><div class="grow"><div class="row"><input type="number" min="0" max="9" style="width:56px" data-k="sorts.'+i+'.niv" data-t="n" value="'+s.niv+'" title="Niveau (0 = tour de magie)"><input placeholder="Nom du sort" data-k="sorts.'+i+'.nom" value="'+esc(s.nom)+'"></div>'+
      '<div class="row small"><label class="row"><input type="checkbox" class="tog" data-k="sorts.'+i+'.prep" data-rr '+(s.prep?"checked":"")+'> '+(num(s.niv)?(s.prep?'<b style="color:var(--acc)">✓ Préparé</b>':'Préparé'):'Tour de magie (toujours prêt)')+'</label><label class="row"><input type="checkbox" class="tog" data-k="sorts.'+i+'.conc" '+(s.conc?"checked":"")+'> Concentration</label></div>'+
      '<input placeholder="Notes (portée, dégâts, durée…)" data-k="sorts.'+i+'.note" value="'+esc(s.note)+'"></div><button class="del" data-rm="sorts.'+i+'">✕</button></div>').join("")+
    '</div><button class="btn add" data-act="pickbib" data-bt="sort">📚 Depuis la bibliothèque</button><button class="btn add" data-push="sorts">+ Sort à la main</button><div class="hint">Niveau 0 = tour de magie.</div>')+'</div>';

  case "inv": {const mag=c.items.filter(x=>x.cat==="Équipé magique").length;
    return '<div class="card"><h3>Monnaie</h3><div class="grid g3">'+[["pp","Platine (PP)"],["po","Or (PO)"],["pe","Électrum (PE)"],["pa","Argent (PA)"],["pc","Cuivre (PC)"]].map(([k,n])=>F(n,"monnaie."+k,c,"number",'data-t="n"')).join("")+'</div>'+
    '<div class="hint">Total en PO : <b data-d="gold"></b></div>'+
    c.monnaieCustom.map((m,i)=>'<div class="row" style="margin-top:8px"><input placeholder="Autre monnaie (ex : FPO)" data-k="monnaieCustom.'+i+'.nom" value="'+esc(m.nom)+'"><input type="number" class="qty" data-k="monnaieCustom.'+i+'.val" data-t="n" value="'+m.val+'"><button class="del" data-rm="monnaieCustom.'+i+'">✕</button></div>').join("")+
    '<button class="btn add" data-push="monnaieCustom">+ Autre monnaie</button></div>'+
    '<div class="card"><h3>Objets</h3><div class="row small"><span style="flex:1">Objets magiques équipés : <b style="color:'+(mag>c.maxMagEquip?"var(--bad)":"var(--acc)")+'">'+mag+' / '+c.maxMagEquip+'</b></span><span class="mute">max</span><input type="number" class="qty" data-k="maxMagEquip" data-t="n" data-rr value="'+c.maxMagEquip+'"></div>'+
    '<div class="seg invtabs" style="margin-top:8px">'+INV_TABS.map(([k,l,ty])=>{const n=k==="equipe"?Object.keys(equipDe(c)).filter(z=>objSlot(c,z)).length:k==="tout"?c.items.length:c.items.filter(x=>ty.includes(typeObj(x))).length;return '<button data-act="invtab" data-v="'+k+'" class="'+((state.invTab||"equipe")===k?"on":"")+'">'+l+(k==="equipe"?"":" "+n)+'</button>'}).join("")+'</div>'+
    ((state.invTab||"equipe")==="equipe"?poupeeHTML(c)+'</div>'+particuHTML(c)+'<div class="card" style="display:none">':
    '<div class="seg" style="margin-top:8px">'+[["cartes","🃏 Cartes"],["liste","📋 Liste"]].map(([k,l])=>'<button data-act="invview" data-v="'+k+'" class="'+((state.invView||"cartes")===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
    (()=>{const ty=(INV_TABS.find(t=>t[0]===(state.invTab||"equipe"))||[])[2];const its=c.items.map((x,i)=>[x,i]).filter(([x])=>!ty||ty.includes(typeObj(x)));
      if(!its.length)return '<div class="empty"><div class="big1">🎒</div><p>Rien ici pour l\'instant.</p></div>';
      const grp=ty?[[null,its]]:CATS.map(cat=>[cat,its.filter(([x])=>x.cat===cat)]).filter(g=>g[1].length);
      return grp.map(([cat,L])=>(cat?'<div class="catt">'+cat+' ('+L.length+')</div>':'')+((state.invView||"cartes")==="cartes"?'<div class="deck bibdeck">'+L.map(([x,i],n)=>cardHtml(itemCarte(x,i),true,n,true,'data-itemk="'+i+'"')).join("")+'</div>':
        '<div class="list">'+L.map(([x,i])=>{const sl=slotDe(c,x);return '<div class="it">'+(x.img?'<img class="it-img" src="'+x.img+'" alt="" data-itemk="'+i+'">':'')+'<input type="number" class="qty" data-k="items.'+i+'.qty" data-t="n" value="'+x.qty+'"><div class="grow"><input placeholder="Objet" data-k="items.'+i+'.nom" value="'+esc(x.nom)+'">'+(x.rarete?'<div class="small mute">'+esc(x.rarete)+'</div>':'')+'<textarea class="it-note" placeholder="Effet / note" data-k="items.'+i+'.note" rows="'+Math.min(8,Math.max(1,Math.ceil(String(x.note||"").length/38)+String(x.note||"").split("\n").length-1))+'">'+esc(x.note)+'</textarea>'+
          '<div class="row" style="gap:6px"><select data-k="items.'+i+'.cat" data-rr style="flex:1">'+CATS.map(k=>'<option '+(k===x.cat?"selected":"")+'>'+k+'</option>').join("")+'</select><select data-k="items.'+i+'.type" data-rr style="flex:1">'+TYPES_OBJ.map(t=>'<option value="'+t[0]+'"'+(typeObj(x)===t[0]?" selected":"")+'>'+t[2]+' '+t[1]+'</option>').join("")+'</select></div>'+
          '<div class="small mute" style="margin-top:4px">Stats quand il est équipé :</div>'+statsEdit("items."+i,x.bonus,canEdit(c)&&!readOnly,'data-ibonus="'+i+'"')+
          (true?(sl?'<button class="btn sm" data-ppun="'+sl+'">🧍 Porté : '+SLOTS.find(z=>z[0]===sl)[1]+' · Retirer</button>':'<button class="btn sm pri" data-ppeq="'+i+'">🧍 Équiper</button>'):'')+'</div><button class="del" data-rm="items.'+i+'">✕</button></div>'}).join("")+'</div>')).join("")})())+
    '<div class="row" style="margin-top:12px"><select id="newcat" style="flex:1">'+CATS.map(k=>'<option>'+k+'</option>').join("")+'</select><button class="btn pri" data-act="additem">+ Objet</button><button class="btn" data-act="pickbib" data-bt="objet" title="Depuis la bibliothèque">📚</button></div></div>';}

  case "dons": return capacitesHTML(c)+'<div class="card"><h3>Dons, traits & capacités</h3><div class="list">'+c.dons.map((d,i)=>'<div class="it"><div class="grow"><input placeholder="Nom (ex : Pourfendeur)" data-k="dons.'+i+'.nom" value="'+esc(d.nom)+'"><textarea placeholder="Effet" data-k="dons.'+i+'.desc" style="min-height:60px">'+esc(d.desc)+'</textarea></div><button class="del" data-rm="dons.'+i+'">✕</button></div>').join("")+
    '</div><button class="btn add" data-push="dons">+ Don / trait</button></div>';

  case "perso": return '<div class="card"><h3>Stats personnalisées</h3><div class="hint" style="margin:-4px 0 8px">Ajoute les stats propres à ta campagne : jauges (corruption, faveur divine…), compteurs, textes ou cases à cocher.</div><div class="list">'+
    c.custom.map((s,i)=>{let w="";
      if(s.type==="jauge"){const p=num(s.max)?clamp(num(s.val)/num(s.max),0,1):0;w='<div class="bar"><i style="width:'+(p*100)+'%;background:'+(s.col||"var(--violet)")+'"></i><div class="t">'+num(s.val)+' / '+num(s.max)+'</div></div><div class="row"><div class="counter"><button data-inc="custom.'+i+'.val" data-v="-1" data-min="0">−</button><input type="number" data-k="custom.'+i+'.val" data-t="n" data-rr value="'+num(s.val)+'"><button data-inc="custom.'+i+'.val" data-v="1">+</button></div><span class="mute">max</span><input type="number" class="qty" data-k="custom.'+i+'.max" data-t="n" data-rr value="'+num(s.max)+'"></div>'}
      else if(s.type==="nombre")w='<div class="counter"><button data-inc="custom.'+i+'.val" data-v="-1">−</button><input type="number" data-k="custom.'+i+'.val" data-t="n" value="'+num(s.val)+'"><button data-inc="custom.'+i+'.val" data-v="1">+</button></div>';
      else if(s.type==="case")w='<label class="row"><input type="checkbox" class="tog" data-k="custom.'+i+'.val" '+(s.val?"checked":"")+'> Activé</label>';
      else w='<input placeholder="Valeur" data-k="custom.'+i+'.val" value="'+esc(s.val)+'">';
      return '<div class="it"><div class="grow"><div class="row"><input placeholder="Nom de la stat" data-k="custom.'+i+'.nom" value="'+esc(s.nom)+'"><span class="chip">'+s.type+'</span></div>'+w+'</div><button class="del" data-rm="custom.'+i+'">✕</button></div>'}).join("")+
    '</div><div class="row" style="margin-top:12px"><select id="ctype" style="flex:1"><option value="jauge">Jauge (actuel / max)</option><option value="nombre">Compteur</option><option value="texte">Texte</option><option value="case">Case à cocher</option></select><button class="btn pri" data-act="addcustom">+ Stat</button></div></div>';

  case "fam": return famPane(c);
  case "notes": return '<div class="card"><h3>Histoire du personnage</h3><textarea data-k="histoire" style="min-height:160px" placeholder="Passé, motivations, liens…">'+esc(c.histoire)+'</textarea></div>'+
    '<div class="card"><h3>Notes de campagne</h3><textarea data-k="notes" style="min-height:220px" placeholder="PNJ, quêtes, pactes, indices…">'+esc(c.notes)+'</textarea></div>';
  }
  return "";
}



function derive(){
  const c=cur();if(!c)return;
  document.querySelectorAll("[data-d]").forEach(el=>{
    const [k,a]=el.dataset.d.split(":");
    switch(k){
      case "title":el.textContent=c.nom;break;
      case "lvl":el.textContent=level(c);break;
      case "mod":el.textContent=sg(mod(carE(c,a)));break;
      case "ring":{const v=num(c.car[a]);el.style.width=clamp(v/30*100,0,100)+"%";el.style.background=abColor(v);break}
      case "save":el.textContent=sg(saveTot(c,a));break;
      case "sum":el.textContent=ABS.reduce((s,[x])=>s+num(c.car[x]),0);break;
      case "prof":el.textContent=sg(prof(c));break;
      case "skill":{const s=SKILLS.find(x=>x[0]===a);el.textContent=sg(skillTot(c,a,s[2]));break}
      case "pp":el.textContent=10+skillTot(c,"perception","sag");break;
      case "pi":el.textContent=10+skillTot(c,"intuition","sag");break;
      case "pinv":el.textContent=10+skillTot(c,"investigation","int");break;
      case "init":el.textContent=sg(mod(carE(c,"dex"))+num(c.initBonus));break;
      case "defhint":el.textContent=defHint(c);break;
      case "pvbar":{const p=c.pv.max?clamp(c.pv.act/c.pv.max,0,1):0;el.style.width=p*100+"%";el.style.background=barColor(p);break}
      case "tmpbar":{const t=c.pv.max?clamp(num(c.pv.temp)/c.pv.max,0,1):0;const p=c.pv.max?clamp(c.pv.act/c.pv.max,0,1):0;el.style.left=Math.min(p,1-t)*100+"%";el.style.width=t*100+"%";break}
      case "pvtxt":el.textContent=c.pv.act+" / "+c.pv.max+(num(c.pv.temp)?"  (+"+c.pv.temp+" temp)":"");break;
      case "res":el.textContent=num(c.res[a]||0)+"%";break;
      case "dd":el.textContent=8+prof(c)+mod(carE(c,c.sortCar));break;
      case "satk":el.textContent=sg(prof(c)+mod(carE(c,c.sortCar)));break;
      case "gold":{const m=c.monnaie;el.textContent=+(num(m.pp)*10+num(m.po)+num(m.pe)*.5+num(m.pa)*.1+num(m.pc)*.01).toFixed(2);break}
    }
  });
}

// ---------- Événements ----------
function rerenderPane(){const y=window.scrollY;if(state.view==="sheet"){const c=cur();const p=document.getElementById("pane");if(!p||!c)return;p.innerHTML=pane(c);derive()}else{const p=document.getElementById("hpane");if(p)p.innerHTML=homePane();if(state.home==="combat")derive()}lockRO();window.scrollTo(0,y)}
function schedule(c){save("persos",c.id)}
// Règle maison : l'armure retire un pourcentage des dégâts reçus (35 % d'armure physique = dégâts × 0,65)
const resPct=(c,t)=>{if(!t||t==="brut")return 0;if((c.immun||{})[t])return 100;const v=num((c.res||{})[t]||0);/* le plafond du type d'armure vaut pour la fiche ; les bonus (tatouage, objet équipé) s'ajoutent par-dessus */return Math.max(0,Math.min(100,Math.min(t==="physique"?(armCap(c.armure)):100,v)+bonusP(c,"res."+t)))};
// Deux systèmes de défense au choix par perso : CA classique, ou armure en pourcentage
const defMode=c=>RC().def!=="perso"?RC().def:c.defMode==="ca"||c.defMode==="pct"?c.defMode:((resPct(c,"physique")>0||resPct(c,"magique")>0)?"pct":"ca");
const defTxt=c=>defMode(c)==="pct"?"Armure "+resPct(c,"physique")+" / "+resPct(c,"magique")+" %":"CA "+c.ca;
const defCell=c=>defMode(c)==="pct"?'<div><small>Armure phys / mag</small><b>'+resPct(c,"physique")+' / '+resPct(c,"magique")+'<span style="font-size:11px"> %</span></b></div>':'<div><small>CA</small><b>'+c.ca+'</b></div>';
const defHint=c=>{const a=resPct(c,"physique"),b=resPct(c,"magique");return "Dégâts physiques × "+mulTxt(a)+(a?" (on retire "+a+" %)":"")+" · dégâts magiques × "+mulTxt(b)+(b?" (on retire "+b+" %)":"")+"."};
const dmgTypeOf=c=>state.dmgType||(resPct(c,"physique")>0?"physique":"brut");
const mulTxt=p=>String(Math.round(100-p)/100).replace(".",",");
function dmgHint(c,t){const p=resPct(c,t);if(t==="brut")return "Dégâts bruts : rien n'est retiré.";const n=(RES.find(r=>r[0]===t)||[0,t])[1].toLowerCase();if((c.immun||{})[t])return "Immunité "+n+" : aucun dégât.";return p?"Armure "+n+" "+p+" % : les dégâts sont multipliés par "+mulTxt(p)+".":"Aucune armure "+n+" réglée sur la fiche : dégâts entiers."}
function dmgTypeRow(c){if(defMode(c)!=="pct")return "";const t=dmgTypeOf(c);const opts=[["brut","Brut (sans armure)"]].concat(RES.filter(([k])=>k==="physique"||k==="magique"||resPct(c,k)>0).map(([k,n])=>[k,n+((c.immun||{})[k]?" (immunité)":" ("+resPct(c,k)+" %)")]));
  return '<div class="dmgt"><select id="dmgtype" aria-label="Type de dégâts">'+opts.map(([k,l])=>'<option value="'+k+'" '+(t===k?"selected":"")+'>'+l+'</option>').join("")+'</select><div class="hint" id="dmghint">'+dmgHint(c,t)+'</div></div>'}

// ---------- Dégâts détaillés par type ----------
// Un coup peut mêler plusieurs types (ex. 12 tranchant + 6 foudre). Chaque part est réduite par l'armure ou la résistance de son type,
// puis le total passe par le bouclier, les PV temporaires et enfin les PV.
const DMG_ICO={brut:"✊",physique:"🗡️",magique:"✨",feu:"🔥",froid:"❄️",foudre:"⚡",poison:"☠️",necrotique:"💀",radiant:"☀️",acide:"🧪",tonnerre:"💥",psychique:"🧠",force:"🌀"};
const dmgNom=t=>t==="brut"?"brut":((RES.find(r=>r[0]===t)||[0,t])[1]).toLowerCase();
// en CA classique, l'armure physique/magique en % ne compte pas (c'est la CA qui protège) ; les résistances par élément, si.
const dmgPct=(c,t)=>defMode(c)!=="pct"&&(t==="physique"||t==="magique")?((c.immun||{})[t]?100:0):resPct(c,t);
const dmgParts=()=>state.dmgParts&&state.dmgParts.length?state.dmgParts:(state.dmgParts=[{v:"",t:state.dmgType||"brut"}]);
function dmgCalc(c,parts){
  const L=parts.filter(x=>num(x.v)>0).map(x=>{const v=Math.abs(num(x.v)),p=dmgPct(c,x.t),fin=p>=100?0:roundD(v*(100-p)/100);return {v,t:x.t,p,fin,imm:!!(c.immun||{})[x.t]}});
  const tot=L.reduce((a,x)=>a+x.fin,0);let r=tot;const bq=Math.min(num((c.bouclier||{}).act),r);r-=bq;const tp=Math.min(num(c.pv.temp),r);r-=tp;const pv=Math.min(num(c.pv.act),r);
  return {L,brut:L.reduce((a,x)=>a+x.v,0),tot,bq,tp,pv,reste:Math.max(0,num(c.pv.act)-pv)};
}
function dmgPrevHTML(c){const k=dmgCalc(c,dmgParts());if(!k.L.length)return '<span class="mute">Entre les dégâts et leur type : le calcul s\'affiche ici.</span>';
  return k.L.map(x=>'<div class="dp-l"><span>'+DMG_ICO[x.t]+' '+x.v+' '+esc(dmgNom(x.t))+'</span><span class="dp-r">'+(x.imm?'immunité → <b>0</b>':x.p?'− '+x.p+' % ('+(defMode(c)==="pct"&&(x.t==="physique"||x.t==="magique")?"armure":"résistance")+') → <b>'+x.fin+'</b>':'→ <b>'+x.fin+'</b>')+'</span></div>').join("")+
    '<div class="dp-t"><span>Total subi</span><b>'+k.tot+'</b></div>'+
    ((k.bq||k.tp)?'<div class="dp-s">'+(k.bq?'🛡️ bouclier absorbe '+k.bq:'')+(k.bq&&k.tp?' · ':'')+(k.tp?'PV temporaires −'+k.tp:'')+'</div>':'')+
    '<div class="dp-s">PV : '+num(c.pv.act)+' → <b>'+k.reste+'</b></div>';}
function dmgBoxHTML(c){const P=dmgParts();const opts=t=>[["brut","Brut"]].concat(RES).map(([k,n])=>{const p=dmgPct(c,k);return '<option value="'+k+'" '+(t===k?"selected":"")+'>'+DMG_ICO[k]+' '+(k==="brut"?"Brut":n)+((c.immun||{})[k]?" (immunité)":p?" (−"+p+" %)":"")+'</option>'}).join("");
  return '<div class="dmgbox">'+P.map((x,i)=>'<div class="row dmg-l"><input type="number" inputmode="numeric" min="0" data-dmgv="'+i+'" value="'+esc(x.v)+'" placeholder="Dégâts" style="flex:1"><select data-dmgt="'+i+'" aria-label="Type de dégâts">'+opts(x.t)+'</select>'+(P.length>1?'<button class="ico" data-act="dmgrm" data-i="'+i+'" title="Retirer">✕</button>':'')+'</div>').join("")+
    '<button class="btn sm dmg-add" data-act="dmgadd">+ Autre type dans le même coup</button>'+
    '<div class="dmgprev" id="dmgprev">'+dmgPrevHTML(c)+'</div>'+
    '<div class="row" style="margin-top:8px"><button class="btn dmg-go" data-act="dmg" style="flex:1">Subir les dégâts</button><button class="btn heal-go" data-act="heal" style="flex:1">Soigner</button></div>'+
    dmgLogHTML(c)+'</div>';}
function dmgLogHTML(c){const L=(c.dmgLog||[]).slice(-6).reverse();if(!L.length)return "";
  return '<details class="dmglog"><summary>Derniers dégâts reçus</summary>'+L.map(e=>'<div class="dl-e"><small>'+new Date(e.ts).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+'</small><span>'+e.L.map(x=>DMG_ICO[x.t]+' '+x.v+(x.p?'<i> −'+x.p+' %</i>':'')+(x.v!==x.fin?' → '+x.fin:'')).join(' + ')+'</span><b>−'+e.tot+'</b></div>').join("")+'</details>';}
// ---------- Dés de vie ----------
const DV_CLASSE={Barbare:12,Guerrier:10,Paladin:10,"Rôdeur":10,Artificier:8,Barde:8,Clerc:8,Druide:8,Moine:8,Occultiste:8,Roublard:8,Ensorceleur:6,Magicien:6};
// Maximum par type de dé : d'après les classes et leurs niveaux, sinon d'après le texte « Dés de vie » (ex. 3d10 + 8d8)
function dvPool(c){const P={};(c.classes||[]).forEach(k=>{const d=DV_CLASSE[k.nom],n=num(k.niv);if(d&&n)P[d]=(P[d]||0)+n});
  if(!Object.keys(P).length)String(c.desVie||"").replace(/(\d+)\s*d\s*(\d+)/gi,(m,n,d)=>{P[d]=(P[d]||0)+num(n)});
  return Object.keys(P).map(Number).sort((a,b)=>b-a).map(d=>({d,max:P[d],reste:Math.max(0,P[d]-num((c.dvUsed||{})["d"+d]))}));}
function dvHTML(c){const L=dvPool(c);if(!L.length)return '<div class="dvbox"><div class="small mute">Dés de vie : ajoute tes classes (ou le champ « Dés de vie » plus bas) pour les suivre ici.</div></div>';
  const ed=canEdit(c);
  return '<div class="dvbox"><div class="dv-h"><b>🎲 Dés de vie</b><span class="small mute">'+L.reduce((a,x)=>a+x.reste,0)+' / '+L.reduce((a,x)=>a+x.max,0)+' restants</span></div>'+
    L.map(x=>'<div class="dv-l"><span class="dv-d">d'+x.d+'</span><div class="dv-pips">'+Array.from({length:x.max},(_,i)=>'<i class="'+(i<x.reste?"on":"")+'"></i>').join("")+'</div><span class="dv-n"><b>'+x.reste+'</b> / '+x.max+'</span>'+
      (ed?'<button class="btn sm" data-act="dvuse" data-v="'+x.d+'"'+(x.reste?'':' disabled')+' title="Lancer 1d'+x.d+' + Con et soigner">Dépenser</button><button class="ico" data-act="dvback" data-v="'+x.d+'"'+(x.reste<x.max?'':' disabled')+' title="Rendre un dé">↺</button>':'')+'</div>').join("")+
    '<div class="hint">Repos court : dépense des dés pour te soigner (1 dé + mod. Con). Repos long : tous les dés reviennent.</div></div>';}
const pvMaxE=c=>num(c.pv.max)+bonusP(c,"pvmax");
const bqMax=c=>Math.max(0,bonusP(c,"bouclier"));
function bouclierHTML(c){const mx=bqMax(c);if(!mx&&!num((c.bouclier||{}).act))return "";const a=Math.min(num((c.bouclier||{}).act),mx||num((c.bouclier||{}).act)),rg=bonusP(c,"regenbouclier");
  return '<div class="bqbox"><div class="row"><b style="flex:1">🛡️ Bouclier : '+a+' / '+mx+'</b>'+(canEdit(c)?'<button class="btn sm" data-act="bqfull" title="Début de combat">Remplir</button>'+(rg?'<button class="btn sm" data-act="bqregen">+'+rg+' % (tour)</button>':''):'')+'</div><div class="bar" style="height:10px;margin-top:6px"><i style="width:'+(mx?a/mx*100:0)+'%;background:#6fb7ff"></i></div><div class="small mute" style="margin-top:4px">Absorbe les dégâts avant les PV temporaires. À remplir au début du combat'+(rg?', régénère '+rg+' % du bouclier par tour':'')+'.</div></div>'}
function applyHP(c,v,heal){
  if(!heal){let r=v;const bq=num((c.bouclier||{}).act);if(bq){const u=Math.min(bq,r);c.bouclier.act=bq-u;r-=u;if(u)toast("🛡️ Le bouclier absorbe "+u)}const t=num(c.pv.temp);if(t){const u=Math.min(t,r);c.pv.temp=t-u;r-=u}const b=c.pv.act;c.pv.act=Math.max(0,c.pv.act-r);if(b>0&&c.pv.act===0){c.tombe0++;toast(c.nom+" tombe à 0 PV !")}}
  else{if(c.pv.act===0){c.dsSucc=0;c.dsEch=0}const sp=bonusP(c,"soins");if(sp)v=Math.round(v*(1+sp/100));c.pv.act=Math.min(pvMaxE(c),c.pv.act+v)}
}
app.addEventListener("focusout",()=>{if(pendingRender)setTimeout(()=>{const a=document.activeElement;if(a&&app.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;pendingRender=false;softRender()},60)});
app.addEventListener("input",e=>{
  const el=e.target;
  if(el.dataset.dmgv!==undefined){const P=dmgParts(),i=num(el.dataset.dmgv);if(P[i])P[i].v=el.value;const pc=el.closest("[data-cbp]")?S.persos.get(el.closest("[data-cbp]").dataset.cbp):(state.view==="sheet"?cur():S.persos.get(state.cbPerso));const h=document.getElementById("dmgprev");if(h&&pc)h.innerHTML=dmgPrevHTML(pc);return}
  if(el.id==="bibq"){state.bibQ=el.value;clearTimeout(rerenderPane.q);rerenderPane.q=setTimeout(()=>{rerenderPane();const i=document.getElementById("bibq");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250);return}
  if(el.id==="bibniv"){state.bibNiv=el.value;rerenderPane();return}
  if(el.id==="capcl"){state.capCl=el.value;state.capSous="";rerenderPane();return}
  if(el.id==="capsous"){state.capSous=el.value;rerenderPane();return}
  if(el.id==="capniv"){state.capNiv=el.value;rerenderPane();return}
  if(el.id==="bibcls"){state.bibCls=el.value;rerenderPane();return}
  if(readOnly)return;
  if(el.dataset.cinit||el.dataset.cpv||el.dataset.cpvmax){const id=el.dataset.cinit||el.dataset.cpv||el.dataset.cpvmax;const f=el.dataset.cinit?"init":el.dataset.cpv?"pv":"pvmax";const l=(G.combat.lignes||{})[id];if(!l)return;
    const v=el.value===""&&f==="init"?"":num(el.value);l[f]=v;
    if(f==="init"&&RC().initGroupe&&!l.persoId&&l.camp!=="allie"){const up={};Object.entries(G.combat.lignes).forEach(([k,x])=>{if(!x.persoId&&x.camp!=="allie"){x.init=v;up["lignes."+k+".init"]=v}});clearTimeout(cbTimers.foeinit);cbTimers.foeinit=setTimeout(()=>cbUpdate(up),600);
      document.querySelectorAll("[data-cinit]").forEach(i=>{const x=G.combat.lignes[i.dataset.cinit];if(i!==el&&x&&!x.persoId&&x.camp!=="allie")i.value=v});return}
    clearTimeout(cbTimers[id+f]);cbTimers[id+f]=setTimeout(()=>cbUpdate({["lignes."+id+"."+f]:v}),600);return}
  if(el.dataset.gk){const [col,id,path]=el.dataset.gk.split("|");const o=getObj(col,id);if(!o)return;let v=el.type==="checkbox"?el.checked:el.value;if(el.dataset.t==="n")v=num(v);setP(o,path,v);save(col,id);
    if(el.dataset.rr!==undefined&&el.type==="checkbox")rerenderPane();return}
  const k=el.dataset.k;if(!k)return;const c=cur();if(!c||!canEdit(c))return;
  let v=el.type==="checkbox"?el.checked:el.value;if(el.dataset.t==="n")v=num(v);
  if(/^res\./.test(k)&&k!=="res.physique"&&k!=="res.magique"){v=Math.max(0,Math.min(100,Math.round(num(v))));document.querySelectorAll('[data-k="'+k+'"]').forEach(x=>{if(x!==el||String(v)!==el.value&&el.value!=="")x.value=v})}
  setP(c,k,v);schedule(c);derive();
  if(el.dataset.rr!==undefined&&el.tagName!=="SELECT"&&el.type!=="checkbox"){clearTimeout(rerenderPane.t);rerenderPane.t=setTimeout(rerenderPane,500)}
});
app.addEventListener("change",e=>{
  if(e.target.dataset.actSel==="prmperso"){try{localStorage.setItem("fj_monperso",e.target.value)}catch(x){}toast("Perso principal enregistré");return}
  const el=e.target;const c=cur();
  if(el.dataset.dmgt!==undefined){const P=dmgParts(),i=num(el.dataset.dmgt);if(P[i])P[i].t=el.value;state.dmgType=el.value;const pc=el.closest("[data-cbp]")?S.persos.get(el.closest("[data-cbp]").dataset.cbp):(state.view==="sheet"?c:S.persos.get(state.cbPerso));const h=document.getElementById("dmgprev");if(h&&pc)h.innerHTML=dmgPrevHTML(pc);return}
  if(el.id==="dmgtype"){state.dmgType=el.value;const pc=el.closest("[data-cbp]")?S.persos.get(el.closest("[data-cbp]").dataset.cbp):(state.view==="sheet"?c:S.persos.get(state.cbPerso));const h=document.getElementById("dmghint");if(h&&pc)h.textContent=dmgHint(pc,el.value);return}
  if(el.dataset.file==="avatar"&&el.files[0]){loadAvatar(el.files[0]);return}
  if(el.dataset.file==="famav"&&el.files[0]&&c&&canEdit(c)){const i=num(el.dataset.i);loadAvatar(el.files[0],url=>{if(c.familiers&&c.familiers[i])c.familiers[i].avatar=url});return}
  if(el.dataset.gk&&el.dataset.rr!==undefined&&el.type!=="checkbox"){rerenderPane();return}
  if(el.dataset.msgperm!==undefined){if(!estMJ()||!remote)return;const k=el.dataset.msgperm;const L=MSG_BLOQ.filter(x=>x!==k);if(!el.checked)L.push(k);MSG_BLOQ=L;
    fs.setDoc(fs.doc(remote.db,"roles","messagerie"),{bloques:L,purge:PURGE}).then(()=>{toast(el.checked?"Discussion ouverte":"Discussion bloquée");majMsg(true)}).catch(()=>{toast("Réglage non enregistré");el.checked=!el.checked});return}
  if(!el.dataset.k||!c)return;
  if(/\.bonus\.\d+\.v$/.test(el.dataset.k)){rerenderPane();derive();return}
  {const mb=el.dataset.k.match(/^(.*\.bonus\.\d+)\.k$/);if(mb){const b=getP(c,mb[1]);if(b){b.v=STAT_OUI.includes(b.k)?1:(STAT_TXT.includes(b.k)||STAT_DE(b.k))?"":0;schedule(c)}rerenderPane();derive();return}}
  {const mk=el.dataset.k.match(/^classes\.(\d+)\.(niv|nom|sous)$/);if(mk)annonceNiveau(c,+mk[1])}
  if(el.tagName==="SELECT"||el.type==="checkbox"){if(el.dataset.rr!==undefined||el.dataset.k==="maitriseAuto"||el.dataset.k==="armure")rerenderPane()}
});
app.addEventListener("keydown",e=>{if(e.target&&e.target.id==="msgtxt"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();envoyerMsg()}});
app.addEventListener("input",e=>{const t=e.target;if(t&&t.id==="msgtxt"){t.style.height="auto";t.style.height=Math.min(t.scrollHeight,140)+"px"}});
app.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;const c=cur();const d=b.dataset;
  if(d.open){state.cur=d.open;state.view="sheet";state.tab="id";render();window.scrollTo(0,0);return}
  if(d.htab){if(d.htab==="messages"&&state.home!=="messages"){state.msgConv=null;state.msgAvec=null;state.msgG=null}tabIntro(d.htab);state.view="home";state.home=d.htab;render();window.scrollTo(0,0);return}
  if(d.tab){state.tab=d.tab;render();window.scrollTo(0,0);return}
  if(d.pf){state.persoFilter=d.pf;rerenderPane();return}
  if(d.bt&&!d.act){state.bibType=d.bt;state.bibNiv="";rerenderPane();return}
  if(d.immun){const c=cur();if(!c||!canEdit(c))return;c.immun=c.immun||{};c.immun[d.immun]=!c.immun[d.immun];if(!c.immun[d.immun])delete c.immun[d.immun];schedule(c);rerenderPane();toast(c.immun[d.immun]?"🛡️ Immunité ajoutée":"Immunité retirée");return}
  if(d.ptog!==undefined){const c=cur();if(!c||!canEdit(c))return;const p=(c.particu||[])[+d.ptog];if(!p)return;p.passif=d.v==="1";schedule(c);rerenderPane();derive();return}
  if(d.ibonus!==undefined){const c=cur();if(!c||!canEdit(c))return;const x=c.items[+d.ibonus];if(!x)return;(x.bonus=x.bonus||[]).push({k:"res.physique",v:5});schedule(c);rerenderPane();derive();return}
  if(d.pbonus!==undefined){const c=cur();if(!c||!canEdit(c))return;const p=(c.particu||[])[+d.pbonus];if(!p)return;(p.bonus=p.bonus||[]).push({k:"car.con",v:1});schedule(c);rerenderPane();derive();return}
  if(d.ppslot&&d.itemk===undefined){const c=cur();if(c&&canEdit(c))choixSlot(c,d.ppslot);return}
  if(d.ppeq!==undefined){const c=cur();if(c)choixEquip(c,+d.ppeq);return}
  if(d.ppun){const c=cur();if(c)desequiper(c,d.ppun);return}
  if(d.itemk!==undefined&&!d.act){const c=cur();const x=c&&c.items[+d.itemk];if(x)featModal(itemCarte(x,+d.itemk));return}
  if(d.capk!==undefined&&!d.act){const k=(state._capList||[])[+d.capk];if(k)featModal(k);return}
  if(d.bib){const b=getBib(d.bib);return b&&(b.srd||b.maison)?srdModal(b):bibModal(b)}
  if(d.act)return act(d.act,c,d);
  if(readOnly)return;
  if(d.dispo){const s=S.sessions.get(d.dispo);if(!s)return;s.dispo=s.dispo||{};const nv=DISPO[(DISPO.indexOf(s.dispo[d.p]||"")+1)%DISPO.length];s.dispo[d.p]=nv;upd("sessions",s.id,"dispo",d.p,nv);rerenderPane();return}
  if(d.delc){const [col,id]=d.delc.split("|");del(col,id);rerenderPane();return}
  if(d.rmj!==undefined){G.planning.joueurs.splice(num(d.rmj),1);save("groupe","planning",true);rerenderPane();return}
  if(!c||!(state.view==="sheet"||state.home==="combat")||!canEdit(c))return;
  if(d.color){c.couleur=d.color;schedule(c);render();return}
  if(d.inc){let v=num(getP(c,d.inc))+num(d.v);if(d.min!==undefined)v=Math.max(num(d.min),v);if(__NEO__&&/^ressources\.\d+\.act$/.test(d.inc)){const mx=num(getP(c,d.inc.replace(/act$/,"max")));if(mx>0)v=Math.min(mx,v)}setP(c,d.inc,v);schedule(c);
    const inp=b.parentElement.querySelector('input[data-k="'+d.inc+'"]');if(inp)inp.value=v;derive();if(d.inc.startsWith("custom.")||d.inc.startsWith("familiers.")||d.inc.startsWith("rep."))rerenderPane();return}
  if(d.prof){c.comp[d.prof]=(num(c.comp[d.prof]||0)+1)%3;schedule(c);rerenderPane();return}
  if(d.pip){const v=num(d.v);c[d.pip]=c[d.pip]===v?v-1:v;schedule(c);rerenderPane();return}
  if(d.slot!==undefined){const s=c.slots[num(d.slot)];const v=num(d.v);s.used=s.used===v?v-1:v;schedule(c);rerenderPane();return}
  if(d.pacte){const v=num(d.pacte);c.pacte.used=c.pacte.used===v?v-1:v;schedule(c);rerenderPane();return}
  if(d.etat){const i=c.etats.indexOf(d.etat);if(i>=0)c.etats.splice(i,1);else c.etats.push(d.etat);schedule(c);b.classList.toggle("on");return}
  if(d.rm){const ks=d.rm.split(".");const i=num(ks.pop());const arr=getP(c,ks.join("."));
    if(ks[0]==="classes"&&arr.length<=1){toast("Il faut au moins une classe");return}
    arr.splice(i,1);schedule(c);rerenderPane();return}
  if(d.push){const T={classes:{nom:"",sous:"",niv:1},attaques:{nom:"",bonus:"",degats:""},ressources:{nom:"",act:0,max:0,reset:"Repos long"},sorts:{niv:1,nom:"",prep:false,conc:false,note:""},dons:{nom:"",desc:""},monnaieCustom:{nom:"",val:0},des:{n:"1d6",type:""},fixe:{label:"",val:1,type:""},pct:{label:"",val:10,type:""},passifs:{label:"",val:0,type:"",applique:"arme",parTour:false,siType:"",note:""},familiers:FAM_T(),competences:{nom:"",bonus:0},capacites:{nom:"",desc:""}};
    let arr=getP(c,d.push);if(!Array.isArray(arr)){setP(c,d.push,[]);arr=getP(c,d.push)}arr.push(clone(T[d.push.split(".").pop()]));schedule(c);rerenderPane();return}
});
function act(a,c,d){
  if(a==="carteadd")return carteAddModal();
  if(a==="carteview")return carteView(d.id);
  if(a==="cartedel"){const k=CARTES.get(d.id);return confirmBox("Supprimer la carte « "+((k&&k.nom)||"")+" » pour tout le groupe ?",()=>{CARTES.delete(d.id);if(remote)enqueue(keyOf("groupe",d.id),()=>fs.deleteDoc(ref("groupe",d.id)));document.querySelectorAll(".modal").forEach(m=>m.remove());rerenderPane()},"Supprimer")}
  if(a==="back"){state.view="home";render();window.scrollTo(0,0);return}
  if(a==="io")return estMJ()?ioModal():toast("Réservé au MJ");
  if(a==="logout"){signOut(window.__auth).then(()=>location.reload());return}
  if(a==="seed"){act.seeding||(act.seeding=1,importSeed());return}
  if(a==="eco"||a==="ecoreset"||a==="sexp"||a==="cbperso"){combatAct(a,d);return}
  if(a==="cardopen"&&c){cardModal(c,d.key);return}
  if(a==="deckf"){state.deckF=d.f;rerenderPane();return}
  if(a==="defmode"&&c){c.defMode=d.v;schedule(c);rerenderPane();return}
  if((a==="famdmg"||a==="famheal"||a==="famdel"||a==="famgo")&&c){famAct(a,c,d);return}
  if((a==="clskit"||a==="clsres")&&c){clsAct(a,c,d);return}
  if(a==="cla"&&c){claAct(c,d.v);return}
  if(a==="sprep"&&c){if(!canEdit(c))return;const sp=c.sorts[num(d.i)];if(!sp)return;sp.prep=!sp.prep;schedule(c);rerenderPane();toast(sp.prep?"✓ "+sp.nom+" préparé":sp.nom+" n'est plus préparé");return}
  if((a==="repinit"||a==="repapply"||a==="repmeth"||a==="repoff")&&c){repAct(a,c,d);return}
  if(a==="rcfg"){if(readOnly)return;rgEnsure();const raw=d.v,v=raw==="true"?true:raw==="false"?false:raw;G.regles.cfg=Object.assign({},G.regles.cfg,{[d.k]:v});save("groupe","regles");rerenderPane();return}
  if(msgAct(a,d))return;
  if(a==="mjtab"){state.mjTab=d.v;rerenderPane();window.scrollTo(0,0);return}
  if(a==="rgadd"){rgEnsure();const ord=Math.max(-1,...Object.values(G.regles.items).map(r=>num(r.ord)))+1;G.regles.items["r"+uid()]={titre:"",texte:"",ord};save("groupe","regles");rerenderPane();setTimeout(()=>{const i=[...document.querySelectorAll('.rgc input')].pop();if(i)i.focus()},50);return}
  if(a==="rgdel"){const r=G.regles.items[d.id];confirmBox("Supprimer la règle « "+((r&&r.titre)||"sans nom")+" » pour tout le groupe ?",()=>{delete G.regles.items[d.id];save("groupe","regles");rerenderPane()});return}
  if(a==="prmtheme"){appliquerTheme(d.v);render();return}
  if(a==="prmtexte"){appliquerTexte(d.v);render();return}
  if(a==="prmvib"){vibOn=!vibOn;try{localStorage.setItem("fj_vib",vibOn?"1":"0")}catch(e){}if(vibOn)try{navigator.vibrate(40)}catch(e){}render();return}
  if(a==="sndtog"){sndOn=!sndOn;try{localStorage.setItem("fj_snd",sndOn?"1":"0")}catch(e){}rerenderPane();return}
  if(a==="fxtog"){fxOff=!fxOff;try{localStorage.setItem("fj_fx",fxOff?"0":"1")}catch(e){}document.body.classList.toggle("nofx",fxOff);rerenderPane();return}
  if(a==="bibview"){state.bibView=d.v;try{localStorage.setItem("fj_bibview",d.v)}catch(e){}rerenderPane();return}
  if(a==="sortview"){state.sortView=d.v;try{localStorage.setItem("fj_sortview",d.v)}catch(e){}rerenderPane();return}
  if(a==="tlreset"){state.turnLog=[];rerenderPane();return}
  if(a==="ptog"){const k="p_"+d.l;state.eco[k]=!state.eco[k];rerenderPane();return}
  if(a==="togpast"){state.showPast=!state.showPast;rerenderPane();return}
  if(readOnly)return;
  if(combatAct(a,d))return;
  if(a==="pdfimp")return importPdf();
  if(a==="invview"){state.invView=d.v;rerenderPane();return}
  if(a==="invtab"){state.invTab=d.v;rerenderPane();return}
  if(a==="bqfull"){c.bouclier={act:bqMax(c)};schedule(c);rerenderPane();toast("🛡️ Bouclier rempli : "+bqMax(c));return}
  if(a==="bqregen"){const mx=bqMax(c),add=Math.ceil(mx*bonusP(c,"regenbouclier")/100);c.bouclier={act:Math.min(mx,num((c.bouclier||{}).act)+add)};schedule(c);rerenderPane();toast("🛡️ +"+add+" bouclier");return}
  if(a==="addpart"){(c.particu=c.particu||[]).push({nom:"",zone:"Bras droit",passif:true,desc:"",bonus:[]});schedule(c);rerenderPane();return}
  if(a==="autoequip"){c.equip=Object.assign({},c.equip||{});let n=0;c.items.forEach(x=>{if(!/^equipe/.test(nrm(x.cat||"")))return;const s2=slotsPour(x).find(s=>!c.equip[s[0]]);if(s2){if(!x.id)x.id=uid();c.equip[s2[0]]=x.id;n++}});schedule(c);rerenderPane();toast("🧍 "+n+" objet"+(n>1?"s":"")+" placé"+(n>1?"s":""));return}
  if(a==="new"){const n=blank();S.persos.set(n.id,n);save("persos",n.id,true);state.cur=n.id;state.view="sheet";state.tab="id";render();return}
  if(a==="newbib")return bibModal(null);
  if(a==="addcommun"){const id=uid();S.commun.set(id,{id,nom:"",qty:1,note:"",porteur:""});save("commun",id,true);rerenderPane();return}
  if(a==="addjoueur"){G.planning.joueurs.push("");save("groupe","planning",true);rerenderPane();return}
  if(a==="addses"){const id=uid();S.sessions.set(id,{id,date:"",note:"",dispo:{}});save("sessions",id,true);rerenderPane();return}
  if(a==="addcourse"){const id=uid();S.courses.set(id,{id,nom:"",qui:"",fait:false});save("courses",id,true);rerenderPane();return}
  if(a==="clearcourses"){[...S.courses.values()].filter(x=>x.fait).forEach(x=>del("courses",x.id));rerenderPane();return}
  if(a==="grouprest"&&false)return confirmBox("Repos long pour tous les persos actifs : PV, emplacements et ressources au max ?",()=>{persos().filter(p=>!p.retire).forEach(p=>{longRest(p);save("persos",p.id,true)});rerenderPane();toast("Le groupe s'est reposé")},"Valider");
  if(!c)return;
  if(a==="mine"){if(c.ownerId&&c.ownerId!==myId)return;c.ownerId=myId||"";schedule(c);render();toast("C'est maintenant ton perso");return}
  if(!canEdit(c))return;
  if(a==="cast"){castSpell(c,+d.i);return}
  if(a==="atkopen"){attackModal(c,"list");return}
  if(a==="atknew"){c.attaques.push({nom:"",kind:"arme",main:"",carac:"dex",maitrise:true,modDegats:true,jetAttaque:true,bonusToucher:0,des:[{n:"1d8",type:"tranchant"}],fixe:[],pct:[],degats:""});schedule(c);rerenderPane();return}
  if(a==="atkstruct"){const x=c.attaques[+d.i];Object.assign(x,{main:"",carac:"dex",maitrise:true,modDegats:true,bonusToucher:0,des:[{n:"1d8",type:""}],fixe:[],pct:[]});schedule(c);rerenderPane();return}
  if(a==="atkpreset"){applyPreset(c);schedule(c);rerenderPane();toast("Actions de combat à jour : vérifie les dés de Kuroi Ventus");return}
  if(a==="slotcalc"){const r=calcSlots(c);return confirmBox("Mettre tes emplacements selon les règles D&D ? "+slotText(r)+".",()=>{applySlots(c);state.showCalc=false;schedule(c);rerenderPane();toast("Emplacements mis à jour")},"Appliquer")}
  if(a==="release"){c.ownerId="";schedule(c);render();toast("Fiche libérée");return}
  if(a==="pickbib")return pickBib(c,d.bt);
  if(a==="del")return confirmBox("Supprimer « "+c.nom+" » pour tout le groupe ? Action définitive. Tu peux aussi le marquer comme retiré.",()=>{del("persos",c.id);state.view="home";render();toast("Personnage supprimé")});
  if(a==="retire"){c.retire=!c.retire;schedule(c);rerenderPane();toast(c.retire?"Marqué comme retiré":"De retour dans le groupe");return}
  if(a==="dup"){const n=clone(c);n.id=uid();n.ownerId=myId||"";n.nom=c.nom+" (copie)";S.persos.set(n.id,n);save("persos",n.id,true);state.cur=n.id;render();toast("Copie créée");return}
  if(a==="rmavatar"){c.avatar="";schedule(c);render();return}
  if(a==="dmg"||a==="heal"){const P=dmgParts();
    if(a==="heal"){const v=P.reduce((t,x)=>t+Math.abs(num(x.v)),0);if(!v)return;sfx("soin");const av=c.pv.act;applyHP(c,v,true);toast("+"+(c.pv.act-av)+" PV")}
    else{const k=dmgCalc(c,P);if(!k.L.length)return;sfx("coup");applyHP(c,k.tot,false);
      c.dmgLog=(c.dmgLog||[]).concat([{ts:Date.now(),L:k.L.map(x=>({v:x.v,t:x.t,p:x.p,fin:x.fin})),tot:k.tot}]).slice(-10);
      toast(k.L.map(x=>DMG_ICO[x.t]+" "+(x.v===x.fin?x.fin:x.v+"→"+x.fin)).join(" + ")+" = −"+k.tot+" PV");state.dmgType=P[0].t}
    state.dmgParts=[{v:"",t:P[0].t}];schedule(c);rerenderPane();return}
  if(a==="dmgadd"){dmgParts().push({v:"",t:"brut"});rerenderPane();setTimeout(()=>{const L=document.querySelectorAll("[data-dmgv]");if(L.length)L[L.length-1].focus()},30);return}
  if(a==="dmgrm"){dmgParts().splice(num(d.i),1);rerenderPane();return}
  if(a==="dvuse"||a==="dvback"){const dd=num(d.v),k="d"+dd;c.dvUsed=c.dvUsed||{};const x=dvPool(c).find(z=>z.d===dd);if(!x)return;
    if(a==="dvback"){c.dvUsed[k]=Math.max(0,num(c.dvUsed[k])-1);schedule(c);rerenderPane();return}
    if(!x.reste){toast("Plus de d"+dd+" disponible");return}
    const r=1+Math.floor(Math.random()*dd),m=mod(carE(c,"con")),g=Math.max(1,r+m);c.dvUsed[k]=num(c.dvUsed[k])+1;const av=c.pv.act;applyHP(c,g,true);sfx("soin");
    toast("🎲 d"+dd+" : "+r+" "+(m>=0?"+ ":"− ")+Math.abs(m)+" (Con) = +"+(c.pv.act-av)+" PV");schedule(c);rerenderPane();return}
  if(a==="rest"){if(RC().repos==="maison"){const g=Math.max(1,level(c)+mod(carE(c,"con")));const m=modal('<h2>🌙 Repos long</h2><p>Tu regagnes <b>'+g+' PV</b> (niveau '+level(c)+' + Constitution '+sg(mod(carE(c,"con")))+'), et toute ta magie revient.</p><label class="row" style="gap:8px"><input type="checkbox" id="rbc" style="width:auto"> Bonnes conditions (lit, chaleur, repas) : PV ×2</label><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>Se reposer</button></div>');
      m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelector("[data-ok]").onclick=()=>{const pv=c.pv.act,gain=g*(m.querySelector("#rbc").checked?2:1);longRest(c);c.pv.act=Math.min(c.pv.max,Math.max(0,pv)+gain);schedule(c);m.remove();rerenderPane();toast("Repos long : +"+(c.pv.act-Math.max(0,pv))+" PV, magie récupérée")};return}
    longRest(c);schedule(c);rerenderPane();toast("Repos long terminé");return}
  if(a==="short"){c.pacte.used=0;c.ressources.forEach(r=>{if(r.reset==="Repos court")r.act=r.max;else if(UN_AU_REPOS_COURT.includes(r.nom))r.act=Math.min(num(r.max),num(r.act)+1)});schedule(c);rerenderPane();toast("Repos court : pacte et ressources récupérés");return}
  if(a==="additem"){const cat=document.getElementById("newcat").value;const ty=(INV_TABS.find(t=>t[0]===(state.invTab||"equipe"))||[])[2];c.items.push(Object.assign({cat,nom:"",qty:1,note:""},ty?{type:ty[0]}:{}));if(!ty)state.invTab="tout";state.invView="liste";schedule(c);rerenderPane();return}
  if(a==="addcustom"){const t=document.getElementById("ctype").value;c.custom.push({nom:"",type:t,val:t==="case"?false:(t==="texte"?"":0),max:10});schedule(c);rerenderPane();return}
}
const UN_AU_REPOS_COURT=["Rage","Forme sauvage","Conduit divin","Second souffle"];
function longRest(c){c.dvUsed={};if(c.claEtat){c.claEtat.rage=false;c.claEtat.marque=false}c.slots.forEach(s=>s.used=0);c.pacte.used=0;c.pv.act=c.pv.max;c.pv.temp=0;c.dsSucc=0;c.dsEch=0;c.epuisement=Math.max(0,c.epuisement-1);c.ressources.forEach(r=>r.act=r.max)}

// ---------- Bibliothèque ----------
function bibModal(b){
  const isNew=!b;const t=b?b.type:state.bibType;const o=b?clone(b):{id:uid(),type:t,nom:"",niv:1,ecole:"",temps:"1 action",portee:"",comp:"",duree:"Instantanée",conc:false,rituel:false,classes:"",desc:"",rarete:"Peu commun",harmo:false,typeObj:""};
  const fi=(l,k,ph,type)=>'<div><label class="f">'+l+'</label><input data-bk="'+k+'" type="'+(type||"text")+'" value="'+esc(o[k])+'" placeholder="'+(ph||"")+'"></div>';
  const ro=readOnly?"disabled":"";
  const m=modal('<h2>'+(isNew?"Nouveau ":"")+(t==="sort"?"sort":"objet")+'</h2><div class="grid">'+fi("Nom","nom")+
    (t==="sort"?'<div class="grid g2">'+fi("Niveau (0 = tour)","niv","","number")+'<div><label class="f">École</label><select data-bk="ecole"><option value=""></option>'+ECOLES.map(x=>'<option '+(o.ecole===x?"selected":"")+'>'+x+'</option>').join("")+'</select></div>'+fi("Temps d'incantation","temps")+fi("Portée","portee","18 m")+fi("Composantes","comp","V, S, M")+fi("Durée","duree")+'</div>'+
      '<div class="row"><label class="row small"><input type="checkbox" class="tog" data-bk="conc" '+(o.conc?"checked":"")+'> Concentration</label><label class="row small"><input type="checkbox" class="tog" data-bk="rituel" '+(o.rituel?"checked":"")+'> Rituel</label></div>'+fi("Classes","classes","Magicien, Occultiste…")
     :'<div class="grid g2">'+fi("Type","typeObj","Anneau, arme…")+'<div><label class="f">Rareté</label><select data-bk="rarete">'+RARETES.map(x=>'<option '+(o.rarete===x?"selected":"")+'>'+x+'</option>').join("")+'</select></div></div><label class="row small"><input type="checkbox" class="tog" data-bk="harmo" '+(o.harmo?"checked":"")+'> Harmonisation requise</label>')+
    '<div><label class="f">Description / effet</label><textarea data-bk="desc" style="min-height:120px">'+esc(o.desc)+'</textarea></div></div>'+
    '<div class="acts">'+(!isNew&&!readOnly?'<button class="btn bad" data-del style="margin-right:auto">Supprimer</button>':'')+'<button class="btn" data-x>'+(readOnly?"Fermer":"Annuler")+'</button>'+(readOnly?'':'<button class="btn pri" data-ok>Enregistrer</button>')+'</div>');
  if(readOnly)m.querySelectorAll("[data-bk]").forEach(e=>e.disabled=true);
  m.querySelector("[data-x]").onclick=()=>m.remove();
  const ok=m.querySelector("[data-ok]");if(ok)ok.onclick=()=>{m.querySelectorAll("[data-bk]").forEach(e=>{const k=e.dataset.bk;o[k]=e.type==="checkbox"?e.checked:(e.type==="number"?num(e.value):e.value)});
    if(!o.nom.trim()){toast("Donne un nom");return}S.biblio.set(o.id,o);save("biblio",o.id,true);m.remove();rerenderPane();toast("Enregistré dans la bibliothèque")};
  const dl=m.querySelector("[data-del]");if(dl)dl.onclick=()=>{m.remove();confirmBox("Supprimer « "+o.nom+" » de la bibliothèque ?",()=>{del("biblio",o.id);rerenderPane()})};
}
function pickBib(c,t){
  loadSRD();const mc=myClasses(c);let only=t==="sort"&&mc.length>0;
  const m=modal('<h2>📚 '+(t==="sort"?"Ajouter un sort":"Ajouter un objet")+'</h2><input id="pq" placeholder="Rechercher…" style="margin-bottom:8px">'+
    (t==="sort"?(mc.length?'<label class="row small" style="margin-bottom:6px"><input type="checkbox" class="tog" id="ponly" checked> Seulement les sorts de '+esc(mc.join(", "))+'</label>':'')+'<label class="row small" style="margin-bottom:8px"><input type="checkbox" class="tog" id="patk" checked> Créer l\'action d\'attaque si le sort fait des dégâts</label>':'')+
    '<div id="pl"></div><div class="acts"><button class="btn" data-x>Fermer</button></div>');
  const draw=()=>{const l=bibList(t,m.querySelector("#pq").value,"",only?mc:null).slice(0,60);
    m.querySelector("#pl").innerHTML=l.length?l.map(b=>{const bloc=t==="sort"?sortBloque(c,b):"";return '<button class="bib'+(bloc?" bloque":"")+'" data-pick="'+b.id+'"'+(bloc?' data-bloc="'+esc(bloc)+'"':'')+'><b>'+esc(b.nom)+'</b> <span class="tag">'+(t==="sort"?(num(b.niv)?"Niv "+num(b.niv):"Tour"):esc(b.rarete||""))+'</span>'+(bloc?' <span class="tag tag-bloc">🔒 '+esc(bloc)+'</span>':'')+(b.dmg?' <span class="tag" style="color:var(--warn)">'+esc(b.dmg.type)+'</span>':'')+'<div class="small mute">'+esc(t==="sort"?[b.ecole,b.portee,b.classes].filter(Boolean).join(" · "):(b.desc||"").slice(0,90))+'</div></button>'}).join(""):'<p class="mute small">Rien ne correspond.</p>'};
  draw();m.querySelector("#pq").oninput=draw;m.querySelector("[data-x]").onclick=()=>m.remove();
  const po=m.querySelector("#ponly");if(po)po.onchange=()=>{only=po.checked;draw()};
  m.querySelector("#pl").onclick=e=>{const bt=e.target.closest("[data-pick]");if(!bt)return;if(bt.dataset.bloc){toast("🔒 "+bt.dataset.bloc);return}const b=getBib(bt.dataset.pick);if(!b)return;
    if(t==="sort"){const pa=m.querySelector("#patk");const atk=addSortToPerso(c,b,pa&&pa.checked);toast(b.nom+" ajouté"+(atk?" (et aux attaques)":""))}
    else{c.items.push({cat:"Sac",nom:b.nom,qty:1,note:(b.desc||"").slice(0,300)});schedule(c);toast(b.nom+" ajouté")}
    rerenderPane()};
}
// ---------- Import d'une fiche PDF remplissable (fiche officielle D&D, D&D Beyond, fiches FR) ----------
let pdfCharge=null;
const PDF_K=k=>nrm(String(k)).replace(/[^a-z0-9]/g,"");
const PDF_CLS={barbarian:"Barbare",bard:"Barde",cleric:"Clerc",druid:"Druide",fighter:"Guerrier",monk:"Moine",paladin:"Paladin",ranger:"Rôdeur",rogue:"Roublard",sorcerer:"Ensorceleur",warlock:"Occultiste",wizard:"Magicien",artificer:"Artificier",
  barbare:"Barbare",barde:"Barde",clerc:"Clerc",druide:"Druide",guerrier:"Guerrier",moine:"Moine",rodeur:"Rôdeur",roublard:"Roublard",ensorceleur:"Ensorceleur",occultiste:"Occultiste",sorcier:"Occultiste",magicien:"Magicien",artificier:"Artificier"};
const PDF_RACE={human:"Humain",elf:"Elfe","high elf":"Haut-elfe","wood elf":"Elfe des bois","dark elf":"Drow",drow:"Drow",dwarf:"Nain","hill dwarf":"Nain des collines","mountain dwarf":"Nain des montagnes",halfling:"Halfelin",gnome:"Gnome","half-elf":"Demi-elfe","half elf":"Demi-elfe","half-orc":"Demi-orque","half orc":"Demi-orque",tiefling:"Tieffelin",dragonborn:"Drakéide",orc:"Orc",aasimar:"Aasimar",goliath:"Goliath"};
const PDF_DMG={slashing:"tranchant",piercing:"perforant",bludgeoning:"contondant",fire:"feu",cold:"froid",lightning:"foudre",thunder:"tonnerre",acid:"acide",poison:"poison",necrotic:"nécrotique",radiant:"radiant",psychic:"psychique",force:"force"};
const PDF_ARME={longsword:"Épée longue",shortsword:"Épée courte",greatsword:"Épée à deux mains",rapier:"Rapière",scimitar:"Cimeterre",dagger:"Dague",handaxe:"Hachette",battleaxe:"Hache d'armes",greataxe:"Hache à deux mains",warhammer:"Marteau de guerre",maul:"Maillet d'armes",mace:"Masse d'armes",quarterstaff:"Bâton",club:"Gourdin",greatclub:"Massue",spear:"Lance",javelin:"Javeline",trident:"Trident",glaive:"Coutille",halberd:"Hallebarde",pike:"Pique",whip:"Fouet",flail:"Fléau",morningstar:"Morgenstern",sickle:"Serpe",lance:"Lance d'arçon","light hammer":"Marteau léger","war pick":"Pic de guerre",shortbow:"Arc court",longbow:"Arc long","light crossbow":"Arbalète légère","heavy crossbow":"Arbalète lourde","hand crossbow":"Arbalète de poing",sling:"Fronde",dart:"Fléchette",net:"Filet",unarmed:"Mains nues","unarmed strike":"Frappe à mains nues"};
const PDF_SOUS={"path of the berserker":"Voie du Berserker","path of the world tree":"Voie de l'Arbre-monde","path of the wild heart":"Voie du Cœur sauvage","path of the zealot":"Voie du Fanatique",
  "college of lore":"Collège du Savoir","college of dance":"Collège de la Danse","college of glamour":"Collège du Glamour","college of valor":"Collège de la Vaillance",
  "life domain":"Domaine de la Vie","light domain":"Domaine de la Lumière","trickery domain":"Domaine de la Ruse","war domain":"Domaine de la Guerre",
  "circle of the land":"Cercle de la Terre","circle of the moon":"Cercle de la Lune","circle of the sea":"Cercle de la Mer","circle of the stars":"Cercle des Étoiles",
  "draconic sorcery":"Sorcellerie draconique","draconic bloodline":"Sorcellerie draconique","aberrant sorcery":"Sorcellerie aberrante","clockwork sorcery":"Sorcellerie mécanique","wild magic":"Magie sauvage",
  "champion":"Champion","battle master":"Maître de guerre","eldritch knight":"Chevalier occulte","psi warrior":"Guerrier psi",
  "evoker":"Évocateur","school of evocation":"Évocateur","abjurer":"Abjurateur","diviner":"Devin","illusionist":"Illusionniste",
  "warrior of the open hand":"Voie de la Paume","way of the open hand":"Voie de la Paume","warrior of shadow":"Guerrier de l'Ombre","warrior of the elements":"Guerrier des Éléments","warrior of mercy":"Guerrier de la Miséricorde",
  "fiend patron":"Fiélon","the fiend":"Fiélon","archfey patron":"Protecteur Archifée","celestial patron":"Protecteur Céleste","great old one patron":"Protecteur Grand Ancien",
  "oath of devotion":"Serment de Dévotion","oath of glory":"Serment de Gloire","oath of the ancients":"Serment des Anciens","oath of vengeance":"Serment de Vengeance",
  "hunter":"Chasseur","beast master":"Maître des bêtes","gloom stalker":"Traqueur des ténèbres","fey wanderer":"Vagabond féérique",
  "thief":"Voleur","assassin":"Assassin","arcane trickster":"Escroc arcanique","soulknife":"Âme acérée",
  "alchemist":"Alchimiste","armorer":"Armurier","artillerist":"Artilleur","battle smith":"Forgeron de guerre"};
const PDF_OBJ={"leather armor":"Armure de cuir","studded leather armor":"Armure de cuir clouté","hide armor":"Armure de peaux","chain shirt":"Chemise de mailles","scale mail":"Armure d'écailles","breastplate":"Cuirasse","half plate":"Demi-plate","chain mail":"Cotte de mailles","splint armor":"Clibanion","plate armor":"Harnois",shield:"Bouclier",torch:"Torche",torches:"Torches",rations:"Rations",rope:"Corde","hempen rope":"Corde en chanvre",bedroll:"Sac de couchage",backpack:"Sac à dos",waterskin:"Outre","tinderbox":"Boîte d'allume-feu","herbalism kit":"Kit d'herboriste","thieves' tools":"Outils de voleur","healer's kit":"Trousse de soins","explorer's pack":"Paquetage d'explorateur","dungeoneer's pack":"Paquetage d'exploration souterraine","priest's pack":"Paquetage d'ecclésiastique","scholar's pack":"Paquetage d'érudit","component pouch":"Sacoche à composantes","spellbook":"Grimoire","holy symbol":"Symbole sacré","druidic focus":"Focaliseur druidique","arcane focus":"Focaliseur arcanique",arrows:"Flèches",bolts:"Carreaux","potion of healing":"Potion de soins",crowbar:"Pied-de-biche",lantern:"Lanterne"};
const PDF_HIST={personalitytraits:"Traits de personnalité",ideals:"Idéaux",bonds:"Liens",flaws:"Défauts",backstory:"Histoire",allies:"Alliés"};
const PDF_CAR={for:["str","strength","force","for"],dex:["dex","dexterity","dexterite"],con:["con","constitution"],int:["int","intelligence"],sag:["wis","wisdom","sagesse","sag"],cha:["cha","charisma","charisme"]};
const pdfTrad=(t,D)=>{const k=nrm(String(t||"").trim());return D[k]||String(t||"").trim()};
const pdfMetres=v=>{const n=parseFloat(String(v).replace(",","."));if(!n)return 0;return /ft|feet|pieds|'/i.test(v)||n>=20?Math.round(n*0.3*2)/2:n};
// lit tous les champs et devine à quoi ils correspondent
function pdfAnalyse(F){
  const R={nom:"",joueur:"",race:"",historique:"",alignement:"",xp:0,classes:[],car:{},ca:0,vitesse:0,pvMax:0,pvAct:0,desVie:"",sortCar:"",monnaie:{},
    attaques:{},objets:[],sorts:[],dons:[],histoire:[],notes:[],inconnus:[],attaquesObj:[],itemsObj:[],formes:[],ressources:[]};
  const pris=new Set(),one=(keys,f)=>{for(const x of F){const k=PDF_K(x.nom);if(keys.includes(k)&&x.val!==""&&x.val!==false&&x.val!==true){f(String(x.val).trim(),x);pris.add(x.nom);return}}};
  one(["charactername","nomdupersonnage","nompersonnage","personnage","nom","name"],v=>R.nom=v);
  one(["playername","joueur","nomdujoueur"],v=>R.joueur=v);
  one(["race","species","espece","peuple"],v=>R.race=pdfTrad(v,PDF_RACE));
  one(["background","historique"],v=>R.historique=v);
  one(["alignment","alignement"],v=>R.alignement=v);
  one(["xp","experiencepoints","experience","pointsdexperience"],v=>R.xp=num(v));
  one(["ac","armorclass","ca","classedarmure"],v=>R.ca=num(v));
  one(["speed","vitesse"],v=>R.vitesse=pdfMetres(v));
  one(["hpmax","maxhp","hitpointmaximum","hpmaximum","pvmax","pointsdeviemax","pointsdeviemaximum"],v=>R.pvMax=num(v));
  one(["hpcurrent","currenthp","currenthitpoints","pvactuels","pv"],v=>R.pvAct=num(v));
  one(["hd","hdtotal","hitdice","totalhitdice","desdevie"],v=>R.desVie=v);
  one(["spellcastingability2","spellcastingability","caracteristiquedincantation"],v=>{const k=nrm(v).slice(0,3);for(const c in PDF_CAR)if(PDF_CAR[c].some(a=>a.startsWith(k)))R.sortCar=c});
  for(const c in PDF_CAR)one(PDF_CAR[c],v=>{const n=num(v);if(n>=1&&n<=30)R.car[c]=n});
  for(const [k,c] of [["cp","pc"],["sp","pa"],["ep","pe"],["gp","po"],["pp","pp"],["pc","pc"],["pa","pa"],["pe","pe"],["po","po"]])one([k],v=>R.monnaie[c]=num(v));
  // classe(s) : « Fighter 5 / Rogue 2 », « Druide 3 (Cercle de la Lune) »
  one(["classlevel","classandlevel","class","classe","classeetniveau","classeniveau"],v=>{
    String(v).split(/[\/,;]|\bet\b|\band\b/).forEach(p=>{const m=nrm(p).match(/([a-z]+)\s*(\(([^)]*)\))?\s*(\d+)?/);if(!m)return;const cl=PDF_CLS[m[1]];if(!cl)return;
      const sousL=sousClasses(cl),en=Object.keys(PDF_SOUS).find(k=>nrm(p).includes(k)),sous=sousL.find(x=>nrm(p).includes(nrm(x)))||(en&&sousL.includes(PDF_SOUS[en])?PDF_SOUS[en]:"");R.classes.push({nom:cl,sous,niv:Math.max(1,Math.min(20,num((p.match(/\d+/)||[1])[0])))})})});
  one(["level","niveau"],v=>{if(R.classes.length===1&&!/\d/.test(String(F.find(x=>PDF_K(x.nom).startsWith("class"))?.val||"")))R.classes[0].niv=Math.max(1,Math.min(20,num(v)))});
  for(const x of F){if(pris.has(x.nom)||x.val===""||x.val===false||x.val===true)continue;const k=PDF_K(x.nom),v=String(x.val).trim();if(!v)continue;let m;
    // armes : Wpn Name / Wpn1 AtkBonus / Wpn1 Damage (fiche officielle et D&D Beyond)
    if((m=k.match(/^(?:wpn|weapon|arme|attaque)(\d*)name(\d*)$/))||(m=k.match(/^(?:wpnname|weaponname|nomarme|nomattaque)(\d*)$/))){const i=num(m[1]||m[2])||1;(R.attaques[i]=R.attaques[i]||{}).nom=v}
    else if(m=k.match(/^(?:wpn|weapon|arme|attaque)(\d+)(?:atkbonus|attackbonus|bonus|toucher|atk)$/)){(R.attaques[+m[1]]=R.attaques[+m[1]]||{}).bonus=v}
    else if(m=k.match(/^(?:wpn|weapon|arme|attaque)(\d+)(?:damage|damagetype|degats|dmg)$/)){(R.attaques[+m[1]]=R.attaques[+m[1]]||{}).degats=v}
    else if(/^(spells?\d+|spellname\d*|sorts?\d+|nomsort\d*|cantrips?\d*|tours?demagie\d*)$/.test(k)){R.sorts.push(v)}
    else if(/^(equipment|equipement|eqname\d*|inventaire|inventory|treasure|tresor|objets?)$/.test(k)){v.split(/\n|;|,(?![^(]*\))/).map(t=>t.trim()).filter(Boolean).forEach(t=>R.objets.push(t))}
    else if(/^(featuresandtraits|feattraits|features|traits|capacites|aptitudes|capacitesettraits|featuresandtraits\d*|additionalfeatures)$/.test(k)){R.dons.push(...pdfDons(v))}
    else if(/^(personalitytraits|ideals|bonds|flaws|backstory|allies|traitsdepersonnalite|ideaux|liens|defauts|histoire)$/.test(k)){R.histoire.push((PDF_HIST[k]||x.nom.trim())+" : "+v)}
    else if(/^(proficiencieslang|proficiencies|languages|langues|maitrisesetlangues|autresmaitrises)$/.test(k)){R.notes.push("Maîtrises et langues : "+v)}
    else if(!/mod$|^st|check|^passive|^profbonus|^initiative|^hpt|^slots|^spellsavedc|^spellatk|image|symbol|^charactername\d|^\d+$/.test(k)&&v.length>1)R.inconnus.push(x.nom.trim()+" : "+v);
  }
  R.attaques=Object.values(R.attaques).filter(a=>a.nom);R.sorts=[...new Set(R.sorts)];
  return R;
}
// « Second souffle. Tu regagnes… » → {nom, desc}
function pdfObj(t){const q=t.match(/^(\d+)\s*x?\s+(.*)$|^(.*?)\s*[x×(]\s*(\d+)\)?$/i);return {cat:"Sac",nom:pdfTrad(q?(q[2]||q[3]).trim():t,PDF_OBJ),qty:q?num(q[1]||q[4])||1:1,note:""}}
function pdfDons(t){const L=[];String(t).split(/\n\s*\n|\n(?=\s*[•*\-–]\s)|\n(?=[A-ZÀ-Ý][^\n.:]{2,40}[.:])/).forEach(b=>{b=b.replace(/^\s*[•*\-–]\s*/,"").trim();if(!b)return;
  const m=b.match(/^([^.:\n]{2,45})[.:]\s*([\s\S]*)$/);L.push(m?{nom:m[1].trim(),desc:m[2].trim()}:{nom:b.slice(0,40),desc:b.length>40?b:""})});return L}
function pdfSort(nom){const n=String(nom).trim(),slug="srd-"+n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  return SRD.find(s=>s.id===slug)||SRD.find(s=>nrm(s.nom)===nrm(n))||MAISON.find(s=>nrm(s.nom)===nrm(n))||[...S.biblio.values()].find(s=>s.type==="sort"&&nrm(s.nom)===nrm(n))}
function pdfAttaque(c,a){
  const nom=pdfTrad(a.nom,PDF_ARME),dg=String(a.degats||""),bonus=num(String(a.bonus||"").replace("+",""));
  const des=[];dg.replace(/(\d+d\d+)\s*([+-]\s*\d+)?\s*([a-zA-Zéè]+)?/g,(m,d,f,t)=>{des.push({n:d,type:pdfTrad(t||"",PDF_DMG)});return m});
  const md=Math.max(mod(carE(c,"for")),mod(carE(c,"dex"))),car=bonus&&bonus===mod(carE(c,"dex"))+prof(c)&&bonus!==mod(carE(c,"for"))+prof(c)?"dex":bonus&&bonus===mod(carE(c,"for"))+prof(c)?"for":mod(carE(c,"dex"))>mod(carE(c,"for"))&&/arc|arbal|fronde|dague|rapi|fl[eé]chette|courte|bow|dart|dagger|rapier|sling/i.test(a.nom)?"dex":"for";
  const fx=(dg.match(/\d+d\d+\s*([+-]\s*\d+)/)||[])[1];
  return {nom,kind:"arme",main:"",carac:car,bonusToucher:0,maitrise:true,modDegats:!fx||num(fx.replace(/\s/g,""))===mod(carE(c,car)),jetAttaque:RC().toucher!=="auto",des:des.length?des:[],fixe:[],pct:[],cout:"",degats:dg?"Fiche PDF : "+(a.bonus?a.bonus+" pour toucher, ":"")+dg:""};
}
function importPdf(){
  if(readOnly)return toast("Lecture seule");loadSRD();
  const inp=document.createElement("input");inp.type="file";inp.accept="application/pdf,.pdf,application/json,.json";
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;
    if(/\.json$/i.test(f.name)||f.type==="application/json"){try{const o=JSON.parse(await f.text());if(!o||!o.jdrFable)throw 0;if(!SRD.length)try{SRD=await (await fetch("sorts-srd.json")).json()}catch(e){}pdfRevue(ficheJson(o),f.name)}catch(e){toast("Ce fichier n'est pas une fiche JDR Fable")}return}
    toast("📄 Lecture du PDF…");
    try{
      if(!pdfCharge)pdfCharge=new Promise((ok,ko)=>{const sc=document.createElement("script");sc.src="pdfimp.js";sc.onload=ok;sc.onerror=()=>{pdfCharge=null;ko()};document.head.appendChild(sc)});
      await pdfCharge;const F=await window.JDRPdf.champs(await f.arrayBuffer());
      if(!F.length)return modal('<h2>📄 PDF non remplissable</h2><p>Ce PDF n\'a pas de cases à remplir (c\'est un scan ou un PDF « à plat »). L\'appli ne peut lire que les fiches PDF remplissables, comme la fiche officielle D&D ou l\'export D&D Beyond.</p><div class="acts"><button class="btn" onclick="this.closest(\'.modal\').remove()">OK</button></div>');
      if(!SRD.length)try{SRD=await (await fetch("sorts-srd.json")).json()}catch(e){}
      pdfRevue(pdfAnalyse(F),f.name);
    }catch(e){toast("Impossible de lire ce PDF")}
  };inp.click();
}
// Fiche préparée au format JDR Fable (.json) : déjà rangée, on la met dans la même forme que l'analyse PDF
function ficheJson(o){const p=o.perso||{};
  return {json:1,cible:o.cible||[],nom:p.nom||"",joueur:p.joueur||"",race:p.race||"",historique:p.historique||"",alignement:p.alignement||"",xp:num(p.xp),classes:p.classes||[],car:p.car||{},
    ca:num(p.ca),vitesse:num(p.vitesse),pvMax:num(p.pv&&p.pv.max),pvAct:num(p.pv&&p.pv.act),desVie:p.desVie||"",sortCar:p.sortCar||"",monnaie:p.monnaie||{},armure:p.armure||"",res:p.res||null,avatar:p.avatar||"",
    attaquesObj:p.attaques||[],attaques:[],objets:[],itemsObj:p.items||[],sorts:(p.sorts||[]).map(x=>x.nom||x),dons:p.dons||[],formes:p.formesPerso||[],ressources:p.ressources||[],
    histoire:p.histoire?[p.histoire]:[],notes:p.notes?[p.notes]:[],inconnus:[]}}
function pdfRevue(R,fichier){
  const mine=persos().filter(c=>canEdit(c));
  const sOk=R.sorts.map(n=>({n,b:pdfSort(n)}));
  const ligne=(l,v)=>v?'<div class="pdf-l"><span>'+l+'</span><b>'+esc(v)+'</b></div>':'';
  const sec=(id,titre,n,det)=>n?'<label class="pdf-s"><input type="checkbox" class="tog" data-sec="'+id+'" checked> <b>'+titre+' ('+n+')</b><div class="small mute">'+esc(det)+'</div></label>':'';
  const m=modal('<h2>📄 '+(R.json?'Fiche à importer':'Fiche lue depuis le PDF')+'</h2><div class="small mute" style="margin-bottom:8px">'+esc(fichier)+' · vérifie avant de créer.</div>'+
    '<label class="f">Nom</label><input id="pn" value="'+esc(R.nom||"Perso importé")+'">'+
    '<div class="pdf-box">'+ligne("Classe",R.classes.map(x=>x.nom+(x.sous?" ("+x.sous+")":"")+" "+x.niv).join(" / ")||"non reconnue")+ligne("Espèce",R.race)+ligne("Historique",R.historique)+ligne("Alignement",R.alignement)+
      ligne("Caracs",Object.keys(R.car).length?["for","dex","con","int","sag","cha"].map(k=>k.toUpperCase()+" "+(R.car[k]||"?")).join(" · "):"")+ligne("CA",R.ca)+ligne("PV max",R.pvMax)+ligne("Vitesse",R.vitesse?String(R.vitesse).replace(".",",")+" m":"")+'</div>'+
    (R.json?sec("base","🧾 Identité, caracs, PV et défense",1,[R.race,R.classes.map(x=>x.nom+" "+x.niv).join(" / "),R.armure?"armure "+R.armure:"",R.pvMax?R.pvMax+" PV":""].filter(Boolean).join(" · "))+sec("avatar","🖼️ Portrait",R.avatar?1:0,"Image du perso"):"")+
    sec("atk","⚔️ Attaques",R.attaques.length+R.attaquesObj.length,R.attaques.map(a=>pdfTrad(a.nom,PDF_ARME)).concat(R.attaquesObj.map(a=>a.nom)).join(", "))+
    sec("sorts","✨ Sorts",R.sorts.length,sOk.map(x=>x.b?x.b.nom:x.n+" (?)").join(", ")+(sOk.some(x=>!x.b)?" · (?) = pas trouvé dans le Grimoire, ajouté tel quel":""))+
    sec("objx","🎒 Équipement",(R.itemsObj||[]).length,(R.itemsObj||[]).map(i=>i.nom).join(", "))+
    sec("formes","🐾 Formes sauvages du perso",(R.formes||[]).length,(R.formes||[]).map(b=>b.nom).join(", "))+
    sec("res","🔋 Ressources",(R.ressources||[]).length,(R.ressources||[]).map(r=>r.nom+" "+r.max).join(", "))+
    sec("obj","🎒 Objets",R.objets.length,R.objets.slice(0,12).map(t=>{const o=pdfObj(t);return (o.qty>1?o.qty+" × ":"")+o.nom}).join(", ")+(R.objets.length>12?"…":""))+
    sec("dons","🌀 Capacités et traits",R.dons.length,R.dons.map(d=>d.nom).join(", "))+
    sec("hist","📜 Personnalité et histoire",R.histoire.length,R.histoire.map(h=>h.split(" : ")[0]).join(", "))+
    sec("inc","📝 Autres cases remplies (dans les notes)",R.inconnus.length+R.notes.length,R.notes.concat(R.inconnus).slice(0,6).join(" · ")+(R.inconnus.length>6?"…":""))+
    '<label class="f" style="margin-top:10px">Où le mettre ?</label><select id="pcible"><option value="">✨ Nouvelle fiche</option>'+mine.map(c=>{const vise=(R.cible||[]).some(n=>nrm(n)===nrm(c.nom));return '<option value="add:'+c.id+'"'+(vise?" selected":"")+'>➕ Compléter « '+esc(c.nom)+' » (garde ses sorts, attaques…)</option><option value="rep:'+c.id+'">♻️ Remplacer « '+esc(c.nom)+' »</option>'}).join("")+'</select>'+
    '<div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>Créer la fiche</button></div>');
  const cib=m.querySelector("#pcible"),ok=m.querySelector("[data-ok]");
  const lib=()=>{ok.textContent=!cib.value?"Créer la fiche":cib.value.startsWith("add:")?"Compléter la fiche":"Remplacer la fiche"};cib.onchange=lib;lib();
  m.querySelector("[data-x]").onclick=()=>m.remove();
  ok.onclick=()=>{const on=k=>{const e=m.querySelector('[data-sec="'+k+'"]');return e&&e.checked};
    const go=()=>{
      const [mode,id]=cib.value.split(":"),old=id&&S.persos.get(id),ajout=mode==="add";
      const c=ajout?JSON.parse(JSON.stringify(old)):blank();
      if(old&&!ajout){c.id=old.id;c.ownerId=old.ownerId;c.couleur=old.couleur;c.avatar=old.avatar;c.familiers=old.familiers||[]}
      const nomL=m.querySelector("#pn").value.trim();
      const parNom=(L,A)=>{A.forEach(x=>{const ns=[x.nom].concat(x.remplace||[]).map(nrm);x=Object.assign({},x);delete x.remplace;const i=L.findIndex(y=>ns.includes(nrm(y.nom)));if(i>=0){L[i]=x;for(let j=L.length-1;j>i;j--)if(ns.includes(nrm(L[j].nom)))L.splice(j,1)}else L.push(x)});return L};
      if(!ajout||!R.json||on("base")){
        c.nom=nomL||c.nom||"Perso importé";if(R.joueur)c.joueur=R.joueur;if(R.race)c.race=R.race;if(R.historique)c.historique=R.historique;if(R.alignement)c.alignement=R.alignement;if(R.xp)c.xp=R.xp;
        if(R.classes.length)c.classes=R.classes;Object.assign(c.car,R.car);if(R.ca)c.ca=R.ca;if(R.vitesse)c.vitesse=R.vitesse;if(R.armure)c.armure=R.armure;if(R.res){c.res=c.res||{};Object.assign(c.res,R.res)}
        if(R.pvMax){c.pv.max=R.pvMax;c.pv.act=R.pvAct&&R.pvAct<=R.pvMax?R.pvAct:R.pvMax}if(R.desVie)c.desVie=R.desVie;Object.assign(c.monnaie,R.monnaie);
        // classes 2024 : caractéristique d'incantation, emplacements et ressources (rage, forme sauvage…)
        const lanc=c.classes.find(x=>CLASSES_2024[x.nom]&&CLASSES_2024[x.nom].lanceur);c.sortCar=R.sortCar||(lanc&&CLASSES_2024[lanc.nom].car)||c.sortCar;
        if(lanc)applySlots(c);
        c.classes.forEach(x=>{x.nivVu=x.niv;if(CLASSES_2024[x.nom])ressourcesClasse(x.nom,x.niv,c).forEach(r=>{if(!c.ressources.some(y=>y.nom===r.nom))c.ressources.push({nom:r.nom,act:r.max,max:r.max,reset:r.reset})})});
      }else if(nomL)c.nom=nomL;
      if(on("avatar")&&R.avatar)c.avatar=R.avatar;
      if(on("atk")){const A=R.attaques.map(a=>pdfAttaque(c,a)).concat(R.attaquesObj);c.attaques=ajout?parNom(c.attaques,A):A}
      if(on("sorts"))sOk.forEach(x=>{if(c.sorts.some(y=>nrm(y.nom)===nrm(x.b?x.b.nom:x.n)))return;if(x.b)addSortToPerso(c,x.b,true);else c.sorts.push({niv:1,nom:x.n,prep:false,conc:false,note:"Importé (pas trouvé dans le Grimoire, vérifie le niveau)."})});
      if(on("obj")){const A=R.objets.map(pdfObj);c.items=ajout?parNom(c.items,A):A}
      if(on("objx"))c.items=ajout?parNom(c.items,R.itemsObj):R.itemsObj.slice();
      if(on("dons"))c.dons=ajout?parNom(c.dons,R.dons):R.dons;
      if(on("formes"))c.formesPerso=parNom(ajout?(c.formesPerso||[]):[],R.formes);
      if(on("res"))c.ressources=parNom(c.ressources,R.ressources.map(r=>Object.assign({act:r.max},r)));
      if(on("hist")){const h=R.histoire.join("\n\n");c.histoire=ajout&&c.histoire&&!c.histoire.includes(h)?c.histoire+"\n\n"+h:h}
      if(on("inc")){const t=["Importé depuis « "+fichier+" »"].concat(R.notes,R.inconnus).join("\n");c.notes=ajout&&c.notes?c.notes+"\n\n"+t:t}
      S.persos.set(c.id,normPerso(c));save("persos",c.id,true);m.remove();state.cur=c.id;state.view="sheet";state.tab="id";render();
      toast("📄 Fiche « "+c.nom+" » "+(ajout?"complétée":old?"remplacée":"créée"));
    };
    if(cib.value.startsWith("rep:"))confirmBox("Remplacer toute la fiche « "+esc(S.persos.get(cib.value.slice(4)).nom)+" » ? Ses sorts, attaques et objets actuels seront effacés.",go,"Remplacer");else go();
  };
}
// ---------- Classes D&D 2024 : capacités par niveau, kit de départ, ressources, sorts accessibles ----------
const listeSorts=x=>/occulte|arcanique/i.test(x.sous||"")&&(x.nom==="Guerrier"||x.nom==="Roublard")?"Magicien":x.nom;
function sortBloque(c,b){
  const niv=num(b.niv);if(!niv)return "";
  const cls=c.classes.filter(x=>CLASSES_2024[x.nom]);if(!cls.length)return "";
  const lanceurs=cls.filter(x=>niveauSortMax(x.nom,x.niv,x.sous)>=0||CLASSES_2024[x.nom].lanceur);
  if(!lanceurs.length)return "Ta classe ne lance pas de sorts";
  const surListe=lanceurs.filter(x=>(b.classes||"").includes(listeSorts(x)));
  const ref=surListe.length?surListe:lanceurs;
  if(Math.max(...ref.map(x=>niveauSortMax(x.nom,x.niv,x.sous)))>=niv)return "";
  for(const x of ref){for(let L=num(x.niv)+1;L<=20;L++)if(niveauSortMax(x.nom,L,x.sous)>=niv)return "Disponible au niveau "+L+" de "+x.nom}
  return "Hors de portée de ta classe";
}
function compteursSorts(c){
  const cls=c.classes.filter(x=>CLASSES_2024[x.nom]&&(nbTours(x.nom,x.niv)||nbPrepares(x.nom,x.niv)));if(!cls.length)return "";
  const T=cls.reduce((t,x)=>t+nbTours(x.nom,x.niv),0),P=cls.reduce((t,x)=>t+nbPrepares(x.nom,x.niv),0);
  const t=c.sorts.filter(x=>!num(x.niv)&&x.nom).length,p=c.sorts.filter(x=>num(x.niv)&&x.prep&&x.nom).length;
  const B=(lbl,v,m)=>'<span class="cpt'+(v>m?" trop":v===m?" plein":"")+'">'+lbl+' <b>'+v+' / '+m+'</b></span>';
  const mx=Math.max(...cls.map(x=>niveauSortMax(x.nom,x.niv,x.sous)));
  return '<div class="cpt-sorts">'+(T?B("Tours de magie",t,T):"")+(P?B("Sorts préparés",p,P):"")+(mx>0?'<span class="cpt">Jusqu\'au niveau <b>'+mx+'</b></span>':"")+'</div>';
}
function resDiff(c,x){
  const C=CLASSES_2024[x.nom];
  if(C&&C.lanceur){const r=calcSlots(c);if(r.slots.some((v,k)=>num((c.slots[k]||{}).max)!==v)||c.slots.slice(r.slots.length).some(z=>num(z.max)))return true;
    const lanc=c.classes.find(y=>CLASSES_2024[y.nom]&&CLASSES_2024[y.nom].lanceur);if(lanc===x&&c.sortCar!==C.car)return true}
  return ressourcesClasse(x.nom,x.niv,c).some(r=>{const e=c.ressources.find(y=>y.nom===r.nom);return !e||num(e.max)!==r.max||e.reset!==r.reset})}
function capacitesHTML(c){
  return c.classes.map((x,i)=>{const C=CLASSES_2024[x.nom];if(!C||!num(x.niv))return "";
    const {acquises,aVenir}=capacitesClasse(x.nom,x.niv,x.sous),R=ressourcesClasse(x.nom,x.niv,c);
    const kitManque=kitClasse(x.nom).some(k=>!c.attaques.some(a=>a.nom===k.nom));
    const note=num(x.niv)>=3&&!x.sous?'<div class="hint cap-hint">Niveau 3 atteint : choisis ta sous-classe dans l\'onglet 🪪 Identité.</div>'
      :x.sous&&!sousLibre(x.nom,x.sous)?'<div class="hint cap-hint">Les capacités de « '+esc(x.sous)+' » ne sont pas encore dans l\'appli : ajoute-les dans Dons ci-dessous.</div>':"";
    return '<div class="card capc"><h3>'+esc(x.nom)+' <span class="cniv-h">niv. '+num(x.niv)+'</span>'+(x.sous?' <span class="small mute">· '+esc(x.sous)+'</span>':'')+'</h3>'+note+
      (R.length?'<div class="res-chips">'+R.map(r=>'<span class="res-chip" title="'+esc(r.note)+'">'+esc(r.nom)+' <b>'+r.max+'</b> <i>'+(r.reset==="Repos court"?"repos court":"repos long")+'</i></span>').join("")+'</div>':'')+
      ((resDiff(c,x)||kitManque)&&canEdit(c)?'<div class="row cap-acts">'+(resDiff(c,x)?'<button class="btn pri sm" data-act="clsres" data-i="'+i+'">🔄 Mettre à jour pour le niveau '+num(x.niv)+'</button>':'')+(kitManque?'<button class="btn sm" data-act="clskit" data-i="'+i+'">⚔️ Ajouter le kit de départ</button>':'')+'</div>':'')+
      '<div class="cap-list">'+acquises.map(f=>'<details class="capi"><summary><span class="cniv">'+f[0]+'</span>'+esc(f[1])+(f[3]?' <span class="tag">'+esc(f[3])+'</span>':'')+'</summary><p>'+esc(f[2])+'</p></details>').join("")+'</div>'+
      (aVenir.length?'<div class="cap-next">'+aVenir.slice(0,3).map(f=>'<div>🔒 <b>Niv. '+f[0]+'</b> '+esc(f[1])+'</div>').join("")+'</div>':'')+'</div>';
  }).join("");
}
function annonceNiveau(c,i){
  const x=c.classes[i];if(!x||!CLASSES_2024[x.nom])return;const n=num(x.niv),vu=num(x.nivVu);
  if(vu&&n>vu){const nv=capacitesClasse(x.nom,n,x.sous).acquises.filter(f=>f[0]>vu);if(nv.length)toast("✨ "+x.nom+" niv. "+n+" : "+nv.map(f=>f[1]).filter((v,k,A)=>A.indexOf(v)===k).join(", ")+" (voir ⭐ Dons)")}
  x.nivVu=n;schedule(c);
}
function clsAct(a,c,d){
  if(!canEdit(c))return;const x=c.classes[num(d.i)];if(!x)return;
  if(a==="clskit"){let n=0;kitClasse(x.nom).forEach(k=>{if(!c.attaques.some(z=>z.nom===k.nom)){k.jetAttaque=RC().toucher!=="auto"&&k.kind!=="autre";c.attaques.push(k);n++}});schedule(c);rerenderPane();toast(n?"⚔️ "+n+" attaque(s) ajoutée(s) dans l'onglet Combat":"Kit déjà en place");return}
  if(a==="clsres"){
    // lanceur de sorts : bonne caractéristique d'incantation et emplacements selon le niveau
    const C=CLASSES_2024[x.nom],lanc=c.classes.find(y=>CLASSES_2024[y.nom]&&CLASSES_2024[y.nom].lanceur);
    if(C.lanceur&&lanc===x)c.sortCar=C.car;
    if(C.lanceur)applySlots(c);
    if(x.nom==="Moine")c.attaques.forEach(z=>{if(/arts martiaux/i.test(z.nom||"")&&z.des&&z.des[0])z.des[0].n=deMoine(clv(c,"Moine"))});
    ressourcesClasse(x.nom,x.niv,c).forEach(r=>{const e=c.ressources.find(y=>y.nom===r.nom);
      if(!e)c.ressources.push({nom:r.nom,act:r.max,max:r.max,reset:r.reset});
      else{const plein=num(e.act)>=num(e.max);e.max=r.max;e.reset=r.reset;if(plein||num(e.act)>r.max)e.act=r.max}});
    schedule(c);rerenderPane();toast("🔄 "+x.nom+" à jour : ressources"+(C.lanceur?", emplacements de sorts et caractéristique d'incantation":""));return}
}
// ---------- Répartition des points de caractéristiques (règles 2024) ----------
const CK=["for","dex","con","int","sag","cha"],CN={for:"FOR",dex:"DEX",con:"CON",int:"INT",sag:"SAG",cha:"CHA"};
const COUT={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9},TABLEAU=[15,14,13,12,10,8];
// améliorations de caractéristique gagnées : niv. 4, 8, 12, 16 de chaque classe (+6 et 14 guerrier, +10 roublard)
function asiGagnees(c){const L=[];c.classes.forEach(x=>{if(!CLASSES_2024[x.nom])return;const pal=[4,8,12,16].concat(x.nom==="Guerrier"?[6,14]:[],x.nom==="Roublard"?[10]:[]).sort((a,b)=>a-b);
  pal.forEach(n=>{if(num(x.niv)>=n)L.push(x.nom+" "+n)})});return L}
const donsEpiques=c=>c.classes.filter(x=>num(x.niv)>=19&&CLASSES_2024[x.nom]).length;
function repartitionHTML(c){
  if(!c.rep)return canEdit(c)?'<div class="card rep"><h3>🧮 Répartition des points</h3><div class="hint" style="margin-bottom:10px">Calcule les points auxquels ton perso a droit (règles 2024) : achat de 27 points ou tableau standard, bonus d\'historique, et améliorations gagnées avec les niveaux.</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri sm" data-act="repinit" data-v="achat">Nouveau perso (tout à 8)</button><button class="btn sm" data-act="repinit" data-v="actuel">Partir de mes caracs actuelles</button></div></div>':"";
  const R=c.rep,M=R.meth,A=asiGagnees(c),nA=A.length,dons=Math.min(nA,num(R.dons)),ptsA=2*(nA-dons);
  const coutT=CK.reduce((t,k)=>t+(COUT[num(R.base[k])]??99),0),hT=CK.reduce((t,k)=>t+num(R.hist[k]),0),aT=CK.reduce((t,k)=>t+num(R.asi[k]),0);
  const tabOk=M!=="tableau"||CK.map(k=>num(R.base[k])).sort((a,b)=>b-a).join()===TABLEAU.join();
  const histOk=hT===3&&CK.every(k=>num(R.hist[k])<=2);
  const tot=k=>num(R.base[k])+num(R.hist[k])+num(R.asi[k]);
  const jauge=(lbl,v,m,ok,aide)=>'<div class="rj'+(v>m||!ok?" trop":v===m?" ok":"")+'"><span>'+lbl+'</span><b>'+v+' / '+m+'</b><small>'+aide+'</small></div>';
  const baseCell=k=>M==="achat"?'<select data-k="rep.base.'+k+'" data-t="n" data-rr>'+[8,9,10,11,12,13,14,15].map(v=>'<option value="'+v+'"'+(num(R.base[k])===v?" selected":"")+'>'+v+' ('+COUT[v]+' pt'+(COUT[v]>1?"s":"")+')</option>').join("")+'</select>'
    :M==="tableau"?'<select data-k="rep.base.'+k+'" data-t="n" data-rr>'+TABLEAU.map(v=>'<option'+(num(R.base[k])===v?" selected":"")+'>'+v+'</option>').join("")+'</select>'
    :'<input type="number" data-k="rep.base.'+k+'" data-t="n" data-rr value="'+num(R.base[k])+'">';
  return '<div class="card rep"><h3>🧮 Répartition des points</h3>'+
    '<div class="seg">'+[["achat","Achat 27 pts"],["tableau","Tableau standard"],["libre","Dés / libre"]].map(([k,l])=>'<button data-act="repmeth" data-v="'+k+'" class="'+(M===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
    '<div class="rjauges">'+(M==="achat"?jauge("Achat de points",coutT,27,coutT<=27,"Valeurs de 8 à 15"):M==="tableau"?jauge("Tableau standard",tabOk?6:0,6,tabOk,"15, 14, 13, 12, 10, 8 une fois chacun"):"")+
      jauge("Historique",hT,3,histOk,"+2 et +1, ou +1 / +1 / +1")+
      (nA?jauge("Améliorations",aT,ptsA,aT<=ptsA,nA+" gagnée"+(nA>1?"s":"")+" ("+A.join(", ")+")"+(dons?" dont "+dons+" prise"+(dons>1?"s":"")+" en don":"")):'<div class="rj"><span>Améliorations</span><b>—</b><small>La 1re arrive au niveau 4</small></div>')+'</div>'+
    (nA?'<div class="row small rep-dons">Améliorations prises en <b>don</b> à la place : <div class="rcpt"><button data-inc="rep.dons" data-v="-1" data-min="0">−</button><input type="number" data-k="rep.dons" data-t="n" data-rr value="'+dons+'"><button data-inc="rep.dons" data-v="1">+</button></div></div>':'')+
    (donsEpiques(c)?'<div class="hint">Niveau 19 : un <b>don épique</b> en plus (+1 à une carac, jusqu\'à 30).</div>':'')+
    '<div class="rtab"><div class="rh"><span></span><span>Base</span><span>Historique</span><span>Améliorations</span><span>Total</span></div>'+
    CK.map(k=>{const t=tot(k);return '<div class="rr"><b>'+CN[k]+'</b>'+baseCell(k)+
      '<select data-k="rep.hist.'+k+'" data-t="n" data-rr>'+[0,1,2].map(v=>'<option value="'+v+'"'+(num(R.hist[k])===v?" selected":"")+'>+'+v+'</option>').join("")+'</select>'+
      '<div class="rcpt"><button data-inc="rep.asi.'+k+'" data-v="-1" data-min="0">−</button><input type="number" data-k="rep.asi.'+k+'" data-t="n" data-rr value="'+num(R.asi[k])+'"><button data-inc="rep.asi.'+k+'" data-v="1">+</button></div>'+
      '<span class="rt'+(t>20?" trop":"")+'">'+t+' <small>'+sg(mod(t))+'</small></span></div>'}).join("")+'</div>'+
    (CK.some(k=>tot(k)>20)?'<div class="hint" style="color:var(--bad)">Une carac dépasse 20 : c\'est le maximum avant le don épique.</div>':'')+
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-act="repapply" style="flex:1">✓ Appliquer à mes caracs</button><button class="btn sm" data-act="repoff">Fermer</button></div></div>';
}
function repAct(a,c,d){
  if(!canEdit(c))return;
  if(a==="repinit"){const z=()=>({for:0,dex:0,con:0,int:0,sag:0,cha:0});
    c.rep={meth:d.v==="achat"?"achat":"libre",base:d.v==="achat"?{for:8,dex:8,con:8,int:8,sag:8,cha:8}:Object.fromEntries(CK.map(k=>[k,num(c.car[k])])),hist:z(),asi:z(),dons:0}}
  else if(a==="repmeth"){c.rep.meth=d.v;if(d.v==="achat")CK.forEach(k=>{c.rep.base[k]=Math.min(15,Math.max(8,num(c.rep.base[k])))});if(d.v==="tableau")CK.forEach((k,i)=>{c.rep.base[k]=TABLEAU[i]})}
  else if(a==="repapply"){const t=k=>num(c.rep.base[k])+num(c.rep.hist[k])+num(c.rep.asi[k]);const trop=CK.filter(k=>t(k)>20);
    if(trop.length)return toast("⚠️ "+trop.map(k=>CN[k]).join(", ")+" dépasse 20 : retire un point d'amélioration");
    CK.forEach(k=>{c.car[k]=t(k)});toast("✓ Caractéristiques appliquées")}
  else if(a==="repoff"){delete c.rep}
  schedule(c);rerenderPane();
}
// ---------- Actions de classe en combat (rage, second souffle, forme sauvage…) ----------
const clv=(c,nom)=>c.classes.filter(x=>x.nom===nom).reduce((t,x)=>t+num(x.niv),0);
const ress=(c,nom)=>c.ressources.find(r=>r.nom===nom);
function depense(c,nom,n){const r=ress(c,nom);n=n||1;if(!r||num(r.act)<n){toast("Plus de « "+nom+" » disponible");return false}r.act=num(r.act)-n;return true}
const soigne=(c,v)=>{c.pv.act=Math.min(num(c.pv.max),num(c.pv.act)+v)};
const rageBonus=lv=>lv>=16?4:lv>=9?3:2;
const deMoine=lv=>lv>=17?"1d12":lv>=11?"1d10":lv>=5?"1d8":"1d6";
const deBarde=lv=>lv>=15?"d12":lv>=10?"d10":lv>=5?"d8":"d6";
// Bêtes pour la Forme sauvage (profils 2024 simplifiés). Attaques : {n:nom,c:carac,d:dés,t:type,f:dégâts fixes,e:effet}
const BETES=[
  {nom:"Chat",ico:"🐈",fp:0,ca:12,vit:"12 m, escalade 12 m",for:3,dex:15,con:10,traits:"Odorat aiguisé. Saut sans élan.",atk:[{n:"Griffes",c:"dex",t:"tranchant",f:1,e:"Petit coup de griffe : 1 dégât."}]},
  {nom:"Chouette",ico:"🦉",fp:0,vol:1,ca:11,vit:"1,50 m, vol 18 m",for:3,dex:13,con:8,traits:"Survol : s'éloigner en volant ne provoque pas d'attaque d'opportunité. Vision dans le noir 36 m, avantage en Perception à l'ouïe et à la vue.",atk:[{n:"Serres",c:"dex",t:"tranchant",f:1,e:"1 dégât."}]},
  {nom:"Loup",ico:"🐺",fp:.25,ca:12,vit:"12 m",for:14,dex:15,con:12,traits:"Tactique de groupe : avantage à l'attaque si un allié est à 1,50 m de la cible. Odorat aiguisé.",atk:[{n:"Morsure",c:"for",d:"1d6",t:"perforant",e:"Si la cible est de taille Moyenne ou plus petite, elle tombe À terre."}]},
  {nom:"Panthère",ico:"🐆",fp:.25,ca:13,vit:"15 m, escalade 12 m",for:14,dex:16,con:10,traits:"Bond : si elle court 6 m en ligne droite puis touche, la cible fait une sauvegarde de Force DD 12 ou tombe À terre. Discrète (avantage en Discrétion).",atk:[{n:"Lacération",c:"dex",d:"1d6",t:"tranchant",e:"Après un Bond réussi, morsure gratuite en action bonus contre la cible à terre."}]},
  {nom:"Sanglier",ico:"🐗",fp:.25,ca:11,vit:"12 m",for:13,dex:11,con:12,traits:"Acharné : une fois par repos, tombé à 0 PV sans être tué, il reste à 1 PV.",atk:[{n:"Défenses",c:"for",d:"1d6",t:"perforant",e:"Charge : après 6 m en ligne droite, +1d6 perforant et la cible fait une sauvegarde de Force DD 11 ou tombe À terre."}]},
  {nom:"Cheval de selle",ico:"🐎",fp:.25,ca:11,vit:"18 m",for:16,dex:13,con:12,traits:"Très rapide (18 m). Porte de lourdes charges.",atk:[{n:"Sabots",c:"for",d:"1d8",t:"contondant",e:"Coup de sabot puissant."}]},
  {nom:"Serpent constricteur",ico:"🐍",fp:.25,ca:13,vit:"9 m, nage 9 m",for:15,dex:14,con:12,traits:"Nage aussi vite qu'il rampe.",atk:[{n:"Morsure",c:"for",d:"1d6",t:"perforant",e:""},{n:"Constriction",c:"for",d:"1d8",t:"contondant",e:"La cible est Agrippée (évasion DD 12) et Entravée tant qu'elle l'est. Une seule cible à la fois."}]},
  {nom:"Crocodile",ico:"🐊",fp:.5,ca:12,vit:"6 m, nage 9 m",for:15,dex:10,con:13,traits:"Retient son souffle 1 heure.",atk:[{n:"Morsure",c:"for",d:"1d8",t:"perforant",e:"La cible est Agrippée (évasion DD 12). Tant qu'elle l'est, il ne peut mordre qu'elle."}]},
  {nom:"Singe",ico:"🦍",fp:.5,ca:12,vit:"9 m, escalade 9 m",for:16,dex:14,con:14,traits:"Attaque multiple : deux coups de poing par action. Peut lancer un rocher (1d6, 7,50 m).",atk:[{n:"Poing (×2)",c:"for",d:"1d4",t:"contondant",e:"Deux frappes par action."},{n:"Rocher lancé",c:"for",d:"1d6",t:"contondant",e:"Portée 7,50 m / 15 m."}]},
  {nom:"Ours noir",ico:"🐻",fp:.5,ca:11,vit:"12 m, escalade 9 m",for:15,dex:12,con:14,traits:"Attaque multiple : deux lacérations. Odorat aiguisé.",atk:[{n:"Lacération (×2)",c:"for",d:"1d6",t:"tranchant",e:"Deux frappes par action."}]},
  {nom:"Loup sanguinaire",ico:"🐺",fp:1,ca:14,vit:"15 m",for:17,dex:15,con:15,traits:"Tactique de groupe : avantage si un allié est à 1,50 m de la cible. Odorat aiguisé.",atk:[{n:"Morsure",c:"for",d:"1d10",t:"perforant",e:"Si la cible est de taille Grande ou plus petite, elle tombe À terre."}]},
  {nom:"Ours brun",ico:"🐻",fp:1,ca:11,vit:"12 m, escalade 9 m",for:17,dex:12,con:15,traits:"Attaque multiple : une morsure et des griffes. Odorat aiguisé.",atk:[{n:"Morsure",c:"for",d:"1d8",t:"perforant",e:""},{n:"Griffes",c:"for",d:"1d4",t:"tranchant",e:"Si la cible est de taille Grande ou plus petite, elle tombe À terre."}]},
  {nom:"Tigre",ico:"🐅",fp:1,ca:13,vit:"12 m",for:17,dex:15,con:14,traits:"Bond : après 6 m en ligne droite, une cible touchée par les griffes fait une sauvegarde de Force DD 13 ou tombe À terre, puis morsure en action bonus. Vision dans le noir 18 m.",atk:[{n:"Griffes",c:"for",d:"1d8",t:"tranchant",e:"Avec Bond : cible À terre si sauvegarde de Force DD 13 ratée."},{n:"Morsure",c:"for",d:"1d10",t:"perforant",e:"En action bonus contre une cible À terre."}]},
  {nom:"Araignée géante",ico:"🕷️",fp:1,ca:14,vit:"9 m, escalade 9 m",for:14,dex:16,con:12,traits:"Pattes d'araignée : marche aux murs et plafonds. Sens de la toile : sait où sont les créatures prises dans sa toile.",atk:[{n:"Morsure",c:"dex",d:"1d8",t:"perforant",e:"+2d6 poison. Une cible à 0 PV est stable mais Empoisonnée et Paralysée 1 heure."},{n:"Toile (recharge 5-6)",c:"dex",d:"",t:"",e:"Portée 9 m / 18 m. La cible est Entravée (évasion DD 12, ou casser la toile)."}]},
  {nom:"Aigle géant",ico:"🦅",fp:1,vol:1,ca:13,vit:"3 m, vol 24 m",for:16,dex:17,con:13,traits:"Survol : s'éloigner en volant ne provoque pas d'attaque d'opportunité. Vue perçante.",atk:[{n:"Serres",c:"dex",d:"2d6",t:"tranchant",e:"Une cible de taille Moyenne ou plus petite peut être Agrippée (évasion DD 13) et emportée en vol."}]},
  // règle maison : monstruosité, pas une bête, donc avec l'accord du MJ seulement
  {nom:"Ours-hibou",ico:"🦉",fp:3,maison:1,ca:13,vit:"12 m, escalade 12 m",for:20,dex:12,con:17,traits:"Attaque multiple : deux lacérations. Vision dans le noir 18 m, odorat et vue aiguisés.",atk:[{n:"Lacération (×2)",c:"for",d:"2d8",t:"tranchant",e:"Deux frappes par action. Une cible de taille Grande ou plus petite touchée deux fois est Agrippée (évasion DD 14)."}]}
];
const fpTxt=f=>f===.25?"1/4":f===.5?"1/2":String(f);
function regleForme(c){
  const lv=clv(c,"Druide"),lune=c.classes.some(x=>x.nom==="Druide"&&/lune/i.test(x.sous||""));
  let fp=lv>=8?1:lv>=4?.5:.25;if(lune&&lv>=3)fp=Math.max(1,Math.floor(lv/3));
  return {lv,fp,vol:lv>=8,lune,tmp:lune?3*lv:lv,heures:Math.max(1,Math.floor(lv/2))};
}
function formeSauvage(c){
  const R=regleForme(c),r=ress(c,"Forme sauvage");
  const m=modal('<h2>🐺 Forme sauvage</h2><div class="hint" style="margin-bottom:10px">Bêtes jusqu\'au FP '+fpTxt(R.fp)+(R.vol?'':', sans vol')+' · '+(r?num(r.act)+' utilisation(s) restante(s)':'pas de ressource : touche « Mettre à jour » dans ⭐ Dons')+'. Tu gardes tes PV et gagnes '+R.tmp+' PV temporaires, pendant '+R.heures+' h.</div>'+
    '<div class="betes">'+betesDe(c).map((b,k)=>{const ok=formeOk(b,R);return '<button class="bete'+(ok?"":" bloque")+'" data-b="'+k+'"'+(ok?"":" disabled")+'><b>'+b.nom+'</b><span>'+(b.perso?'★ Forme de '+esc(c.nom):'FP '+fpTxt(b.fp))+' · CA '+caForme(c,b,R)+' · '+b.vit+'</span><small>FOR '+b.for+' · DEX '+b.dex+' · CON '+b.con+' · '+b.atk.map(a=>a.n+(a.d?" "+a.d:"")).join(", ")+'</small>'+(b.maison?'<i class="maison">🏠 Règle maison : avec l\'accord du MJ'+(ok?'':' · Cercle de la Lune niveau 9')+'</i>':ok?"":'<i>🔒 '+(b.vol&&!R.vol?"vol au niveau 8":"niveau plus élevé")+'</i>')+'</button>'}).join("")+'</div>'+
    '<div class="acts"><button class="btn" data-x>Annuler</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelectorAll("[data-b]").forEach(bt=>bt.onclick=()=>{
    const b=betesDe(c)[+bt.dataset.b];
    if(b.maison&&!bt.dataset.ok){bt.dataset.ok=1;bt.querySelector("i").textContent="🏠 Le MJ est d'accord ? Touche encore pour te transformer";return}
    m.remove();transformer(c,b);
  });
}
const caForme=(c,b,R)=>R.lune?Math.max(b.ca,13+mod(carE(c,"sag"))):b.ca;
const formeOk=(b,R)=>!!b.perso||b.fp<=R.fp&&(!b.vol||R.vol);
// bêtes accessibles : la liste commune + les formes propres au perso (règles de la table)
const betesDe=c=>(c.formesPerso||[]).map(b=>Object.assign({},b,{perso:1})).concat(BETES);
function atkBete(a){return {nom:a.n,kind:"arme",main:"",carac:a.c,bonusToucher:0,maitrise:true,modDegats:!a.f&&!!a.d,jetAttaque:RC().toucher!=="auto",des:a.d?[{n:a.d,type:a.t}]:[],fixe:a.f?[{label:"Dégâts",val:a.f,type:a.t}]:[],pct:[],cout:"",degats:a.e||""}}
function transformer(c,b){
  const R=regleForme(c);if(!depense(c,"Forme sauvage"))return;
  // déjà transformé : on garde la sauvegarde de la vraie forme, sinon les attaques de la bête remplaceraient celles du perso
  const dej=c.forme&&c.forme.sauve;
  c.forme={nom:b.nom,depuis:Date.now(),heures:R.heures,traits:b.traits||"",sauve:dej||{car:{for:c.car.for,dex:c.car.dex,con:c.car.con},ca:c.ca,vitesse:c.vitesse,attaques:c.attaques,res:{physique:(c.res||{}).physique,magique:(c.res||{}).magique},temp:num(c.pv.temp)},pvForme:!!b.pvNiv};
  c.car.for=b.for;c.car.dex=b.dex;c.car.con=b.con;c.ca=caForme(c,b,R);c.vitesse=parseFloat(String(b.vit).replace(",","."))||c.vitesse;
  if(b.res){c.res=c.res||{};if(b.res.physique!==undefined)c.res.physique=b.res.physique;if(b.res.magique!==undefined)c.res.magique=b.res.magique}
  c.attaques=b.atk.map(atkBete);
  // PV de la forme (ex. niveau × 10) + les PV temporaires de la Forme sauvage
  const tmp=(b.pvNiv?level(c)*b.pvNiv:0)+R.tmp;
  c.pv.temp=Math.max(num(c.pv.temp),tmp);
  schedule(c);rerenderPane();toast((b.ico||"🐺")+" Tu es "+(b.perso?"":"un ")+b.nom+" ! +"+tmp+" PV temporaires");
}
function finForme(c){const f=c.forme;if(!f)return;const S=f.sauve||{};
  if(S.car)Object.assign(c.car,S.car);if(S.ca!==undefined)c.ca=S.ca;if(S.res){c.res=c.res||{};c.res.physique=S.res.physique;c.res.magique=S.res.magique}
  if(f.pvForme)c.pv.temp=Math.min(num(c.pv.temp),num(S.temp));/* les PV de la forme disparaissent avec elle */if(S.vitesse!==undefined)c.vitesse=S.vitesse;if(S.attaques)c.attaques=S.attaques;
  delete c.forme;schedule(c);rerenderPane();toast("Tu reprends ta forme normale");}
function actionsClasseHTML(c){
  const E=c.claEtat||{},B=[];const btn=(act,txt,cl)=>'<button class="btn sm'+(cl?" "+cl:"")+'" data-act="cla" data-v="'+act+'">'+txt+'</button>';
  const nb=n=>{const r=ress(c,n);return r?' <span class="mute">('+num(r.act)+')</span>':""};
  let lv;
  if((lv=clv(c,"Barbare")))B.push(E.rage?btn("rage","🔥 Fin de la rage","on"):btn("rage","🔥 Entrer en rage"+nb("Rage")));
  if((lv=clv(c,"Guerrier"))){B.push(btn("souffle","💨 Second souffle"+nb("Second souffle")));if(lv>=2)B.push(btn("fougue","⚡ Fougue"+nb("Fougue")))}
  if((lv=clv(c,"Paladin")))B.push(btn("mains","🙌 Imposition des mains"+nb("Imposition des mains (PV)")));
  if((lv=clv(c,"Clerc"))>=2)B.push(btn("etincelle","✨ Étincelle divine"+nb("Conduit divin")));
  if((lv=clv(c,"Barde")))B.push(btn("inspi","🎵 Inspiration bardique ("+deBarde(lv)+")"+nb("Inspiration bardique")));
  if((lv=clv(c,"Rôdeur")))B.push(E.marque?btn("marque","🎯 Marque du chasseur active","on"):btn("marque","🎯 Marque du chasseur"+nb("Ennemi juré (Marque du chasseur)")));
  if((lv=clv(c,"Moine"))>=2){B.push(btn("deluge","👊 Déluge de coups"+nb("Points de discipline")));B.push(btn("patience","🛡️ Défense patiente"));B.push(btn("pasvent","💨 Pas du vent"))}
  if((lv=clv(c,"Druide"))>=2&&!c.forme)B.push(btn("forme","🐺 Forme sauvage"+nb("Forme sauvage")));
  const bandeaux=(c.forme?'<div class="etat etat-forme">🐺 <b>Forme sauvage : '+esc(c.forme.nom)+'</b><span>CA '+num(c.ca)+' · '+esc(String(c.vitesse))+' · pas de sorts · '+(c.forme.heures||1)+' h max'+(c.forme.traits?'<br>'+esc(c.forme.traits):'')+'</span><button class="btn sm" data-act="cla" data-v="finforme">Reprendre forme</button></div>':'')+
    (E.rage?'<div class="etat etat-rage">🔥 <b>En rage</b><span>+'+rageBonus(clv(c,"Barbare"))+' dégâts aux attaques de Force · résistance contondant, perforant, tranchant</span></div>':'')+
    (E.marque?'<div class="etat etat-marque">🎯 <b>Marque du chasseur</b><span>+1d6 force contre la cible marquée (case dans l\'attaque)</span></div>':'');
  if(!B.length&&!bandeaux)return "";
  return '<div class="card claa"><h3>Capacités de classe</h3>'+bandeaux+'<div class="cla-btns">'+B.join("")+'</div></div>';
}
function claAct(c,v){
  if(!canEdit(c))return;c.claEtat=c.claEtat||{};const E=c.claEtat;
  const fin=t=>{schedule(c);rerenderPane();if(t)toast(t)};
  if(v==="rage"){if(E.rage){E.rage=false;return fin("La rage retombe")}if(!depense(c,"Rage"))return;E.rage=true;return fin("🔥 RAGE ! +"+rageBonus(clv(c,"Barbare"))+" dégâts, résistances physiques")}
  if(v==="souffle"){if(!depense(c,"Second souffle"))return;const lv=clv(c,"Guerrier");schedule(c);
    return plateauDes({des:[10],titre:"Second souffle",onResult:res=>{const h=res[0].v+lv;soigne(c,h);fin("💨 Second souffle : +"+h+" PV")}})}
  if(v==="fougue"){if(!depense(c,"Fougue"))return;return fin("⚡ Fougue : une action de plus ce tour-ci")}
  if(v==="mains"){const r=ress(c,"Imposition des mains (PV)");if(!r||!num(r.act))return toast("Réserve d'imposition des mains vide");
    const m=modal('<h2>🙌 Imposition des mains</h2><div class="hint">Réserve : <b>'+num(r.act)+'</b> PV. 5 PV soignent aussi un empoisonnement.</div><input type="number" id="imv" min="1" max="'+num(r.act)+'" placeholder="PV à donner" style="width:100%;margin-top:10px"><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn" data-ally>Sur un allié</button><button class="btn pri" data-self>Sur moi</button></div>');
    const go=self=>{const n=Math.min(num(r.act),Math.max(0,num(m.querySelector("#imv").value)));if(!n)return;r.act=num(r.act)-n;if(self)soigne(c,n);m.remove();fin("🙌 "+n+" PV "+(self?"récupérés":"donnés")+" · reste "+r.act)};
    m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelector("[data-self]").onclick=()=>go(true);m.querySelector("[data-ally]").onclick=()=>go(false);setTimeout(()=>m.querySelector("#imv").focus(),50);return}
  if(v==="etincelle"){if(!depense(c,"Conduit divin"))return;const lv=clv(c,"Clerc"),n=lv>=18?4:lv>=13?3:lv>=7?2:1,ms=mod(carE(c,"sag"));schedule(c);
    return plateauDes({des:Array(n).fill(8),titre:"Étincelle divine",onResult:(res,t)=>fin("✨ Étincelle divine : "+(t+ms)+" (soin ou dégâts radiants/nécrotiques, sauvegarde de Con pour la moitié)")})}
  if(v==="inspi"){if(!depense(c,"Inspiration bardique"))return;return fin("🎵 Inspiration donnée : un allié ajoute 1"+deBarde(clv(c,"Barde"))+" à un jet raté dans l'heure")}
  if(v==="marque"){if(E.marque){E.marque=false;return fin("Marque levée")}if(!depense(c,"Ennemi juré (Marque du chasseur)"))return;E.marque=true;return fin("🎯 Cible marquée : +1d6 force à tes attaques contre elle")}
  if(v==="deluge"){if(!depense(c,"Points de discipline"))return;return fin("👊 Déluge de coups : deux frappes à mains nues en action bonus")}
  if(v==="patience"){if(!depense(c,"Points de discipline"))return;return fin("🛡️ Défense patiente : Se désengager et Esquiver en action bonus")}
  if(v==="pasvent"){if(!depense(c,"Points de discipline"))return;return fin("💨 Pas du vent : Foncer et Se désengager en action bonus, saut doublé")}
  if(v==="forme")return formeSauvage(c);
  if(v==="finforme")return finForme(c);
}
// Bonus de classe proposés dans la fenêtre d'attaque
// effets d'objets équipés sur les capacités : item.mods = [{extra:"fprim", n:"2d8", types:["vitalité"]}, …]
function modsObjets(c){return (c.items||[]).filter(x=>/^equipe/.test(nrm(x.cat||""))).flatMap(x=>(x.mods||[]).map(m=>Object.assign({src:x.nom},m)))}
function extrasBonus(c,a){const L=[],arme=a.kind==="arme",forme=(a.des&&a.des[0]&&a.des[0].n)||"";
  const ajout=(k,label,v,type)=>{v=String(v).trim();if(!v)return;if(/d/.test(v))L.push({k,label,n:v.replace(/^\+/,""),type,def:true});else if(num(v))L.push({k,label,fixe:num(v),type,def:true})};
  if(arme)bonusTxt(c,"dgtarme").forEach((v,i)=>ajout("bdA"+i,"✦ Dégâts d'arme (bonus)",v,(a.des&&a.des[0]&&a.des[0].type)||"contondant"));
  RES.forEach(([e,n])=>bonusTxt(c,"dgt."+e).forEach((v,i)=>ajout("bdE"+e+i,"✦ Dégâts de "+n.toLowerCase()+" (bonus)",v,n.toLowerCase())));
  if(bonusP(c,"dgtcrit")&&forme)L.push({k:"bcrit",label:"✦ Critique : + 1 dé de base",n:"1d"+(forme.match(/d(\d+)/)||[0,6])[1],type:(a.des[0]||{}).type||"",crit:true});
  return L}
function rappelsBonus(c,a){const R2=[];if(bonusP(c,"avantage"))R2.push("🎯 Avantage aux attaques");const ig=bonusP(c,"ignorearm");if(ig&&a.kind==="arme")R2.push("🗡️ Ignore "+ig+" % de l'armure physique de la cible");
  if(bonusP(c,"physmag"))R2.push("🔮 Tes dégâts physiques comptent comme magiques");if(bonusP(c,"explobonus"))R2.push("💥 Chaque dé qui explose ajoute 1 dé non explosif");return R2}
function extrasAtk(c,a){
  const L=[],mt=(a.des&&a.des[0]&&a.des[0].type)||"",arme=(a.kind||"arme")==="arme";let lv;
  if((lv=clv(c,"Roublard")))L.push({k:"sour",label:"Attaque sournoise (1×/tour)",n:Math.ceil(lv/2)+"d6",type:mt,tour:1});
  if((lv=clv(c,"Rôdeur")))L.push({k:"marq",label:"Marque du chasseur",n:lv>=20?"1d10":"1d6",type:"force",def:!!(c.claEtat&&c.claEtat.marque)});
  if((lv=clv(c,"Paladin"))&&arme){L.push({k:"chat",label:"Châtiment divin",n:"2d8",type:"radiant",chat:1});if(lv>=11)L.push({k:"frad",label:"Frappes radiantes",n:"1d8",type:"radiant",def:true})}
  if((lv=clv(c,"Clerc"))>=7&&arme)L.push({k:"fdiv",label:"Frappe divine (1×/tour)",n:lv>=14?"2d8":"1d8",type:"radiant",tour:1});
  // Fureur élémentaire : version de la table si la fiche a sa capacité, renforcée par les objets équipés (ex. Brassards de force vitale)
  L.push(...extrasBonus(c,a).filter(x=>!x.crit||true));
  const fur=(c.dons||[]).find(d=>/fureur elementaire/.test(nrm(d.nom))),furT=fur?nrm(fur.desc):"",mods=modsObjets(c);
  const mP=mods.find(m=>m.extra==="fprim"),mI=mods.find(m=>m.extra==="incp");
  if(arme&&((lv=clv(c,"Druide"))>=7&&!c.forme||/frappe primordiale|frappe primitive/.test(furT)&&(!c.forme||/bestiale/.test(furT))))
    L.push({k:"fprim",label:(/frappe primordiale/.test(furT)?"Frappe primordiale":"Frappe primitive")+" (1×/tour)"+(mP?" · "+mP.src:""),n:mP&&mP.n||(lv>=15?"2d8":"1d8"),type:"feu",types:["feu","foudre","froid","tonnerre"].concat(mP&&mP.types||[]),tour:1});
  if(a.kind==="sort"&&/incantation puissante/.test(furT)){const sp=(c.sorts||[]).find(x=>a.nom&&a.nom.startsWith(x.nom)),mineur=!sp||!num(sp.niv);
    if(mineur||mI)L.push({k:"incp",label:"Incantation puissante"+(mI&&!mineur?" · "+mI.src:""),fixe:Math.max(0,mod(carE(c,"sag"))),type:mt,def:true})}
  if((lv=clv(c,"Moine"))>=5)L.push({k:"etou",label:"Frappe étourdissante (1 point)",n:"",note:"La cible fait une sauvegarde de Constitution ou est étourdie jusqu'à ton prochain tour."});
  return L;
}
function chatOptions(c){const o=[];const r=ress(c,"Châtiment gratuit");if(r&&num(r.act)>0)o.push(["g","Gratuit (1×/repos long)"]);
  (c.slots||[]).forEach((s,k)=>{if(k<5&&num(s.max)-num(s.used)>0)o.push([String(k+1),"Emplacement niv. "+(k+1)])});return o}
const chatDes=v=>v==="g"||!v?"2d8":Math.min(5,1+num(v))+"d8";
// ---------- Plateau de dés 3D (chargé à la demande, www/des3d.js) ----------
let des3dCharge=null;
function plateauDes(opts){
  if(!des3dCharge)des3dCharge=new Promise((ok,ko)=>{const sc=document.createElement("script");sc.src="des3d.js";sc.onload=ok;sc.onerror=()=>{des3dCharge=null;ko()};document.head.appendChild(sc)});
  des3dCharge.then(()=>window.JDRDes3D.ouvrir(opts||{})).catch(()=>toast("Impossible d'ouvrir le plateau de dés"));
}
// "2d6+1d4" -> [6,6,4] ; seuls les dés connus du plateau sont lancés
function desDe(expr,fois){const L=[];String(expr||"").replace(/(\d*)\s*d\s*(\d+|%)/gi,(m,n,f)=>{const t=f==="%"?100:+f;if([4,6,8,10,12,20,100].includes(t))for(let i=0;i<(+n||1)*(fois||1);i++)L.push(t);return m});return L}
// ---------- Familier : mini-fiche rattachée au personnage ----------
const FAM_T=()=>({nom:"",espece:"",avatar:"",pv:{act:5,max:5,temp:0},ca:12,vitesse:"9 m",init:0,car:{for:8,dex:12,con:10,int:6,sag:12,cha:6},competences:[],sens:"",langues:"",attaques:[],capacites:[],notes:""});
const famMod=v=>{const m=Math.floor((num(v)-10)/2);return (m>=0?"+":"")+m};
function famBar(f){
  const mx=Math.max(1,num(f.pv.max)),a=clamp(num(f.pv.act),0,mx),t=Math.max(0,num(f.pv.temp)),r=a/mx;
  const col=r>.5?"var(--acc)":r>.25?"var(--warn)":"var(--bad)";
  return '<div class="bar fam-bar"><i style="width:'+(r*100)+'%;background:'+col+'"></i>'+(t?'<i style="width:'+Math.min(100,t/mx*100)+'%;background:var(--blue);opacity:.7"></i>':'')+'<div class="t">'+a+' / '+mx+(t?' (+'+t+')':'')+'</div></div>';
}
function famPvRow(i){
  return '<div class="row" style="margin-top:10px"><input type="number" id="famv'+i+'" placeholder="Valeur" style="flex:1" inputmode="numeric"><button class="btn" data-act="famdmg" data-i="'+i+'" style="color:var(--bad)">Dégâts</button><button class="btn" data-act="famheal" data-i="'+i+'" style="color:var(--acc)">Soin</button></div>';
}
function famPane(c){
  const L=c.familiers||[];
  if(!L.length)return '<div class="card fam-vide"><div class="fam-ico">🐾</div><h3>Aucun familier</h3><div class="hint">Chat, hibou, corbeau, compagnon animal, monture… Ajoute-le ici avec ses PV, sa CA, ses caractéristiques, ses compétences et ses attaques.</div><button class="btn pri" data-push="familiers" style="margin-top:14px">+ Ajouter un familier</button></div>';
  return L.map((f,i)=>famCard(f,i)).join("")+'<button class="btn add" data-push="familiers" style="width:100%;margin-bottom:10px">+ Ajouter un autre familier</button>';
}
function famCard(f,i){
  const P="familiers."+i+".";
  const N=(lbl,k,extra)=>'<div><label class="f">'+lbl+'</label><input data-k="'+P+k+'" '+(extra||"")+' value="'+esc(getP(f,k)??"")+'"></div>';
  const CAR=[["for","FOR"],["dex","DEX"],["con","CON"],["int","INT"],["sag","SAG"],["cha","CHA"]];
  return '<div class="fam">'+
    '<div class="card fam-tete"><div class="row" style="gap:14px;align-items:center"><label style="cursor:pointer"><div class="av avbig fam-av" style="'+(f.avatar?'background-image:url('+f.avatar+')':'')+'">'+(f.avatar?"":"🐾")+'</div><input type="file" accept="image/*" data-file="famav" data-i="'+i+'" hidden></label>'+
      '<div style="flex:1" class="grid">'+N("Nom du familier","nom",'placeholder="Ex. Kuro"')+N("Espèce / type","espece",'placeholder="Ex. Chat noir, Hibou, Loup…"')+'</div>'+
      '<button class="del" data-act="famdel" data-i="'+i+'" title="Supprimer ce familier">✕</button></div></div>'+
    '<div class="card"><h3>Points de vie</h3>'+famBar(f)+
      '<div class="grid g3" style="margin-top:10px">'+N("Actuels","pv.act",'type="number" data-t="n" data-rr')+N("Max","pv.max",'type="number" data-t="n" data-rr')+N("Temporaires","pv.temp",'type="number" data-t="n" data-rr')+'</div>'+famPvRow(i)+'</div>'+
    '<div class="card"><h3>Défense & mouvement</h3><div class="grid g3">'+N("CA","ca",'type="number" data-t="n"')+N("Initiative","init",'type="number" data-t="n"')+N("Vitesse","vitesse",'placeholder="9 m, vol 18 m"')+'</div></div>'+
    '<div class="card"><h3>Caractéristiques</h3><div class="fam-car">'+CAR.map(([k,l])=>'<div class="fcar"><div class="small mute">'+l+'</div><input type="number" data-k="'+P+'car.'+k+'" data-t="n" data-rr value="'+num(f.car[k])+'"><b>'+famMod(f.car[k])+'</b></div>').join("")+'</div></div>'+
    '<div class="card"><h3>Compétences</h3><div class="list">'+(f.competences||[]).map((x,j)=>'<div class="it"><div class="grow row"><input placeholder="Ex. Perception" data-k="'+P+'competences.'+j+'.nom" value="'+esc(x.nom)+'" style="flex:1"><input type="number" class="qty" data-k="'+P+'competences.'+j+'.bonus" data-t="n" value="'+num(x.bonus)+'" title="Bonus"></div><button class="del" data-rm="'+P+'competences.'+j+'">✕</button></div>').join("")+
      '</div><button class="btn add" data-push="'+P+'competences">+ Compétence</button>'+
      '<div class="grid" style="margin-top:12px">'+N("Sens","sens",'placeholder="Vision dans le noir 18 m, Perception passive 13"')+N("Langues","langues",'placeholder="Comprend le commun"')+'</div></div>'+
    '<div class="card"><h3>Attaques</h3><div class="list">'+(f.attaques||[]).map((x,j)=>'<div class="it"><div class="grow"><input placeholder="Ex. Griffes" data-k="'+P+'attaques.'+j+'.nom" value="'+esc(x.nom)+'"><div class="row"><input placeholder="Toucher (+4)" data-k="'+P+'attaques.'+j+'.bonus" value="'+esc(x.bonus)+'" style="flex:1"><input placeholder="Dégâts (1d4+2 tranchants)" data-k="'+P+'attaques.'+j+'.degats" value="'+esc(x.degats)+'" style="flex:2"></div></div><button class="del" data-rm="'+P+'attaques.'+j+'">✕</button></div>').join("")+
      '</div><button class="btn add" data-push="'+P+'attaques">+ Attaque</button></div>'+
    '<div class="card"><h3>Capacités</h3><div class="list">'+(f.capacites||[]).map((x,j)=>'<div class="it"><div class="grow"><input placeholder="Ex. Odorat aiguisé" data-k="'+P+'capacites.'+j+'.nom" value="'+esc(x.nom)+'"><textarea placeholder="Effet" data-k="'+P+'capacites.'+j+'.desc" style="min-height:56px">'+esc(x.desc)+'</textarea></div><button class="del" data-rm="'+P+'capacites.'+j+'">✕</button></div>').join("")+
      '</div><button class="btn add" data-push="'+P+'capacites">+ Capacité</button></div>'+
    '<div class="card"><h3>Notes</h3><textarea data-k="'+P+'notes" style="min-height:90px" placeholder="Caractère, histoire, ordres habituels…">'+esc(f.notes)+'</textarea></div>'+
  '</div>';
}
// rappel compact dans l'onglet Combat de la fiche
function famMini(c){
  const L=c.familiers||[];if(!L.length)return "";
  return L.map((f,i)=>'<div class="card fam-mini"><div class="row" style="gap:10px;align-items:center"><div class="av fam-av" style="'+(f.avatar?'background-image:url('+f.avatar+')':'')+'">'+(f.avatar?"":"🐾")+'</div><div style="flex:1;min-width:0"><b>'+esc(f.nom||"Familier")+'</b><div class="small mute">'+esc([f.espece,"CA "+num(f.ca)].filter(Boolean).join(" · "))+'</div></div><button class="btn sm" data-act="famgo">Fiche ›</button></div>'+famBar(f)+famPvRow(i)+'</div>').join("");
}
function famAct(a,c,d){
  if(!canEdit(c))return;
  if(a==="famgo"){state.tab="fam";render();window.scrollTo(0,0);return}
  const i=num(d.i),f=(c.familiers||[])[i];if(!f)return;
  if(a==="famdel")return confirmBox("Supprimer le familier « "+(f.nom||"sans nom")+" » ?",()=>{c.familiers.splice(i,1);schedule(c);document.querySelectorAll(".modal").forEach(m=>m.remove());rerenderPane()},"Supprimer");
  const inp=document.getElementById("famv"+i);const v=Math.max(0,num(inp&&inp.value));if(!v)return;
  if(a==="famdmg"){const t=Math.min(num(f.pv.temp),v);f.pv.temp=num(f.pv.temp)-t;f.pv.act=Math.max(0,num(f.pv.act)-(v-t))}
  else f.pv.act=Math.min(num(f.pv.max),num(f.pv.act)+v);
  schedule(c);rerenderPane();
}
function loadAvatar(file,set){
  const c=cur();const r=new FileReader();
  r.onload=()=>{const img=new Image();img.onload=()=>{const s=220;const cv=document.createElement("canvas");cv.width=cv.height=s;const x=cv.getContext("2d");
    const m=Math.min(img.width,img.height);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,s,s);const url=cv.toDataURL("image/jpeg",.82);if(set)set(url);else c.avatar=url;schedule(c);render()};img.src=r.result};
  r.readAsDataURL(file);
}
function ioModal(){
  const m=modal('<h2>Importer / exporter</h2><p class="small mute">Exporter copie toutes les fiches au format texte (sauvegarde). Importer ajoute ou remplace les fiches collées ici.</p>'+
    '<button class="btn pri" data-ex style="width:100%">Copier toutes les fiches</button>'+
    (readOnly?'':'<label class="f" style="margin-top:14px">Coller des fiches à importer</label><textarea id="imp" placeholder="Colle ici le texte exporté"></textarea>')+
    '<div class="acts"><button class="btn" data-x>Fermer</button>'+(readOnly?'':'<button class="btn pri" data-im>Importer</button>')+'</div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelector("[data-ex]").onclick=async()=>{const t=JSON.stringify([...S.persos.values()]);try{await navigator.clipboard.writeText(t);toast("Fiches copiées")}catch(e){const ta=m.querySelector("#imp");if(ta){ta.value=t;ta.select()}toast("Copie bloquée : sélectionne le texte et copie-le")}};
  const im=m.querySelector("[data-im]");if(im)im.onclick=()=>{try{let d=JSON.parse(m.querySelector("#imp").value);if(!Array.isArray(d))d=[d];let n=0;
    d.forEach(x=>{if(x&&typeof x==="object"&&x.car&&x.id){const c=normPerso(clone(x));S.persos.set(c.id,c);save("persos",c.id,true);n++}});
    m.remove();render();toast(n+" fiche(s) importée(s)")}catch(e){toast("Texte invalide")}};
}

// ---------- Attaques : choix d'une action, dés réels, passifs automatiques ----------
const TYPES=["tranchant","perforant","contondant","nécrotique","radiant","feu","froid","foudre","tonnerre","poison","acide","force","psychique","vitalité"];
const MAINS={D:"Main droite",G:"Main gauche","":""};
const KINDS={arme:"Attaque d'arme",sort:"Sort",autre:"Autre (capacité, invocation…)"};
const APPL={arme:"Attaques d'arme",attaque:"Tout jet d'attaque (arme ou sort)",tout:"Toutes les actions"};
const atkKind=a=>a.kind||"arme";
const atkRoll=a=>a.jetAttaque!==undefined?a.jetAttaque:atkKind(a)==="arme";
const atkHit=(c,a)=>(a.carac?mod(carE(c,a.carac)):0)+(a.maitrise!==false&&a.carac?prof(c):0)+num(a.bonusToucher);
const isStruct=a=>Array.isArray(a.des);
function typeSel(path,val){return '<select data-k="'+path+'" class="tsel"><option value=""'+(val?"":" selected")+'>(type)</option>'+TYPES.map(t=>'<option'+(t===val?" selected":"")+'>'+t+'</option>').join("")+(val&&!TYPES.includes(val)?'<option selected>'+esc(val)+'</option>':'')+'</select>'}
const sel=(path,val,opts,extra)=>'<select data-k="'+path+'" '+(extra||"")+'>'+Object.entries(opts).map(([k,l])=>'<option value="'+k+'"'+(k===(val||"")?" selected":"")+'>'+l+'</option>').join("")+'</select>';
// Éditeur dans la fiche (onglet Combat)
function atkEditor(c){
  const ress={"":"Aucun coût"};c.ressources.forEach(r=>{if(r.nom)ress[r.nom]=r.nom});
  return '<div class="card"><h3>Actions d\'attaque</h3><div class="hint" style="margin:-4px 0 8px">Décris chaque attaque une fois. Dans l\'onglet <i class=kic></i> Combat, le bouton « Attaquer » te les propose et calcule les dégâts à partir de tes vrais dés.</div>'+
  c.attaques.map((a,i)=>{const P="attaques."+i;
    if(!isStruct(a))return '<div class="atkcard"><div class="row"><input placeholder="Arme / attaque" data-k="'+P+'.nom" value="'+esc(a.nom)+'"><button class="del" data-rm="'+P+'">✕</button></div><div class="grid g2" style="margin-top:6px"><input placeholder="Bonus" data-k="'+P+'.bonus" value="'+esc(a.bonus)+'"><input placeholder="Dégâts" data-k="'+P+'.degats" value="'+esc(a.degats)+'"></div><button class="btn sm" data-act="atkstruct" data-i="'+i+'" style="margin-top:8px">⚙️ Activer le calcul automatique</button></div>';
    return '<details class="atkcard"><summary><b>'+esc(a.nom||"Nouvelle attaque")+'</b> <span class="small mute">'+esc(KINDS[atkKind(a)])+'</span></summary><div class="row" style="margin-top:8px"><input placeholder="Nom" data-k="'+P+'.nom" value="'+esc(a.nom)+'"><button class="del" data-rm="'+P+'">✕</button></div>'+
    '<div class="grid g2" style="margin-top:8px"><div><label class="f">Type d\'action</label>'+sel(P+".kind",atkKind(a),KINDS,"data-rr")+'</div><div><label class="f">Main</label>'+sel(P+".main",a.main,{"":"-",D:"Droite",G:"Gauche"})+'</div>'+
    '<div><label class="f">Caractéristique</label><select data-k="'+P+'.carac" data-rr><option value="">Aucune</option>'+ABS.map(([k,n])=>'<option value="'+k+'"'+(a.carac===k?" selected":"")+'>'+n+'</option>').join("")+'</select></div>'+
    '<div><label class="f">Bonus au toucher</label><input type="number" data-k="'+P+'.bonusToucher" data-t="n" value="'+num(a.bonusToucher)+'"></div>'+
    '<div style="grid-column:1/3"><label class="f">Coût par utilisation</label>'+sel(P+".cout",a.cout,ress)+'</div></div>'+
    '<div class="row small" style="margin-top:8px;gap:12px;flex-wrap:wrap"><label class="row"><input type="checkbox" class="tog" data-k="'+P+'.jetAttaque" '+(atkRoll(a)?"checked":"")+'> Jet d\'attaque</label><label class="row"><input type="checkbox" class="tog" data-k="'+P+'.maitrise" '+(a.maitrise!==false?"checked":"")+'> Maîtrise</label><label class="row"><input type="checkbox" class="tog" data-k="'+P+'.modDegats" '+(a.modDegats!==false?"checked":"")+'> Carac. aux dégâts</label><label class="row"><input type="checkbox" class="tog" data-k="'+P+'.sansPassifs" '+(a.sansPassifs?"checked":"")+'> Sans bonus passifs</label></div>'+
    (a.carac&&atkRoll(a)?'<div class="small" style="margin-top:6px">Toucher : <b>'+sg(atkHit(c,a))+'</b></div>':'')+
    '<label class="f" style="margin-top:10px">Dés de dégâts</label>'+(a.des||[]).map((d,j)=>'<div class="row" style="margin-bottom:6px"><input style="width:80px" placeholder="1d8" data-k="'+P+'.des.'+j+'.n" value="'+esc(d.n)+'">'+typeSel(P+'.des.'+j+'.type',d.type)+'<button class="del" data-rm="'+P+'.des.'+j+'">✕</button></div>').join("")+'<button class="btn sm" data-push="'+P+'.des">+ Dé</button>'+
    '<label class="f" style="margin-top:10px">Bonus fixes</label>'+(a.fixe||[]).map((d,j)=>'<div class="row" style="margin-bottom:6px"><input placeholder="Nom" data-k="'+P+'.fixe.'+j+'.label" value="'+esc(d.label)+'"><input style="width:60px" type="number" data-k="'+P+'.fixe.'+j+'.val" data-t="n" value="'+num(d.val)+'">'+typeSel(P+'.fixe.'+j+'.type',d.type)+'<button class="del" data-rm="'+P+'.fixe.'+j+'">✕</button></div>').join("")+'<button class="btn sm" data-push="'+P+'.fixe">+ Bonus fixe</button>'+
    '<label class="f" style="margin-top:10px">Bonus en %</label>'+(a.pct||[]).map((d,j)=>'<div class="row" style="margin-bottom:6px"><input placeholder="Nom" data-k="'+P+'.pct.'+j+'.label" value="'+esc(d.label)+'"><input style="width:60px" type="number" data-k="'+P+'.pct.'+j+'.val" data-t="n" value="'+num(d.val)+'"><span>%</span>'+typeSel(P+'.pct.'+j+'.type',d.type)+'<button class="del" data-rm="'+P+'.pct.'+j+'">✕</button></div>').join("")+'<button class="btn sm" data-push="'+P+'.pct">+ Bonus en %</button>'+
    '<label class="f" style="margin-top:10px">Note / rappel</label><input placeholder="Portée, effet, jet de sauvegarde…" data-k="'+P+'.degats" value="'+esc(a.degats)+'"></details>'}).join("")+
  '<button class="btn add" data-act="atknew">+ Action d\'attaque</button>'+
  '<h3 style="margin-top:16px">Passifs ajoutés automatiquement</h3><div class="hint" style="margin:-4px 0 8px">Ex : Colère du génie (+ maîtrise en foudre, 1 fois par tour), un objet qui donne +1 dégât, ou un simple rappel (Pourfendeur).</div>'+
  (c.passifs||[]).map((p,j)=>{const P="passifs."+j;return '<div class="atkcard"><div class="row"><input placeholder="Nom" data-k="'+P+'.label" value="'+esc(p.label)+'"><input style="width:60px" type="number" data-k="'+P+'.val" data-t="n" value="'+num(p.val)+'" title="Dégâts en plus (0 = simple rappel)"><button class="del" data-rm="'+P+'">✕</button></div>'+
    '<div class="grid g2" style="margin-top:6px"><div><label class="f">S\'applique à</label>'+sel(P+".applique",p.applique||"arme",APPL)+'</div><div><label class="f">Type de dégâts</label>'+typeSel(P+'.type',p.type)+'</div>'+
    '<div><label class="f">Seulement si dégâts</label>'+typeSel(P+'.siType',p.siType)+'</div><div style="display:flex;align-items:flex-end"><label class="row small"><input type="checkbox" class="tog" data-k="'+P+'.parTour" '+(p.parTour?"checked":"")+'> 1 fois par tour</label></div></div>'+
    '<input placeholder="Rappel affiché après l\'attaque (facultatif)" data-k="'+P+'.note" value="'+esc(p.note)+'" style="margin-top:6px"></div>'}).join("")+
  '<button class="btn add" data-push="passifs">+ Passif</button>'+
  (presetFor(c)?'<button class="btn pri" data-act="atkpreset" style="width:100%;margin-top:10px"><i class=kic></i> '+(c.presetV?"Mettre à jour":"Préremplir")+' les actions de '+esc(c.nom)+'</button>':'')+'</div>';
}
// Bouton « Attaquer » dans l'onglet Combat
function atkCalc(c){
  const tp=(c.passifs||[]).filter(p=>p.parTour&&num(p.val));
  const st=c.attaques.filter(isStruct);
  return (tp.length?'<div class="chips" style="margin-bottom:8px">'+tp.map(p=>{const used=state.eco["p_"+p.label];return '<button class="chip '+(used?"used":"on")+'" data-act="ptog" data-l="'+esc(p.label)+'">'+(used?"✓ ":"")+esc(p.label)+' +'+num(p.val)+(used?" (utilisé)":" dispo")+'</button>'}).join("")+'</div>':'')+
  turnBox()+(state.turnLog.length?'<button class="btn sm" data-act="tlreset" style="margin:-4px 0 8px">↺ Remettre le total du tour à zéro</button>':'')+
  (st.length?'<button class="btn pri bigatk" data-act="atkopen"><i class=kic></i> Attaquer</button>':'<div class="small mute">Configure tes actions d\'attaque dans l\'onglet Combat de ta fiche.</div>')+
  (presetFor(c)?'<button class="btn" data-act="atkpreset" style="width:100%;margin-top:8px"><i class=kic></i> '+(c.presetV?"Mettre à jour":"Préremplir")+' mes actions ('+esc(c.nom)+')</button>':'')+
  c.attaques.filter(a=>!isStruct(a)).map(a=>'<div class="atk"><b>'+esc(a.nom||"Attaque")+'</b><span>'+esc(a.bonus||"")+'</span><span class="mute">'+esc(a.degats||"")+'</span></div>').join("");
}
function passApplies(p,a){const ap=p.applique||"arme";return ap==="tout"||(ap==="arme"&&atkKind(a)==="arme")||(ap==="attaque"&&atkRoll(a))}
const CRITS={explosif:"💥 Explosifs",double:"🎲 Doubler",max:"⬆️ Max + dés",x2:"✖️ Tout ×2"};
const critDe=c=>CRITS[c&&c.critPerso]?c.critPerso:(G.regles&&G.regles.cfg&&CRITS[G.regles.cfg.crit]?G.regles.cfg.crit:"explosif");
function attackModal(c,step,i){
  const m=document.querySelector(".modal.atkm")||(()=>{const x=modal("");x.classList.add("atkm");return x})();
  const box=m.querySelector(".box");
  const L=c.attaques.map((a,j)=>[a,j]).filter(([a])=>isStruct(a));
  if(step!=="dice"){
    const grp={arme:[],sort:[],autre:[]};L.forEach(([a,j])=>grp[atkKind(a)].push([a,j]));
    box.innerHTML='<h2>Quelle action ?</h2>'+turnBox()+Object.entries(grp).filter(([,v])=>v.length).map(([k,v])=>'<div class="catt">'+({arme:"Armes",sort:"Sorts",autre:"Capacités et invocations"})[k]+'</div>'+v.map(([a,j])=>{
      const r=a.cout&&c.ressources.find(x=>x.nom===a.cout);
      return '<button class="bib" data-pick="'+j+'"><div class="row"><b style="flex:1">'+esc(a.nom)+'</b>'+(a.main?'<span class="tag">'+MAINS[a.main]+'</span>':'')+(a.carac&&atkRoll(a)?'<span class="tag">'+sg(atkHit(c,a))+'</span>':'')+'</div><div class="small mute">'+esc((a.des||[]).map(d=>d.n+" "+(d.type||"")).join(" + "))+(r?' · coût : '+esc(r.nom)+' ('+num(r.act)+' restant)':'')+'</div></button>'}).join("")).join("")+
      '<div class="acts"><button class="btn" data-x>Fermer</button></div>';
    box.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>attackModal(c,"dice",+b.dataset.pick));
  }else{
    const a=c.attaques[i];const inp=state.atkIn[i]=(state._keepIn&&state.atkIn[i])||{};state._keepIn=false;
    const ps=(a.sansPassifs?[]:(c.passifs||[])).filter(p=>passApplies(p,a)&&num(p.val));
    box.innerHTML='<h2>'+esc(a.nom)+'</h2>'+(a.carac&&atkRoll(a)&&RC().toucher!=="auto"?'<div class="small">Jet d\'attaque : <b>1d20 '+sg(atkHit(c,a))+'</b></div>':'')+(a.degats?'<div class="small mute">'+esc(a.degats)+'</div>':'')+
      '<div class="catt">Résultat de tes dés</div>'+((a.des||[]).some(d=>desDe(d.n).length)?'<button class="btn roll3d" data-roll3d>🎲 Lancer les dés</button>':'')+'<div class="dice">'+(a.des||[]).map((d,j)=>'<div class="dl"><span>'+esc(d.n||"dé")+' '+esc(d.type||"")+'</span><input type="number" inputmode="numeric" placeholder="total" data-j="'+j+'" value="'+(inp[j]??"")+'"></div>').join("")+'</div>'+
      (a.des||[]).map((d,j)=>desDe(d.n).length?'<div class="dchips" data-dg="d'+j+'" data-expr="'+esc(d.n)+'"></div>':'').join("")+
      (rappelsBonus(c,a).length?'<div class="pbonus" style="margin-top:8px">'+rappelsBonus(c,a).join("<br>")+'</div>':'')+
      '<div class="critseg"><span class="small mute">Ta règle des critiques</span><div class="seg">'+Object.entries(CRITS).map(([k,l])=>'<button data-critp="'+k+'" class="'+(critDe(c)===k?"on":"")+'">'+l+'</button>').join("")+'</div></div>'+
      (critDe(c)==="explosif"?'<div class="hint" id="critinfo" style="margin-top:6px">💥 Critique automatique : un dé qui fait son max explose (relancé et ajouté, en chaîne).'+(inp.crit?' <b>Critique !</b>':'')+'</div>':'')+
      '<label class="row small" style="margin-top:8px'+(critDe(c)==="explosif"?';display:none':'')+'"><input type="checkbox" class="tog" id="acrit" '+(inp.crit?"checked":"")+'> Coup critique : 20 au jet ('+({double:"tu lances 2× les dés",max:"lance les dés normalement, on ajoute leur maximum",x2:"lance normalement, le total est doublé",explosif:""})[critDe(c)]+')</label>'+
      (()=>{const X=extrasAtk(c,a);if(!X.length)return "";inp.xs=inp.xs||{};X.forEach(x=>{if(inp.xs[x.k]===undefined)inp.xs[x.k]=!!x.def&&!(x.tour&&state.eco["x_"+x.k])});
        return '<div class="catt">Capacités de classe</div>'+X.map(x=>{const used=x.tour&&state.eco["x_"+x.k];const co=x.chat?chatOptions(c):null;if(x.chat&&!inp.chatNiv&&co.length)inp.chatNiv=co[0][0];
          return '<div class="xrow"><label class="row small"><input type="checkbox" class="tog" data-xk="'+x.k+'"'+(inp.xs[x.k]?" checked":"")+(used||(x.chat&&!co.length)?" disabled":"")+'> '+esc(x.label)+(x.n?' <b class="xn" data-xn="'+x.k+'">+'+(x.chat?chatDes(inp.chatNiv):x.n)+'</b> '+(x.types?"":esc(x.type||"")):"")+(x.fixe!==undefined?' <b>+'+x.fixe+'</b> '+esc(x.type||""):"")+(used?' <span class="mute">(déjà utilisé ce tour)</span>':'')+(x.chat&&!co.length?' <span class="mute">(plus d\'emplacement)</span>':'')+'</label>'+
            (x.chat&&co.length?'<select data-chat>'+co.map(o=>'<option value="'+o[0]+'"'+(inp.chatNiv===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select>':'')+
            (x.types?'<select data-xt="'+x.k+'">'+x.types.map(t=>'<option'+((inp["xt_"+x.k]||x.type)===t?" selected":"")+'>'+t+'</option>').join("")+'</select>':'')+
            (x.n?'<input type="number" inputmode="numeric" class="xin" data-xj="'+x.k+'" placeholder="total" value="'+(inp["x_"+x.k]??"")+'">':'')+
            (x.n&&desDe(x.chat?chatDes(inp.chatNiv):x.n).length?'<div class="dchips" data-dg="x'+x.k+'" data-expr="'+esc(x.chat?chatDes(inp.chatNiv):x.n)+'"></div>':'')+'</div>'}).join("")})()+
      (RC().intense?'<label class="row small" style="margin-top:6px"><input type="checkbox" class="tog" id="aint" '+(inp.intense?"checked":"")+'> 🎯 Lancer intense réussi (critique forcé)</label>':'')+
      (ps.length?'<div class="catt">Bonus ajoutés</div>'+ps.map((p,k)=>{const used=p.parTour&&state.eco["p_"+p.label];return '<label class="row small" style="margin:4px 0"><input type="checkbox" class="tog" data-pk="'+k+'" '+(used?"":"checked")+'> '+esc(p.label)+' +'+num(p.val)+(p.type?' '+esc(p.type):'')+(p.parTour?(used?' <span class="mute">(déjà utilisé ce tour)</span>':' <span class="mute">(1×/tour)</span>'):'')+'</label>'}).join(""):'')+
      '<div id="ares"></div><div class="acts"><button class="btn" data-back>‹ Actions</button><button class="btn pri" data-go>Calculer</button></div>';
    box.querySelector("[data-back]").onclick=()=>attackModal(c,"list");
    {const rb=box.querySelector("[data-roll3d]");if(rb)rb.onclick=()=>{
      // critique « tu lances 2× les dés » : on double le nombre de dés
      const fois=inp.crit&&critDe(c)==="double"?2:1,liste=[],grp=[];
      (a.des||[]).forEach((d,j)=>desDe(d.n,fois).forEach(t=>{liste.push(t);grp.push(j)}));
      extrasAtk(c,a).forEach(x=>{if(inp.xs&&inp.xs[x.k]&&x.n)desDe(x.chat?chatDes(inp.chatNiv):x.n,fois).forEach(t=>{liste.push(t);grp.push("x"+x.k)})});
      if(!liste.length)return;
      plateauDes({des:liste,titre:a.nom+(fois>1?" · critique":""),explose:critDe(c)==="explosif",onResult:res=>{
        const som={},det={};res.forEach((r,k)=>{som[grp[k]]=(som[grp[k]]||0)+r.v;const g=String(grp[k])[0]==="x"?String(grp[k]):"d"+grp[k];(det[g]=det[g]||[]).push((r.suite||[r.v]).slice())});
        Object.assign(inp.det,det);
        Object.entries(som).forEach(([j,v])=>{if(j[0]==="x"){const k=j.slice(1);inp["x_"+k]=v;const e=box.querySelector('[data-xj="'+k+'"]');if(e)e.value=v;return}inp[j]=v;const e=box.querySelector('[data-j="'+j+'"]');if(e)e.value=v});
        if(critDe(c)==="explosif"&&res.some(r=>r.explo)){inp.crit=true;const cb=box.querySelector("#acrit");if(cb)cb.checked=true}
        peindreTout();majCrit();
      }});
    }}
    // ---- cases par dé : chaque dé a sa case ; un dé au max ouvre une case d'explosion (règle des dés explosifs), le total se fait tout seul ----
    inp.det=inp.det||{};
    const explo=()=>critDe(c)==="explosif",fDes=()=>inp.crit&&critDe(c)==="double"?2:1;
    const totEl=g=>g[0]==="d"?box.querySelector('[data-j="'+g.slice(1)+'"]'):box.querySelector('[data-xj="'+g.slice(1)+'"]');
    const setTot=(g,v)=>{if(g[0]==="d")inp[g.slice(1)]=v;else{inp["x_"+g.slice(1)]=v;if(v!==""){inp.xs[g.slice(1)]=true;const cb=box.querySelector('[data-xk="'+g.slice(1)+'"]');if(cb)cb.checked=true}}const e=totEl(g);if(e)e.value=v};
    const cP=c;
    const peindre=(el,focus)=>{const g=el.dataset.dg,faces=desDe(el.dataset.expr,fDes()),ch=inp.det[g]=(inp.det[g]||[]).slice(0,faces.length);
      el.innerHTML=faces.map((f,i)=>{const c=ch[i]=ch[i]||[""];let h='';
        c.forEach((v,s)=>{const max=explo()&&num(v)===f;h+=(s?'<span class="dboom">💥</span>':'')+'<input type="number" inputmode="numeric" min="1" max="'+f+'" class="'+(max?"dmax":"")+'" data-dd="'+g+'|'+i+'|'+s+'" placeholder="d'+f+'" value="'+(v===""?"":v)+'">'});
        if(explo()&&c.length&&num(c[c.length-1])===f){h+='<span class="dboom">💥</span><input type="number" inputmode="numeric" min="1" max="'+f+'" data-dd="'+g+'|'+i+'|'+c.length+'" placeholder="d'+f+'" class="drel">'}
        const nb=explo()&&bonusP(cP,"explobonus")?c.filter(v=>num(v)===f).length:0,B=((inp.detB=inp.detB||{})[g]=inp.detB[g]||[])[i]=(inp.detB[g][i]||[]).slice(0,nb);
        for(let j=0;j<nb;j++)h+='<span class="dboom">➕</span><input type="number" inputmode="numeric" min="1" max="'+f+'" class="dbon" data-db="'+g+'|'+i+'|'+j+'" placeholder="d'+f+'" value="'+(B[j]??"")+'" title="Dé bonus non explosif">';
        return '<span class="dch">'+h+'</span>'}).join("");
      el.querySelectorAll("[data-dd]").forEach(e=>e.oninput=()=>{const [gg,i,st]=e.dataset.dd.split("|"),f=faces[+i],c=inp.det[gg][+i];let v=e.value===""?"":Math.max(1,Math.min(f,num(e.value)));
        c[+st]=v;if(!(explo()&&v===f))c.length=+st+1;// plus de max : la chaîne s'arrête là
        recalc(gg);
        // règle de la table : un dé au max déclenche le critique (et se décoche tout seul si on corrige)
        if(explo()){const cb=box.querySelector("#acrit"),boom=box.querySelector(".dchips input.dmax")||v===f;if(boom&&!inp.crit){inp.crit=true;inp.critAuto=true;if(cb)cb.checked=true}else if(!boom&&inp.critAuto){const reste=Object.entries(inp.det).some(([k,L])=>{const el2=box.querySelector('[data-dg="'+k+'"]');const fs=el2?desDe(el2.dataset.expr,fDes()):[];return L.some((cc,ii)=>cc.some(x=>num(x)===fs[ii]))});if(!reste){inp.crit=false;inp.critAuto=false;if(cb)cb.checked=false}}}
        const nxt=v===f&&explo()?gg+"|"+i+"|"+(+st+1):gg+"|"+(+i+1)+"|0";peindre(el,v===""?null:nxt)});
      el.querySelectorAll("[data-db]").forEach(e=>e.oninput=()=>{const [gg,i,j]=e.dataset.db.split("|"),f=faces[+i];inp.detB[gg][+i][+j]=e.value===""?"":Math.max(1,Math.min(f,num(e.value)));recalc(gg)});
      if(focus){const n=el.querySelector('[data-dd="'+focus+'"]');if(n)n.focus()}};
    // total = tous les dés tapés + chaînes d'explosion + dés bonus non explosifs
    const recalc=gg=>{const all=(inp.det[gg]||[]).flat().concat(((inp.detB||{})[gg]||[]).flat()).filter(x=>x!==""&&x!==undefined);setTot(gg,all.length?all.reduce((t,x)=>t+num(x),0):"")};
    const peindreTout=()=>box.querySelectorAll(".dchips").forEach(el=>peindre(el));peindreTout();
    const majCrit=()=>{const ci=box.querySelector("#critinfo");if(ci){const b=ci.querySelector("b");if(inp.crit&&!b)ci.insertAdjacentHTML("beforeend",' <b>Critique !</b>');if(!inp.crit&&b)b.remove()}};
    box.addEventListener("input",()=>setTimeout(majCrit,0));
    box.querySelectorAll("[data-critp]").forEach(bt=>bt.onclick=()=>{if(!canEdit(c))return toast("Lecture seule");c.critPerso=bt.dataset.critp;schedule(c);inp.det={};inp.crit=false;inp.critAuto=false;state._keepIn=true;attackModal(c,"dice",i);toast("Règle des critiques de "+c.nom+" : "+CRITS[c.critPerso])});
    box.querySelectorAll("[data-j]").forEach(e=>e.oninput=()=>{inp[e.dataset.j]=e.value});
    box.querySelectorAll("[data-xj]").forEach(e=>e.oninput=()=>{inp["x_"+e.dataset.xj]=e.value;if(e.value!==""){inp.xs[e.dataset.xj]=true;const cb=box.querySelector('[data-xk="'+e.dataset.xj+'"]');if(cb)cb.checked=true}});
    box.querySelectorAll("[data-xk]").forEach(e=>e.onchange=()=>{inp.xs[e.dataset.xk]=e.checked});
    box.querySelectorAll("[data-xt]").forEach(e=>e.onchange=()=>{inp["xt_"+e.dataset.xt]=e.value});
    {const sc=box.querySelector("[data-chat]");if(sc)sc.onchange=()=>{inp.chatNiv=sc.value;const b=box.querySelector('[data-xn="chat"]');if(b)b.textContent="+"+chatDes(sc.value)}}
    box.querySelector("#acrit").onchange=e=>{inp.crit=e.target.checked;if(critDe(c)==="double")peindreTout()};
    {const ai=box.querySelector("#aint");if(ai)ai.onchange=e=>{inp.intense=e.target.checked;if(inp.intense){inp.crit=true;box.querySelector("#acrit").checked=true}}}
    let entry=null;
    box.querySelector("[data-go]").onclick=()=>{
      const on=new Set([...box.querySelectorAll("[data-pk]")].filter(e=>e.checked).map(e=>+e.dataset.pk));
      const r=computeAtk(c,i,ps.filter((p,k)=>on.has(k)),!entry);
      if(!entry){entry={nom:a.nom,total:r.total,types:r.types};state.turnLog.push(entry)}else{entry.total=r.total;entry.types=r.types}
      const other=a.main?c.attaques.findIndex(x=>isStruct(x)&&x.main&&x.main!==a.main&&atkKind(x)==="arme"):-1;
      box.querySelector("#ares").innerHTML=r.html+turnBox()+'<div class="row" style="margin-top:10px;flex-wrap:wrap">'+(other>=0?'<button class="btn pri" data-chain="'+other+'" style="flex:1"><i class=kic></i> Enchaîner : '+esc(c.attaques[other].nom)+'</button>':'')+'<button class="btn" data-more style="flex:1">+ Autre attaque</button></div>';
      const ch=box.querySelector("[data-chain]");if(ch)ch.onclick=()=>{state.atkIn[+ch.dataset.chain]={};attackModal(c,"dice",+ch.dataset.chain)};
      box.querySelector("[data-more]").onclick=()=>attackModal(c,"list");
      box.querySelector("[data-go]").textContent="Recalculer";rerenderPane();
    };

    const f=box.querySelector("[data-j]");if(f)setTimeout(()=>f.focus(),50);
  }
  const x=box.querySelector("[data-x]");if(x)x.onclick=()=>m.remove();
}
function computeAtk(c,i,ps,spend){
  const a=c.attaques[i];const inp=state.atkIn[i]||{};const lines=[];const byType={};const notes=[];
  const mainType=(a.des&&a.des[0]&&a.des[0].type)||"";
  const add=(label,v,type)=>{if(!v)return;lines.push([label,v,type||""]);const t=type||"(arme)";byType[t]=(byType[t]||0)+v};
  const cm=critDe(c);(a.des||[]).forEach((d,j)=>{add("Dés "+(d.n||"")+(inp.crit&&cm==="double"?" (critique)":""),num(inp[j]),d.type||mainType);
    if(inp.crit&&cm==="max"){const mx=String(d.n||"").replace(/\s/g,"").split("+").reduce((s,t)=>{const m=t.match(/^(\d*)d(\d+)$/i);return s+(m?(num(m[1])||1)*num(m[2]):0)},0);add("Critique : "+(d.n||"dés")+" au max",mx,d.type||mainType)}});
  if(inp.intense)notes.push("🎯 Lancer intense : réussite critique, sans modificateur au jet.");
  extrasAtk(c,a).forEach(x=>{if(!(inp.xs&&inp.xs[x.k]))return;const xty=inp["xt_"+x.k]||x.type||mainType;if(x.n)add(x.label.replace(/ \(.*\)$/,"")+(x.chat?" ("+chatDes(inp.chatNiv)+")":""),num(inp["x_"+x.k]),xty);if(x.fixe)add(x.label.replace(/ ·.*$/,""),x.fixe,xty);if(x.note)notes.push(x.note);
    if(spend){if(x.tour)state.eco["x_"+x.k]=true;
      if(x.k==="etou"&&!depense(c,"Points de discipline"))notes.push("⚠️ Plus de points de discipline !");
      if(x.chat){if(inp.chatNiv==="g"){const r=ress(c,"Châtiment gratuit");if(r)r.act=Math.max(0,num(r.act)-1)}else{const sl=c.slots[num(inp.chatNiv)-1];if(sl)sl.used=Math.min(num(sl.max),num(sl.used)+1)}}
      schedule(c)}});
  if(c.claEtat&&c.claEtat.rage&&a.carac==="for"&&clv(c,"Barbare"))add("Rage",rageBonus(clv(c,"Barbare")),mainType);
  if(a.carac&&a.modDegats!==false)add(ABN[a.carac],mod(carE(c,a.carac)),mainType);
  (a.fixe||[]).forEach(f=>add(f.label||"Bonus",num(f.val),f.type||mainType));
  ps.forEach(p=>{if(p.siType&&!byType[p.siType])return;add(p.label,num(p.val),p.type||mainType);if(p.parTour)state.eco["p_"+p.label]=true});
  (a.pct||[]).forEach(p=>{const t=p.type||mainType;const base=byType[t]||0;const b=Math.floor(base*num(p.val)/100);if(b){lines.push([p.label+" +"+num(p.val)+" %",b,t]);byType[t]=base+b}});
  (a.sansPassifs?[]:(c.passifs||[])).forEach(p=>{if(p.note&&passApplies(p,a)&&(!p.siType||byType[p.siType]))notes.push(p.note)});
  if(inp.crit)(c.passifs||[]).forEach(p=>{if(p.noteCrit&&passApplies(p,a))notes.push(p.noteCrit)});
  let coutTxt="";if(a.cout){const r=c.ressources.find(x=>x.nom===a.cout);if(r){if(!spend)coutTxt=a.cout+" : "+num(r.act)+" restant";else if(num(r.act)>0){r.act=num(r.act)-1;coutTxt=a.cout+" : "+r.act+" restant";schedule(c)}else coutTxt="⚠️ Plus de "+a.cout+" !"}}
  if(inp.crit&&cm==="x2"){Object.keys(byType).forEach(t=>{lines.push(["Critique ×2 ("+(t==="(arme)"?"arme":t)+")",byType[t],t==="(arme)"?"":t]);byType[t]*=2})}
  const total=Object.values(byType).reduce((s,v)=>s+v,0);
  return {total,types:byType,html:'<div class="atkres">'+lines.map(([l,v,t])=>'<div class="rl"><span>'+esc(l)+'</span><b>'+sg(v)+'</b><span class="mute">'+esc(t)+'</span></div>').join("")+
    '<div class="rt">Total : <b>'+total+'</b> dégâts</div><div class="small mute">'+Object.entries(byType).map(([t,v])=>v+" "+t).join(" · ")+'</div>'+
    (coutTxt?'<div class="small" style="margin-top:6px;color:var(--warn)">'+esc(coutTxt)+'</div>':'')+
    notes.map(n=>'<div class="small rem">📌 '+esc(n)+'</div>').join("")+'</div>'};
}
state.turnLog=[];
const turnTotal=()=>state.turnLog.reduce((s,e)=>s+e.total,0);
function turnBox(){if(!state.turnLog.length)return "";const t={};state.turnLog.forEach(e=>Object.entries(e.types).forEach(([k,v])=>t[k]=(t[k]||0)+v));
  return '<div class="turnbox"><div class="row"><span style="flex:1">Dégâts ce tour</span><b>'+turnTotal()+'</b></div><div class="small">'+state.turnLog.map(e=>esc(e.nom)+" "+e.total).join(" + ")+'</div><div class="small mute">'+Object.entries(t).map(([k,v])=>v+" "+k).join(" · ")+'</div></div>'}
// Préréglages connus
state.atkIn={};
const SEIKO_V=2;
function presetFor(c){return c.nom==="Seiko"&&num(c.presetV)<SEIKO_V?"seiko":""}
function applyPreset(c){
  if(presetFor(c)!=="seiko")return;
  const W={kind:"arme",carac:"dex",maitrise:true,modDegats:true,bonusToucher:0,jetAttaque:true,fixe:[],pct:[]};
  const S2=(nom,des,note,extra)=>Object.assign({nom,kind:"sort",carac:"",maitrise:false,modDegats:false,bonusToucher:0,jetAttaque:false,fixe:[],pct:[],des,degats:note},extra||{});
  c.attaques=[
    Object.assign({},W,{nom:"Kuroi Ventus",main:"D",des:[{n:"1d8",type:"tranchant"}],degats:"Katana ancestral. Dés à vérifier."}),
    Object.assign({},W,{nom:"Ruine",main:"G",des:[{n:"1d8",type:"tranchant"},{n:"1d8",type:"nécrotique"}],pct:[{label:"Ruine",val:10,type:"nécrotique"}],degats:"Avaleuse de vie +1d8 nécrotique. Ambidextre : bonus de Dex ajouté en main gauche."}),
    Object.assign({},W,{nom:"Écho : Libération incarnée",main:"",des:[{n:"1d8",type:"tranchant"}],cout:"Libération incarnée",degats:"Attaque de mêlée en plus de ton Écho quand tu fais l'action Attaquer. Copie l'arme équipée à l'invocation."}),
    Object.assign({},W,{nom:"Tempête nécrotique (Ruine)",kind:"autre",carac:"",jetAttaque:false,maitrise:false,modDegats:false,sansPassifs:true,des:[{n:"4d6",type:"nécrotique"}],pct:[{label:"Ruine",val:10,type:"nécrotique"}],cout:"Charges de Ruine",degats:"1 action, une cible en vue jusqu'à 9 m."}),
    S2("Contact glacial",[{n:"3d8",type:"nécrotique"}],"Tour de magie, attaque de sort au contact (36 m en 2014). La cible ne peut pas regagner de PV jusqu'à ton prochain tour. Version maison : à vérifier.",{jetAttaque:true,carac:"cha",maitrise:true}),
    S2("Vague tonnante (pacte niv 4)",[{n:"5d8",type:"tonnerre"}],"Cube de 4,5 m. JdS Con : repoussé de 3 m, moitié des dégâts si réussi."),
    S2("Fracassement (pacte niv 4)",[{n:"5d8",type:"tonnerre"}],"Sphère de 3 m à 18 m. JdS Con, moitié si réussi."),
    S2("Éclair (pacte niv 4)",[{n:"9d6",type:"foudre"}],"Ligne de 30 m sur 1,5 m. JdS Dex, moitié si réussi."),
    {nom:"Élémentaire de foudre : Écrasement",kind:"autre",carac:"",maitrise:false,modDegats:false,bonusToucher:0,jetAttaque:false,sansPassifs:true,des:[{n:"1d10",type:"foudre"}],fixe:[{label:"4 + niveau du sort (4)",val:8,type:"foudre"}],pct:[],degats:"Attaque de l'élémentaire (2 attaques par tour avec un emplacement de niveau 4)."}
  ];
  c.passifs=[
    {label:"Colère du génie",val:prof(c),type:"foudre",applique:"attaque",parTour:true,siType:"",note:""},
    {label:"Totem de force Brutus",val:1,type:"",applique:"arme",parTour:false,siType:"",note:""},
    {label:"Pourfendeur",val:0,type:"",applique:"arme",parTour:false,siType:"tranchant",note:"Pourfendeur : la cible perd 3 m de vitesse jusqu'au début de ton prochain tour.",noteCrit:"Pourfendeur (critique) : la cible a le désavantage à ses attaques jusqu'à ton prochain tour."}
  ];
  const R=(nom,max,reset)=>{const o=c.ressources.find(r=>r.nom===nom);if(o){o.max=max;o.reset=reset}else c.ressources.push({nom,act:max,max,reset})};
  c.ressources=c.ressources.filter(r=>!/Charges de la Lance/.test(r.nom));
  const old=c.ressources.find(r=>/^Charges de Ruine/.test(r.nom));if(old)old.nom="Charges de Ruine";
  R("Charges de Ruine",5,"Autre");R("Libération incarnée",Math.max(1,mod(carE(c,"con"))),"Repos long");R("Fougue (action en plus)",1,"Repos court");
  R("Kuroi Ventus : arrêt du temps",Math.max(1,mod(carE(c,"sag"))),"Repos long");R("Vol élémentaire (9 m, 10 min)",prof(c),"Repos long");R("Répit en bouteille",1,"Repos long");R("Charges de la Lance (si équipée)",4,"Autre");
  const D=(nom,desc)=>{if(!c.dons.some(d=>d.nom===nom))c.dons.push({nom,desc})};
  D("Combattant accompli","Immunisé contre la peur et le charme.");
  D("Attaques précises","Tu peux relancer une fois un dé de toucher qui fait 2 ou 3.");
  D("Senryaku ka","Tu choisis ton tour de passage en combat.");
  D("Ambidextre","Avec une arme dans chaque main, tu ajoutes ton bonus de dégâts à l'attaque en main gauche.");
  D("Duelliste","Une arme de mêlée dans une main et rien dans l'autre : +2 aux dégâts avec cette arme.");
  D("Kuroi Ventus (Tokidome)","Action bonus ou réaction : tu arrêtes le temps pour tout ce qui est à 72 m. Tu gagnes 2 tours (1 minute hors combat). Une action hostile envers une créature rompt l'effet. Utilisations : bonus de mental (min. 1) par repos long.");
  D("Fougue","Une fois par repos court, une action en plus de ton action normale pendant ton tour.");
  D("Manifestation d'Écho","Action bonus : un Écho apparaît à 4 m (CA 14 + maîtrise = "+(14+prof(c))+", 1 PV, immunisé aux conditions). Il se déplace de 9 m sur ton ordre et disparaît au-delà de 9 m. Action bonus + 3 vitesses : échange de place. Tu peux attaquer depuis l'Écho, et il peut faire tes attaques d'opportunité. Il copie l'arme équipée à l'invocation.");
  D("Libération incarnée","Quand tu fais l'action Attaquer, une attaque de mêlée en plus avec ton Écho. Utilisations : bonus de Constitution par repos long.");
  D("Patron : Génie de la Foudre","Sorts de génie : Détection du mal et du bien, Vague tonnante (1) ; Force fantasmagorique, Fracassement (2) ; Création de nourriture et d'eau, Éclair (3) ; Assassin imaginaire, Convocation d'Élémentaire de Foudre (4) ; Création, Foulée dimensionnelle (5) ; Souhait (9).");
  D("Colère du génie","Une fois par tour, quand tu touches avec une attaque de mêlée, à distance ou de sort : + bonus de maîtrise ("+prof(c)+") dégâts de foudre.");
  D("Réceptacle du génie","Focaliseur. CA = DD de tes sorts, PV = niveau d'occultiste + maîtrise ("+(8+prof(c))+"). Immunisé poison et psychique. Répit en bouteille (action) : tu entres dans le réceptacle (cylindre de 6 m), jusqu'à 2 × maîtrise heures, sortie par action bonus. 1 fois par repos long.");
  D("Don élémentaire (niv 6)","Résistance aux dégâts de foudre. Action bonus : vol de 9 m pendant 10 minutes, bonus de maîtrise fois par repos long.");
  const ren=c.sorts.find(s=>/Invocation élémentaire de foudre/i.test(s.nom));
  const elemNote="Concentration jusqu'à 1 h, portée 27 m. Élémentaire : armure physique 0, armure magique 1 par niveau de sort, 50 PV (+10 par niveau au-dessus de 4), vitesse 12 m, vol plané 12 m. For 18, Dex 15, Con 17. Résiste au tonnerre, immunisé foudre et poison. Attaques = niveau du sort ÷ 2 ; Écrasement : 1d10 + 4 + niveau du sort en foudre. Il a sa propre initiative.";
  if(ren){ren.nom="Convocation d'Élémentaire de Foudre";ren.note=elemNote;ren.conc=true}
  else if(!c.sorts.some(s=>/Élémentaire de Foudre/i.test(s.nom)))c.sorts.push({niv:4,nom:"Convocation d'Élémentaire de Foudre",prep:true,conc:true,note:elemNote});
  if(!c.sorts.some(s=>/Fracassement/i.test(s.nom)))c.sorts.push({niv:2,nom:"Fracassement",prep:true,conc:false,note:"Sphère de 3 m à 18 m. JdS Con : 3d8 tonnerre, moitié si réussi. +1d8 par niveau au-dessus du 2e."});
  if(!c.sorts.some(s=>/Contact glacial/i.test(s.nom)))c.sorts.push({niv:0,nom:"Contact glacial",prep:true,conc:false,note:"Attaque de sort : 3d8 nécrotique au niveau 11. La cible ne regagne pas de PV jusqu'à ton prochain tour."});
  if(!num(c.pacte.max)){c.pacte={niv:4,max:2,used:0}}
  c.presetV=SEIKO_V;
}

// Animations d'ouverture des onglets
// ===== Cartes du groupe =====
const CARTES=new Map();
const DDD_MAP="https://www.donjondudragon.fr/map";
const MAP_SRC=[
  ["Dyson Logos","Plus de 700 cartes dessinées à la main : villages, ports, cryptes, temples, égouts, tours. Gratuites, même en usage commercial, en créditant « Cartography by Dyson Logos ».","https://dysonlogos.blog/maps/commercial-maps/","✒️"],
  ["Raznag, le Donjon Sans Fin","Créateur francophone : des niveaux de donjon en couleur, plusieurs variantes, prix libre. Usage personnel.","https://raznag.itch.io/the-dungeon-that-never-ends-level-6-to-10","🇫🇷"],
  ["2-Minute Tabletop","Cartes de combat illustrées (forêt, port, désert, glace…) avec une collection gratuite. Usage personnel.","https://shop.2minutetabletop.com/blogs/news/free-battle-maps-assets-by-2-minute-tabletop","🎨"],
  ["Czepeku","Les cartes de combat les plus connues de Patreon, très détaillées. Un pack d'introduction gratuit en s'inscrivant à leur lettre.","https://czepeku.com/","🏰"],
  ["Carte interactive de Faerûn","Carte de Faerûn faite par un fan, zoomable, gratuite (prix libre).","https://fullen.itch.io/interactive-map-of-faerun","🌍"],
  ["Donjon du Dragon","La carte de la communauté francophone Donjon du Dragon.","https://www.donjondudragon.fr/map","🐉"]];
function cartesPane(){
  const ks=[...CARTES.values()].sort((a,b)=>(b.ts||0)-(a.ts||0));
  return '<div class="card"><h3>🗺️ Cartes</h3><div class="hint" style="margin:-4px 0 10px">Les cartes du groupe : monde, villes, donjons… Ajoute une photo ou une image, tout le monde la voit.</div>'+
    (readOnly?'':'<button class="btn pri" data-act="carteadd" style="width:100%">➕ Ajouter une carte</button>')+'</div>'+
    (ks.length?'<div class="cgrid">'+ks.map(k=>'<button class="cthumb" data-act="carteview" data-id="'+esc(k.id)+'"><img src="'+esc(k.img||k.url||"")+'" alt="" loading="lazy"><span>'+esc(k.nom||"Carte")+'</span></button>').join("")+'</div>'
      :'<div class="card hint" style="text-align:center">Aucune carte pour l\'instant.</div>')+
    '<div class="card"><h3>🧭 Cartes de passionnés</h3><div class="hint" style="margin:-4px 0 10px">Choisis une carte sur ces sites, enregistre l\'image ou fais une capture, puis ajoute-la avec « Ajouter une carte ». Pense à créditer l\'auteur dans le nom.</div>'+
    MAP_SRC.map(s=>'<a class="msrc" href="'+s[2]+'" target="_blank" rel="noopener"><span class="msi">'+s[3]+'</span><span><b>'+esc(s[0])+'</b><small>'+esc(s[1])+'</small></span><span class="msa">↗</span></a>').join("")+'</div>';
}
function shrinkImg(file){return new Promise((ok,ko)=>{const fr=new FileReader();fr.onerror=()=>ko(new Error("Lecture impossible"));fr.onload=()=>{const im=new Image();im.onerror=()=>ko(new Error("Image illisible"));im.onload=()=>{let max=2000,q=.82,out="";for(let t=0;t<8;t++){const r=Math.min(1,max/Math.max(im.width,im.height));const cv=document.createElement("canvas");cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);out=cv.toDataURL("image/jpeg",q);if(out.length<900000)return ok(out);if(q>.6)q-=.1;else max=Math.round(max*.8)}ok(out)};im.src=fr.result};fr.readAsDataURL(file)})}
function carteAddModal(){
  const m=modal('<h2>Ajouter une carte</h2><label class="f">Nom</label><input id="cnom" placeholder="Ex. Quartier des canaux"><label class="f" style="margin-top:10px">Image</label><input id="cfile" type="file" accept="image/*"><div class="hint" style="margin:6px 0">ou un lien vers une image :</div><input id="curl" placeholder="https://…" autocapitalize="off"><div id="cerr" class="hint" style="color:var(--bad);margin-top:6px"></div><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>Ajouter</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();
  const err=t=>{m.querySelector("#cerr").textContent=t};
  m.querySelector("[data-ok]").onclick=async()=>{
    const nom=m.querySelector("#cnom").value.trim(),f=m.querySelector("#cfile").files[0],url=m.querySelector("#curl").value.trim();
    if(!f&&!/^https?:\/\//.test(url))return err("Choisis une image ou colle un lien qui commence par http.");
    const b=m.querySelector("[data-ok]");b.disabled=true;b.textContent="Envoi…";
    try{const img=f?await shrinkImg(f):"";const id="carte-"+uid();const o={nom:nom||(f?f.name.replace(/\.[^.]+$/,""):"Carte"),img,url:f?"":url,par:(me&&me.nom)||"",ts:Date.now()};
      CARTES.set(id,Object.assign({id},o));if(remote)enqueue(keyOf("groupe",id),()=>fs.setDoc(ref("groupe",id),o));m.remove();rerenderPane()}
    catch(e){b.disabled=false;b.textContent="Ajouter";err(e.message||"Erreur")}};
}
function carteView(id){
  const k=CARTES.get(id);if(!k)return;let z=1;
  const m=modal('<div class="cview-h"><b>'+esc(k.nom||"Carte")+'</b><span class="hint">'+(k.par?"ajoutée par "+esc(k.par):"")+'</span></div><div class="cview"><img src="'+esc(k.img||k.url)+'" alt=""></div><div class="acts"><button class="btn" data-z="-1">➖</button><button class="btn" data-z="1">➕</button>'+(readOnly?'':'<button class="btn" data-act="cartedel" data-id="'+esc(id)+'" style="color:var(--bad)">Supprimer</button>')+'<button class="btn pri" data-x>Fermer</button></div>');
  m.classList.add("cmodal");const im=m.querySelector(".cview img");
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{z=Math.max(1,Math.min(5,z+Number(b.dataset.z)));im.style.width=(z*100)+"%"});
  const del=m.querySelector("[data-act=cartedel]");if(del)del.onclick=()=>act("cartedel",null,{id});
  im.ondblclick=()=>{z=z>1?1:2.5;im.style.width=(z*100)+"%"};
}
// ===== Effets vivants des cartes =====
const fxHash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return h};
function fxRnd(seed){let r=seed||7;return ()=>{r=(r*9301+49297)%233280;return r/233280}}
const fxBolt=(p,i,seed)=>{const d=zig(p[0],p[1],p[2],p[3],p[4]||9,p[5]||7,seed+i*17);return '<g class="fb" style="--t:'+(2.4+((seed+i*3)%5)*.45).toFixed(2)+'s;--d:-'+(i*.83+(seed%7)*.21).toFixed(2)+'s"><path class="fbg" d="'+d+'"/><path class="fbc" d="'+d+'"/></g>'};
const fxPart=(x,y,r,dx,dy,t,d,w)=>'<circle class="fp'+(w?" w":"")+'" cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="'+r.toFixed(1)+'" style="--dx:'+dx.toFixed(0)+'px;--dy:'+dy.toFixed(0)+'px;--t:'+t.toFixed(2)+'s;--d:-'+d.toFixed(2)+'s"/>';
const fxRing=(x,y,r,t,d)=>'<circle class="fr" cx="'+x+'" cy="'+y+'" r="'+r+'" style="--t:'+t+'s;--d:-'+d+'s"/>';
const fxGlint=(d,t,dl)=>'<path class="fs fsg" pathLength="1" d="'+d+'" style="--t:'+t+'s;--d:-'+dl+'s"/><path class="fs" pathLength="1" d="'+d+'" style="--t:'+t+'s;--d:-'+dl+'s"/>';
const fxEye=(x,y,g,r,cls,dl)=>'<circle class="fe'+(cls?" "+cls:"")+'" cx="'+x+'" cy="'+y+'" r="'+(r||2.7)+'" fill="url(#'+g+')"'+(dl?' style="animation-delay:-'+dl+'s"':'')+'/>';
const fxFog=(x,y,rx,ry,dx,t,d,g)=>'<ellipse class="fg" cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+rx.toFixed(0)+'" ry="'+ry.toFixed(0)+'" fill="url(#'+g+')" style="--dx:'+dx.toFixed(0)+'px;--t:'+t.toFixed(1)+'s;--d:-'+d.toFixed(1)+'s"/>';
const fxTw=(x,y,z,t,d)=>'<path class="ftw" d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z" transform="translate('+x.toFixed(0)+','+y.toFixed(0)+') scale('+z.toFixed(2)+')" style="--t:'+t.toFixed(2)+'s;--d:-'+d.toFixed(2)+'s"/>';
function fxKind(k){const e=nrm(k.elem).replace(/[^a-z]/g,"");
  return {foudre:"bolt",tonnerre:"ring",feu:"ember",froid:"snow",necrotique:"wisp",psychique:"ripple",force:"ripple",radiant:"ray",arcane:"rune",tranchant:"blade",perforant:"blade",contondant:"blade",passif:"ward",capa:"mote",poison:"wisp",acide:"wisp"}[e]||"mote"}
function cardFx(k,im){
  const H=im?150:140,kind=im?im.fx:(sceneOf(k)==="temps"?"temps":fxKind(k)),seed=fxHash(k.key||k.nom||"x"),R=fxRnd(seed),gid="cg"+(++ARTN);let s="",col=im&&im.col;
  const parts=(n,f)=>{let o="";for(let i=0;i<n;i++)o+=f(i);return o};
  switch(kind){
    // --- Illustrations de Seiko : effets calés sur l'image ---
    case "kuroi":
      s='<rect class="ffl" width="200" height="'+H+'" style="--t:3.3s"/>'+[[126,102,192,26,10,8],[126,102,58,146,8,7],[126,102,199,92,8,6],[44,58,4,8,7,6],[126,102,150,60,5,5]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        fxGlint("M18 44 L162 146",3.8,0)+fxGlint("M126 102 L200 52",3.8,1.6)+'<circle class="fc" cx="126" cy="102" r="20" fill="url(#'+gid+')"/>'+
        parts(14,i=>{const a=R()*6.28,d=24+R()*50;return fxPart(126,102,.7+R()*1.1,Math.cos(a)*d,Math.sin(a)*d,.9+R()*1.3,R()*2,i%3===0)});break;
    case "fracas":
      s=[0,1,2].map(i=>fxRing(44,120,70+i*4,2.7,i*.9)).join("")+'<circle class="fc" cx="44" cy="120" r="34" fill="url(#'+gid+')"/>'+
        [[98,92,50,118,7,6],[70,70,40,112,6,5],[44,120,10,96,5,5]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(18,i=>{const a=-2.6+R()*3.2,d=40+R()*90;return '<path class="fp sh" d="M0 0l'+(3+R()*5).toFixed(1)+' -2l'+(1+R()*3).toFixed(1)+' '+(4+R()*4).toFixed(1)+'z" transform="translate('+(40+R()*30).toFixed(0)+','+(105+R()*25).toFixed(0)+')" style="--dx:'+(Math.cos(a)*d).toFixed(0)+'px;--dy:'+(Math.sin(a)*d).toFixed(0)+'px;--t:'+(1.8+R()*2).toFixed(2)+'s;--d:-'+(R()*3).toFixed(2)+'s"/>'});break;
    case "echo":
      s=fxGlint("M44 100 L134 151",3.4,0)+parts(5,i=>'<path class="fw thin" d="M'+(24+i*38)+' '+(150-R()*20).toFixed(0)+'q-9 -18 0 -36t0 -36" style="--t:'+(3+R()*2).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s"/>')+
        parts(12,i=>fxPart(R()*200,60+R()*90,.8+R()*1.4,-10+R()*20,-30-R()*40,2+R()*2.5,R()*4,i%4===0));break;
    case "elem":
      s='<rect class="ffl" width="200" height="'+H+'" style="--t:2.9s"/><circle class="fc" cx="98" cy="70" r="26" fill="url(#'+gid+')"/><circle class="fc" cx="98" cy="24" r="12" fill="url(#'+gid+')"/>'+
        [[98,74,82,149,9,7],[98,74,118,149,9,7],[58,112,36,60,6,6],[138,112,164,60,6,6],[98,74,60,104,5,5],[98,74,136,104,5,5]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(14,i=>fxPart(70+R()*56,90+R()*55,.7+R()*1.2,-14+R()*28,-30-R()*50,1.2+R()*1.8,R()*3,i%3===0));break;
    case "flammes":
      s='<circle class="fc" cx="108" cy="56" r="44" fill="url(#'+gid+')"/><g class="frr fast"><circle cx="108" cy="56" r="27"/><circle cx="108" cy="56" r="19" class="in"/></g>'+[0,1].map(i=>fxRing(108,56,46,3.2,i*1.6)).join("")+
        parts(16,i=>fxPart(84+R()*48,30+R()*50,.8+R()*1.4,-18+R()*36,-34-R()*46,1.3+R()*1.8,R()*3,i%4===0))+
        parts(10,i=>fxPart(16+R()*60,118+R()*30,.9+R()*1.5,-30+R()*26,-26-R()*40,1.6+R()*2,R()*3.5))+
        parts(8,i=>fxPart(100+R()*40,96+R()*50,.8+R()*1.2,-8+R()*16,-30-R()*30,1.2+R()*1.6,R()*3,i%3===0));break;
    case "tempete":
      s=fxGlint("M22 50 Q100 105 200 146",3.6,0)+[[40,62,112,108,6,5],[112,108,192,142,6,5],[150,30,186,70,5,5]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(5,i=>'<path class="fw thin" d="M'+(14+i*42+R()*12).toFixed(0)+' '+(150-R()*26).toFixed(0)+'q-9 -18 0 -36t0 -36" style="--t:'+(3+R()*2).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s"/>')+
        parts(16,i=>fxPart(R()*200,50+R()*100,.7+R()*1.2,-14+R()*28,-26-R()*40,1.8+R()*2.2,R()*4,i%4===0))+
        fxEye(26,108,gid,3.6)+fxEye(15.5,112.5,gid,3.6,"",.2)+fxEye(164.5,17,gid,2.8,"",1.4)+fxEye(171.5,21.5,gid,2.8,"",1.6);break;
    case "eclair":
      s='<rect class="ffl" width="200" height="'+H+'" style="--t:2.6s"/><circle class="fc" cx="95" cy="46" r="28" fill="url(#'+gid+')"/>'+
        [[95,46,200,58,9,6],[95,46,200,96,9,7],[95,46,186,4,8,7],[95,46,150,150,8,7],[95,46,200,78,6,4],[95,46,120,2,6,6]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(16,i=>fxPart(92+R()*10,40+R()*12,.7+R()*1.2,30+R()*80,-30+R()*70,.7+R()*1.1,R()*2.4,i%2===0));break;
    case "fougue":
      s=fxGlint("M24 58 Q110 108 200 143",3.4,0)+fxEye(148.5,57,gid+"r",5)+
        parts(24,i=>fxPart(R()*200,60+R()*90,.7+R()*1.5,-16+R()*32,-40-R()*60,1.4+R()*2.2,R()*4,i%5===0));break;
    case "tokidome":
      s='<g class="frr"><circle cx="100" cy="75" r="66"/><circle cx="100" cy="75" r="56" class="in"/></g>'+
        [[91,39.5,152,22,5,4],[91,39.5,128,58,4,4],[67,47.5,10,54,5,4],[67,47.5,32,78,4,4],[91,39.5,196,40,6,5]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(18,i=>fxPart(R()*200,R()*H,.7+R()*1.2,0,0,1.6+R()*2.6,R()*4,i%2===0));break;
    case "decharge":
      s='<rect class="ffl" width="200" height="'+H+'" style="--t:3.1s"/><circle class="fc" cx="124" cy="119" r="26" fill="url(#'+gid+')"/>'+
        [[124,119,2,57,8,5],[124,119,8,84,7,5],[124,119,58,26,7,6],[124,119,192,96,6,5],[124,119,164,150,5,5]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(18,i=>{const a=R()*6.28,d=26+R()*60;return fxPart(124,119,.7+R()*1.2,Math.cos(a)*d,Math.sin(a)*d,.8+R()*1.3,R()*2.4,i%3===0)});break;
    case "ruine":
      s=fxGlint("M0 15 L75 123",3.4,0)+[[6,24,40,74,6,5],[40,74,74,120,6,5],[30,58,70,50,5,4]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(5,i=>'<path class="fw thin" d="M'+(8+i*20+R()*10).toFixed(0)+' '+(150-R()*30).toFixed(0)+'q-9 -18 0 -36t0 -36" style="--t:'+(3+R()*2).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s"/>')+
        parts(16,i=>fxPart(R()*110,30+R()*120,.7+R()*1.2,-10+R()*30,-26-R()*40,1.8+R()*2.2,R()*4,i%4===0));break;
    case "fsacree":
      s='<circle class="fc" cx="118" cy="70" r="46" fill="url(#'+gid+')"/><g class="frr"><circle cx="55" cy="60" r="46"/><circle cx="55" cy="60" r="33" class="in"/></g>'+
        parts(24,i=>fxPart(80+R()*80,40+R()*110,.8+R()*1.5,-18+R()*36,-40-R()*60,1.2+R()*2,R()*3.5,i%4===0));break;
    case "cglacial":
      s=[0,1].map(i=>fxRing(110,95,70,3.4,i*1.7)).join("")+parts(16,i=>{const a=R()*6.28,d=30+R()*60;return fxPart(110,95,.6+R()*1.1,Math.cos(a)*d,Math.sin(a)*d,1.6+R()*2,R()*3.5,true)})+
        parts(9,i=>fxTw(20+R()*160,10+R()*130,.5+R()*.7,1.8+R()*1.8,R()*3.5));break;
    case "poigne":
      s='<rect class="ffl" width="200" height="'+H+'" style="--t:2.8s"/><circle class="fc" cx="110" cy="92" r="30" fill="url(#'+gid+')"/>'+
        [[110,90,120,0,9,8],[110,90,60,4,8,7],[110,90,178,10,8,7],[110,90,10,70,7,6],[110,90,196,80,7,6],[110,90,150,150,6,6]].map((p,i)=>fxBolt(p,i,seed)).join("")+
        parts(14,i=>{const a=R()*6.28,d=24+R()*60;return fxPart(110,92,.7+R()*1.1,Math.cos(a)*d,Math.sin(a)*d,.8+R()*1.2,R()*2.4,i%2===0)});break;
    case "tfeu":
      s=fxGlint("M35 110 L150 0",2.6,0)+'<circle class="fc" cx="36" cy="110" r="20" fill="url(#'+gid+')"/>'+
        parts(26,i=>fxPart(30+R()*70,60+R()*70,.8+R()*1.5,50+R()*70,-50-R()*60,.8+R()*1.2,R()*2.6,i%4===0));break;
    case "rgivre":
      s=fxGlint("M70 122 L186 24",2.8,0)+'<circle class="fc" cx="70" cy="122" r="18" fill="url(#'+gid+')"/>'+
        parts(16,i=>fxPart(66+R()*30,96+R()*30,.6+R()*1.1,50+R()*70,-40-R()*60,1+R()*1.4,R()*2.8,true))+parts(9,i=>fxTw(R()*200,R()*140,.5+R()*.7,1.8+R()*1.8,R()*3.5));break;
    case "moquerie":
      s=[0,1,2].map(i=>fxRing(100,102,78,3.3,i*1.1)).join("")+parts(8,i=>{const a=-2.9+R()*2.7,d=46+R()*40;return '<text class="fp ha" x="'+(78+R()*44).toFixed(0)+'" y="'+(92+R()*18).toFixed(0)+'" font-size="'+(7+R()*7).toFixed(0)+'" style="--dx:'+(Math.cos(a)*d).toFixed(0)+'px;--dy:'+(Math.sin(a)*d).toFixed(0)+'px;--t:'+(1.9+R()*1.6).toFixed(2)+'s;--d:-'+(R()*3.4).toFixed(2)+'s">HA</text>'})+
        fxEye(77,43.6,gid+"r",3)+fxEye(124.3,43.5,gid+"r",3,"",1.1);break;
    case "hantise":
      s=parts(4,i=>fxFog(10+R()*120,40+R()*90,38+R()*22,12+R()*8,50+R()*50,7+R()*4,R()*9,gid))+parts(16,i=>fxPart(R()*200,-6+R()*110,.5+R()*.9,-26-R()*20,46+R()*50,2.6+R()*2.6,R()*5,true))+
        fxEye(127.5,63.4,gid,4.2)+fxEye(140.9,63.2,gid,3.8,"",.4);break;
    case "assassin":
      s=parts(5,i=>fxFog(R()*200,70+R()*70,40+R()*24,13+R()*8,-40+R()*90,8+R()*4,R()*10,gid))+parts(3,i=>'<path class="fw thin" d="M'+(40+i*58+R()*14).toFixed(0)+' '+(150-R()*24).toFixed(0)+'q-9 -18 0 -36t0 -36" style="--t:'+(3.4+R()*2).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s"/>')+
        parts(8,i=>fxPart(R()*200,40+R()*100,.5+R()*.9,-14+R()*28,-24-R()*26,2.4+R()*2.4,R()*4,true))+fxEye(91,57,gid+"r",3,"bl")+fxEye(106,57,gid+"r",3,"bl");break;
    case "festin":
      s='<ellipse class="fr" cx="53" cy="113" rx="46" ry="11" style="--t:3.2s;--d:0s"/><ellipse class="fr" cx="53" cy="113" rx="46" ry="11" style="--t:3.2s;--d:-1.6s"/>'+
        parts(5,i=>'<path class="fw thin" d="M'+(128+i*11+R()*5).toFixed(0)+' '+(92-R()*14).toFixed(0)+'q-6 -12 0 -24t0 -24" style="--t:'+(2.8+R()*1.8).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s"/>')+
        parts(10,i=>fxPart(24+R()*58,62+R()*36,.5+R()*.9,-8+R()*16,18+R()*22,1.8+R()*2,R()*4,true))+
        parts(6,i=>fxTw(26+R()*56,58+R()*44,.5+R()*.6,1.8+R()*1.6,R()*3))+parts(7,i=>fxTw(112+R()*76,16+R()*118,.45+R()*.6,2+R()*1.8,R()*3.5));break;
    case "illusion":
      s='<circle class="fc" cx="114" cy="38.5" r="22" fill="url(#'+gid+')"/>'+[0,1].map(i=>fxRing(114,38.5,64,4.2,i*2.1)).join("")+
        fxEye(114,38.5,gid,7)+fxEye(123.2,130.5,gid,8,"",.7)+fxEye(129.5,108.3,gid,5.5,"",1.5)+fxEye(145.4,146.6,gid,6,"",2.2)+
        parts(14,i=>fxPart(20+R()*120,30+R()*110,.6+R()*1.1,-30+R()*20,-20-R()*36,2+R()*2.4,R()*4.4,i%4===0));break;
    // --- Arrêt du temps : le regard s'allume, tout se fige ---
    case "temps":
      s='<g class="frr"><circle cx="88" cy="70" r="59"/></g>'+parts(14,i=>fxPart(R()*200,R()*H,.8+R()*1.2,0,0,1.6+R()*2.4,R()*4,i%2===0))+fxEye(84.3,39.6,gid+"a")+fxEye(89.6,39.6,gid+"a");col="#d9c8ff";break;
    // --- Effets génériques par élément ---
    case "bolt":
      s='<rect class="ffl" width="200" height="'+H+'" style="--t:3.6s"/>'+[[150+R()*40,0,120+R()*50,H*.55,8,8],[10+R()*40,H*.2,70+R()*30,H*.8,7,7],[190,H*.5,140+R()*20,H,6,6]].map((p,i)=>fxBolt(p.map((v,j)=>j<4?Math.round(v):v),i,seed)).join("")+
        parts(8,i=>fxPart(R()*200,R()*H,.7+R(),-12+R()*24,-12+R()*24,.8+R()*1.4,R()*3,i%2===0));break;
    case "ring":s=[0,1,2].map(i=>fxRing(148,76,58,3,i)).join("")+parts(8,i=>{const a=R()*6.28;return fxPart(148,76,.9+R(),Math.cos(a)*60,Math.sin(a)*60,1.6+R()*1.4,R()*3)});break;
    case "ember":s=parts(16,i=>fxPart(R()*200,H*.5+R()*H*.5,.8+R()*1.6,-16+R()*32,-50-R()*50,1.6+R()*2.2,R()*4,i%4===0));break;
    case "snow":s=parts(16,i=>fxPart(R()*200,-6+R()*H*.4,.8+R()*1.4,-18+R()*36,60+R()*60,2.4+R()*2.6,R()*5,true));break;
    case "wisp":s=parts(6,i=>'<path class="fw" d="M'+(16+i*32+R()*10).toFixed(0)+' '+(H-R()*14).toFixed(0)+'q-9 -18 0 -36t0 -36" style="--t:'+(3+R()*2).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s"/>')+parts(9,i=>fxPart(R()*200,H*.4+R()*H*.6,1+R()*1.5,-8+R()*16,-30-R()*36,2.2+R()*2.4,R()*4));break;
    case "ripple":s=[0,1,2].map(i=>fxRing(150,70,48,3.6,i*1.2)).join("")+parts(8,i=>fxPart(R()*200,R()*H,.8+R(),-10+R()*20,-18+R()*10,2+R()*2,R()*4,i%2===0));break;
    case "ray":s='<g class="fry">'+parts(10,i=>'<path d="M100 '+(H/2)+'L'+(100+Math.cos(i*.628)*170).toFixed(0)+' '+(H/2+Math.sin(i*.628)*170).toFixed(0)+'L'+(100+Math.cos(i*.628+.12)*170).toFixed(0)+' '+(H/2+Math.sin(i*.628+.12)*170).toFixed(0)+'Z"/>')+'</g>'+parts(8,i=>fxPart(R()*200,R()*H,.8+R(),-6+R()*12,-24-R()*20,2+R()*2,R()*4,true));break;
    case "rune":s='<g class="frr"><circle cx="150" cy="72" r="40"/><circle cx="150" cy="72" r="31" class="in"/>'+parts(6,i=>'<path d="M'+(150+Math.cos(i*1.047)*35.5-3).toFixed(1)+' '+(72+Math.sin(i*1.047)*35.5).toFixed(1)+'l3 -4l3 4l-3 4z"/>')+'</g>'+parts(10,i=>fxPart(R()*200,R()*H,.7+R()*1.1,-8+R()*16,-20-R()*20,1.8+R()*2.2,R()*4,i%2===0));break;
    case "couleurs":{const C=["#ff5ab4","#ffd34d","#5ae0ff","#9a7bff","#7bff9a","#ff8a3a"];
      s=parts(18,i=>'<g style="color:'+C[i%C.length]+'">'+fxPart(40+R()*120,30+R()*(H-50),.8+R()*1.4,-30+R()*60,-30+R()*40,1.6+R()*1.6,R()*3,i%2===0)+'</g>')}break;
    case "bened":
      s=fxRing(100,H/2,30,3,0)+fxRing(100,H/2,30,3,1.5)+'<circle class="fc" cx="100" cy="'+(H/2)+'" r="24" fill="url(#'+gid+')"/>'+
        fxGlint("M40 "+(H-10)+" C70 "+(H*.3).toFixed(0)+" 140 "+(H*.9).toFixed(0)+" 165 12",3.4,0)+fxGlint("M30 20 C80 "+(H*.8).toFixed(0)+" 130 10 175 "+(H-16),3.4,1.7)+
        parts(6,i=>fxTw(30+R()*140,15+R()*(H-30),.8+R()*.8,1.6+R()*1.6,R()*3))+
        parts(10,i=>{const a=R()*6.28,d=16+R()*40;return fxPart(100,H/2,.6+R(),Math.cos(a)*d,Math.sin(a)*d,1.4+R()*1.4,R()*3,i%3===0)});break;
    case "langues":{const G="AБΩアᚠאξЖλ文ᛟπДあΣ";
      s='<circle class="fc" cx="100" cy="'+(H/2)+'" r="22" fill="url(#'+gid+')"/>'+
        parts(14,i=>{const a=R()*6.28,d=50+R()*45;return '<text class="flt" x="100" y="'+(H/2+4)+'" text-anchor="middle" font-size="'+(9+R()*7).toFixed(0)+'" style="--dx:'+(Math.cos(a)*d).toFixed(0)+'px;--dy:'+(Math.sin(a)*d*.7).toFixed(0)+'px;--t:'+(2.4+R()*1.6).toFixed(2)+'s;--d:-'+(R()*4).toFixed(2)+'s">'+G[i%G.length]+'</text>'})}break;
    case "blade":s=fxGlint("M30 "+(H-14)+" Q96 "+(H*.45).toFixed(0)+" 186 16",3.6,(seed%5)*.6)+parts(8,i=>fxPart(110+R()*70,20+R()*60,.6+R(),10+R()*26,-6+R()*30,.7+R()*1.1,R()*3.5,true));break;
    case "ward":s=fxRing(100,H/2,62,4,0)+fxRing(100,H/2,62,4,2)+parts(8,i=>fxPart(R()*200,H*.5+R()*H*.5,.8+R(),-6+R()*12,-36-R()*26,2.4+R()*2,R()*4));break;
    default:s=parts(12,i=>fxPart(R()*200,H*.5+R()*H*.5,.8+R()*1.2,-10+R()*20,-40-R()*36,2+R()*2.2,R()*4,i%3===0));
  }
  return '<svg class="cfx fx-'+kind+'" viewBox="0 0 200 '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true"'+(col?' style="color:'+col+'"':'')+'><defs><radialGradient id="'+gid+'"><stop offset="0" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient><radialGradient id="'+gid+'r"><stop offset="0" stop-color="#ffd0c0"/><stop offset=".3" stop-color="#ff3a2a"/><stop offset="1" stop-color="#ff2010" stop-opacity="0"/></radialGradient><radialGradient id="'+gid+'a"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffc94a"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient></defs>'+s+'</svg>';
}
const noMotion=()=>{try{return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}};
// Carte en grand : inclinaison 3D (doigt, souris ou mouvement du téléphone) avec reflet
function tiltBind(m){
  const card=m.querySelector(".bigc");if(!card||noMotion())return;const cl=v=>Math.max(-1,Math.min(1,v));
  const set=(x,y,on)=>{const st=card.style;st.setProperty("--ry",(x*13).toFixed(2)+"deg");st.setProperty("--rx",(-y*10).toFixed(2)+"deg");st.setProperty("--gx",(50+x*50).toFixed(1)+"%");st.setProperty("--gy",(50+y*50).toFixed(1)+"%");st.setProperty("--px",(-x*8).toFixed(1)+"px");st.setProperty("--py",(-y*6).toFixed(1)+"px");card.classList.toggle("tilting",!!on)};
  let touching=false;
  card.addEventListener("pointermove",e=>{touching=true;const r=card.getBoundingClientRect();set(cl(((e.clientX-r.left)/r.width-.5)*2),cl(((e.clientY-r.top)/r.height-.5)*2),true)});
  const rst=()=>{touching=false;set(0,0,false)};card.addEventListener("pointerleave",rst);card.addEventListener("pointercancel",rst);
  let base=null;const ori=e=>{if(!m.isConnected){window.removeEventListener("deviceorientation",ori);return}if(e.gamma==null||e.beta==null||touching)return;if(!base)base=[e.gamma,e.beta];set(cl((e.gamma-base[0])/22),cl((e.beta-base[1])/22),true)};
  window.addEventListener("deviceorientation",ori);
}
// ===== Réglages de la table (règles maison qui changent l'appli) =====
const RC_DEF={def:"perso",toucher:"jet",crit:"double",repos:"officiel",mort:"officiel",intervention:true,intense:false,pvCaches:true,arrondi:"bas",initGroupe:false,armMax:{}};
const RC=()=>Object.assign({},RC_DEF,(G.regles&&G.regles.cfg)||{});
const armCap=n=>{const v=(RC().armMax||{})[n];return v!==undefined&&v!==""?num(v):(ARMORS[n]||100)};
const roundD=x=>RC().arrondi==="haut"?Math.ceil(x):Math.floor(x);
const REGLAGES=[
 ["def","🛡️ La défense","Comment on se protège des coups.",[["perso","Chaque perso choisit"],["ca","CA classique"],["pct","Armure en %"]],{perso:"Chaque joueur choisit sur sa fiche.",ca:"Officiel : pour te toucher, l'ennemi doit faire au moins ta CA avec son dé.",pct:"L'armure enlève un pourcentage des dégâts. Avec 35 %, 10 dégâts deviennent 6."}],
 ["toucher","🎯 Le jet de toucher","Faut-il lancer un d20 pour toucher ?",[["jet","Jet de toucher"],["auto","Sans jet de toucher"]],{jet:"Officiel : on lance un d20 + bonus pour toucher la cible.",auto:"Maison : l'attaque touche toujours, on lance directement les dégâts (l'armure en % les réduit)."}],
 ["crit","💥 Les coups critiques","Ce qui se passe quand on fait 20 au dé.",[["double","Doubler les dés"],["max","Dés au max + dés"],["x2","Tout ×2"],["explosif","Dés explosifs"]],{explosif:"Maison : un dé de dégâts qui fait son maximum, c'est un critique : on le relance et on ajoute, encore et encore tant qu'il refait son max. Le plateau de dés le fait tout seul.",double:"Officiel : tu lances deux fois plus de dés de dégâts.",max:"Plus fort : on compte les dés au maximum, puis tu les lances en plus.",x2:"Simple : tu lances normalement et on double le total."}],
 ["repos","🌙 Le repos long","Ce qu'on récupère après une nuit de sommeil.",[["officiel","Tout récupérer"],["maison","Niveau + Con"]],{officiel:"Officiel : tous les PV et toute la magie reviennent.",maison:"Plus dur : tu regagnes ton niveau + ton bonus de Constitution en PV (le double si tu dors bien au chaud). La magie revient."}],
 ["mort","💀 Tomber à 0 PV","Les jets pour survivre quand on est K.O.",[["officiel","3 réussites / 3 échecs"],["maison","Le DD monte"]],{officiel:"Officiel : à chaque tour, fais 10 ou plus. 3 réussites = sauvé, 3 échecs = mort.",maison:"Plus tendu : il faut 10, puis 11, puis 12… Et à chaque fois qu'on est sauvé, le DD de départ monte de 1 pour toujours."}],
 ["intervention","🤝 L'intervention","Se jeter devant un ami pour le protéger.",[[true,"Activée"],[false,"Désactivée"]],{true:"Une carte « Intervention » apparaît dans tes réactions : tu utilises la moitié de ton déplacement pour protéger un ami juste à côté.",false:"Pas de carte Intervention."}],
 ["intense","🎯 Le lancer intense","Un jet où tout se joue.",[[true,"Activé"],[false,"Désactivé"]],{true:"Le MJ peut demander un lancer intense : c'est forcément une super réussite ou un gros raté, sans bonus. Une case apparaît dans les attaques.",false:"Pas de lancer intense."}],
 ["pvCaches","🙈 PV des ennemis cachés","Ce que les joueurs voient des monstres.",[[true,"Cachés (???)"],[false,"Visibles"]],{true:"Les joueurs voient « ??? » à la place des PV des ennemis. Plus de suspense !",false:"Tout le monde voit les PV des ennemis."}],
 ["arrondi","🔢 L'arrondi des dégâts","Quand l'armure donne un nombre à virgule.",[["bas","Vers le bas"],["haut","Vers le haut"]],{bas:"6,5 dégâts deviennent 6 : un peu plus gentil pour les héros.",haut:"6,5 dégâts deviennent 7 : un peu plus dangereux."}],
 ["initGroupe","🎲 L'initiative des monstres","L'ordre de passage des ennemis.",[[false,"Chacun la sienne"],[true,"Tous ensemble"]],{false:"Chaque monstre a sa propre initiative.",true:"Tous les ennemis jouent au même moment : tu changes l'initiative d'un monstre, tous les autres suivent. Plus rapide pour le MJ."}]
];
function reglagesHtml(){const c=RC(),ro=readOnly;
  return '<div class="card cfgc"><h3>⚙️ Réglages de la table</h3><p class="small mute" style="margin:-4px 0 6px">Choisissez vos règles : l\'appli s\'adapte toute seule. Ces réglages comptent pour tout le groupe.</p>'+
   REGLAGES.map(([k,t,sub,opts,ex])=>{const cur=c[k];return '<div class="cfg"><div class="cfgt">'+t+'</div><div class="small mute">'+sub+'</div><div class="seg">'+opts.map(([v,l])=>'<button '+(ro?'disabled ':'')+'data-act="rcfg" data-k="'+k+'" data-v="'+v+'" class="'+(String(cur)===String(v)?"on":"")+'">'+l+'</button>').join("")+'</div><div class="cfgx">'+(ex[String(cur)]||"")+'</div>'+
     (k==="def"&&cur!=="ca"?'<div class="small mute" style="margin-top:6px">Armure maximum par type (%)</div><div class="armx">'+Object.keys(ARMORS).filter(n=>n!=="Aucune").map(n=>'<label><span>'+n+'</span><input type="number" min="0" max="100" '+(ro?'disabled ':'')+'data-gk="groupe|regles|cfg.armMax.'+n+'" data-t="n" value="'+armCap(n)+'"></label>').join("")+'</div>':'')+'</div>'}).join("")+'</div>'}

// ===== Vue MJ : tutoriel (facile, même pour les enfants) et règles maison =====
const RG_DEF=[];
function rgEnsure(){if(!G.regles)G.regles={items:{},init:false};if(!G.regles.items)G.regles.items={};
  if(!G.regles.init&&!readOnly){RG_DEF.forEach(([titre,texte],i)=>{G.regles.items["r"+uid()]={titre,texte,ord:i}});G.regles.init=true;save("groupe","regles")}}
const TUTO=[
 ["🎭","C'est quoi, un jeu de rôle ?",`<p>C'est une <b>histoire qu'on invente tous ensemble</b>, autour d'une table.</p>
<p>👁️ Le <b>MJ</b> (maître du jeu) est le conteur. Il décrit les lieux, joue les monstres et tous les autres personnages.</p>
<p>🧙 Les <b>joueurs</b> sont les héros. Chacun a son personnage et dit ce qu'il fait.</p>
<p>🏆 Il n'y a <b>ni gagnant ni perdant</b> : on gagne tous ensemble quand l'histoire est géniale.</p>`],
 ["🎲","Le grand dé à 20 faces",`<p>Quand tu veux faire quelque chose de difficile, tu lances le <b>dé à 20 faces</b> (on l'appelle le <b>d20</b>).</p>
<p>Tu ajoutes ton <b>bonus</b>, puis tu compares au <b>chiffre à battre</b> choisi par le MJ.</p>
<div class="tex">🌊 <b>Exemple</b> : tu veux sauter par-dessus une rivière. Le MJ dit : « Il faut faire 10 ».<br>Tu lances le dé : <b>8</b>. Ton bonus est <b>+3</b>. 8 + 3 = <b>11</b>. C'est plus que 10 : <b>tu as réussi ton saut !</b></div>
<p>📏 Les chiffres à battre : <b>5</b> facile · <b>10</b> normal · <b>15</b> dur · <b>20</b> très dur.</p>
<p>⭐ Un <b>20</b> sur le dé, c'est une super réussite. 💥 Un <b>1</b>, c'est un gros raté (souvent drôle).</p>
<p>🍀 <b>Avantage</b> : tu lances deux dés et tu gardes le meilleur. 😬 <b>Désavantage</b> : tu gardes le moins bon.</p>`],
 ["💪","Ton héros en chiffres",`<p>❤️ Les <b>PV</b> (points de vie), ce sont tes cœurs. Si tu prends des coups, ils baissent.</p>
<p>Ton héros a <b>6 qualités</b>, avec un bonus pour chacune :</p><ul>
<li>💪 <b>Force</b> : les muscles (porter, pousser, frapper fort)</li>
<li>🤸 <b>Dextérité</b> : l'agilité (esquiver, se faufiler, tirer à l'arc)</li>
<li>🛡️ <b>Constitution</b> : la résistance (encaisser, ne pas tomber malade)</li>
<li>📚 <b>Intelligence</b> : le savoir (magie, énigmes, histoire)</li>
<li>👀 <b>Sagesse</b> : l'attention (repérer un piège, sentir un mensonge)</li>
<li>🗣️ <b>Charisme</b> : la parole (convaincre, impressionner, bluffer)</li></ul>
<p>✨ Les <b>sorts</b> sont tes pouvoirs magiques. Tu as une petite réserve de magie (les <b>emplacements</b>) qui se recharge quand tu dors.</p>`],
 ["⚔️","Le combat : chacun son tour",`<p>1️⃣ Au début, tout le monde lance l'<b>initiative</b> : ça décide de l'ordre de passage, comme une file d'attente.</p>
<p>2️⃣ Quand c'est <b>ton tour</b>, tu peux :</p><ul>
<li>🏃 <b>bouger</b> ;</li>
<li>👊 faire <b>une action</b> : attaquer, lancer un sort, aider un ami, te cacher… ;</li>
<li>⚡ faire <b>une petite action bonus</b>, seulement si un de tes pouvoirs le dit ;</li>
<li>🛡️ et pendant le tour des autres, tu as <b>une réaction</b> : par exemple protéger un ami ou lancer un bouclier.</li></ul>
<p>3️⃣ Pour <b>attaquer</b> : tu lances le d20 + ton bonus. Si tu bats la défense du monstre, tu le touches ! Tu lances alors les dés de dégâts, et le monstre perd autant de PV.</p>
<p>4️⃣ Si un héros tombe à <b>0 PV</b>, il n'est pas mort tout de suite : il est K.O. et lance des dés pour survivre. Vite, ses amis doivent l'aider !</p>
<p>5️⃣ Quand tout le monde a joué, on recommence : c'est un nouveau <b>round</b>.</p>`],
 ["🧙","Comment jouer (pour les joueurs)",`<ol>
<li>👂 <b>Écoute</b> le MJ qui décrit la scène.</li>
<li>🗣️ <b>Dis ce que fait ton héros</b>, en commençant par « Je… » : « Je regarde sous le lit », « Je parle au garde ».</li>
<li>🎲 Si le MJ te le demande, <b>lance le dé</b> et dis ton résultat.</li>
<li>📱 Dans l'appli, ouvre ta fiche dans <b>Persos</b> et touche <b>« C'est mon perso »</b> pour qu'elle soit à toi.</li>
<li>⚔️ En combat, va dans <b>Combat</b> : touche une <b>carte</b> (attaque ou sort) pour la jouer. L'appli calcule tout et coche ce que tu as utilisé.</li>
<li>🛡️ Pendant le tour d'un monstre, regarde l'encadré <b>« Réaction disponible »</b>.</li>
<li>❤️ Quand tu perds ou gagnes des PV, mets-les à jour sur ta fiche.</li></ol>`],
 ["👁️","Comment mener la partie (pour le MJ)",`<p><b>Avant</b> 📝</p><ul>
<li>Prépare 2 ou 3 scènes, pas toute l'histoire : les joueurs vont te surprendre, et c'est très bien !</li>
<li>Choisis quelques monstres et note leurs PV et leurs attaques.</li></ul>
<p><b>Pendant</b> 🎬</p><ul>
<li>Commence par raconter ce qui s'est passé la dernière fois (tout est noté dans l'onglet <b>Journal</b>).</li>
<li>Décris la scène, puis demande toujours : « <b>Que faites-vous ?</b> »</li>
<li>Ne demande un jet de dé que si rater serait intéressant.</li>
<li>Pour un combat : <b>Combat</b> → « Lancer un combat » → « + Ennemi / PNJ » (coche « PV cachés » pour que les joueurs voient « ??? ») → chacun note son initiative → « Tour suivant » pour avancer.</li>
<li>Garde la <b>Vue MJ</b> ouverte pour voir d'un coup d'œil les PV et la magie de tout le monde.</li></ul>
<p><b>Après</b> 📖</p><ul>
<li>Écris un petit résumé dans le <b>Journal</b>.</li>
<li>Partage le trésor dans <b>Commun</b> et choisis la prochaine date dans <b>Planning</b>.</li></ul>`],
 ["🌟","Les règles d'or de la table",`<ul>
<li>😄 Le but, c'est de <b>s'amuser ensemble</b>.</li>
<li>🙋 Chacun <b>son tour de parole</b> : on laisse tout le monde jouer.</li>
<li>⚖️ En cas de doute, <b>le MJ décide</b>, et on en reparle après la partie.</li>
<li>💬 Le MJ dit plutôt « <b>Oui, mais…</b> » que « non » : tout est possible, mais pas sans risque !</li>
<li>🚫 Si un sujet met quelqu'un mal à l'aise, on le dit et on l'enlève de l'histoire.</li>
<li>📚 Pas besoin de tout connaître : on apprend en jouant.</li></ul>`],
 ["📖","Le petit dictionnaire",`<ul class="dico">
<li><b>MJ</b> : maître du jeu, le conteur.</li>
<li><b>PJ</b> : personnage joueur, un héros joué par un joueur.</li>
<li><b>PNJ</b> : personnage non joueur, joué par le MJ (marchand, roi, monstre…).</li>
<li><b>d20, d6, d8…</b> : un dé à 20, 6 ou 8 faces. « 2d6 » veut dire : lance deux dés à 6 faces.</li>
<li><b>DD</b> : le chiffre à battre avec le dé.</li>
<li><b>PV</b> : points de vie.</li>
<li><b>Défense</b> : le chiffre à battre pour toucher quelqu'un en combat.</li>
<li><b>Round</b> : un tour complet où tout le monde a joué une fois.</li>
<li><b>Sort</b> : un pouvoir magique.</li>
<li><b>Emplacement</b> : une « charge » de magie pour lancer un sort.</li>
<li><b>Repos</b> : une pause pour récupérer (court : 1 heure, long : une nuit).</li></ul>`]
];
function mjTabs(){const t=state.mjTab||"groupe";return '<div class="seg">'+[["groupe","👁️ Groupe"],["tuto","📖 Tutoriel"],["regles","📜 Règles maison"]].map(([k,l])=>'<button data-act="mjtab" data-v="'+k+'" class="'+(t===k?"on":"")+'">'+l+'</button>').join("")+'</div>'}
function tutoPane(){return '<div class="hint" style="margin:0 0 10px">Tout pour apprendre à jouer, même si c\'est ta première fois ! Touche un titre pour l\'ouvrir. Les règles spéciales de votre table sont dans « Règles maison ».</div>'+
  TUTO.map(([ic,t,h],i)=>'<details class="card tuto"'+(i===0?" open":"")+'><summary><span class="tic">'+ic+'</span>'+t+'</summary><div class="tbody">'+h+'</div></details>').join("")+
  '<button class="btn" data-act="mjtab" data-v="regles" style="width:100%">📜 Voir les règles maison de la table</button>'}
function reglesPane(){rgEnsure();const it=Object.entries(G.regles.items).sort((a,b)=>num(a[1].ord)-num(b[1].ord));
  return '<div class="hint" style="margin:0 0 10px">Les règles spéciales de votre table, partagées avec tout le groupe. Quand une règle maison et une règle de base ne sont pas d\'accord, c\'est la règle maison qui gagne.</div>'+reglagesHtml()+
    '<div class="catt" style="margin-top:14px">✍️ Vos règles écrites</div><p class="small mute" style="margin:0 0 8px">Pour tout le reste, écrivez vos propres règles ici, simplement, avec un exemple.</p>'+
    it.map(([id,r])=>'<div class="card rgc">'+(readOnly?'<h3>'+esc(r.titre)+'</h3><p style="white-space:pre-wrap;margin:0">'+esc(r.texte)+'</p>':
      '<div class="row" style="gap:8px"><input data-gk="groupe|regles|items.'+id+'.titre" value="'+esc(r.titre)+'" placeholder="Nom de la règle" style="flex:1;font-weight:600"><button class="del" data-act="rgdel" data-id="'+id+'">✕</button></div>'+
      '<textarea data-gk="groupe|regles|items.'+id+'.texte" rows="'+Math.max(3,String(r.texte||"").split("\n").reduce((n,l)=>n+Math.ceil((l.length||1)/36),0)+1)+'" placeholder="Explique la règle simplement, avec un exemple…" style="margin-top:6px">'+esc(r.texte)+'</textarea>')+'</div>').join("")+
    (it.length?'':'<div class="empty"><p>Aucune règle maison pour l\'instant.</p></div>')+
    (readOnly?'':'<button class="btn pri" data-act="rgadd" style="width:100%">+ Ajouter une règle maison</button>')}

// ===== Sons : synthés intégrés + sons enregistrés par les joueurs =====
const SONS=new Map();
let sndOn=true;try{sndOn=localStorage.getItem("fj_snd")!=="0"}catch(e){}
const SND=(...f)=>()=>playFile(f[Math.floor(Math.random()*f.length)]);
const PRESETS={
  feu:["🔥 Feu",SND("feu1","feu2","feu3")],foudre:["⚡ Foudre",SND("foudre1")],froid:["❄️ Froid",SND("froid1","froid2")],
  acide:["🧪 Acide",SND("acide1","acide2")],poison:["☠️ Poison",SND("poison1","poison2")],necro:["💀 Nécrotique",SND("necro1","necro2")],
  radiant:["☀️ Radiant",SND("radiant1","radiant2")],psy:["🌀 Psychique",SND("psy1","psy2")],tonnerre:["💥 Tonnerre",SND("tonnerre1")],
  force:["✴️ Force",SND("force1")],lame:["🗡️ Lame",SND("lame1","lame2","lame3","lame4")],choc:["🔨 Choc",SND("choc1","choc2")],
  arcane:["✨ Arcane",SND("arcane1","arcane2","arcane3")],soin:["💚 Soin",SND("soin1","soin2")],tokidome:["⏱️ Arrêt du temps",SND("tokidome1")],
  tour:["🔔 Tour",SND("tour1")],ennemi:["👹 Tour ennemi",SND("ennemi1")],coup:["🩸 Coup reçu",SND("coup1")],mort:["⚰️ Vaincu",SND("mort1")],combat:["⚔️ Début du combat",SND("combat1")]
};
const sndCache={};
function playFile(n){try{let a=sndCache[n];if(!a){a=sndCache[n]=new Audio("sons/"+n+".mp3");a.preload="auto"}const x=a.paused?a:a.cloneNode();x.currentTime=0;x.volume=.9;x.play().catch(()=>{})}catch(e){}}
const ELEMS={feu:"feu",foudre:"foudre",froid:"froid",acide:"acide",poison:"poison",necrotique:"necro",radiant:"radiant",psychique:"psy",tonnerre:"tonnerre",force:"force",tranchant:"lame",percant:"lame",perforant:"lame",contondant:"choc",arcane:"arcane"};
function defaultSound(k){const n=nrm(k.nom||""),d=nrm(k.desc||"");if(n.includes("tokidome")||d.includes("tokidome"))return"p:tokidome";if(/soin|guerison|soigne/.test(n))return"p:soin";
  const e=nrm(k.elem||"").replace(/[^a-z]/g,"");return "p:"+(ELEMS[e]||"arcane")}
const SYNTH_ON=false;
function soundOf(c,k){const m=(c&&c.sons)||{};return m[k.key]||(SYNTH_ON?defaultSound(k):"none")}
function sndLabel(id){if(!id||id==="none")return"🔇 Aucun";if(id.startsWith("p:"))return(PRESETS[id.slice(2)]||["?"])[0];const s=SONS.get(id);return s?"🎙️ "+s.nom:"🔇 Son supprimé"}
let curAudio=null;
function playSnd(id,force){if((!sndOn&&!force)||!id||id==="none")return;try{
  if(id.startsWith("p:")){const p=PRESETS[id.slice(2)];if(p)p[1]();return}
  const s=SONS.get(id);if(!s||!s.data)return;if(curAudio)curAudio.pause();curAudio=new Audio(s.data);curAudio.volume=.9;curAudio.play().catch(()=>{})}catch(e){}}
const sfx=name=>{if(SYNTH_ON)playSnd("p:"+name)};
const sndBtn=()=>'<button class="btn sm fxtog" data-act="sndtog">'+(sndOn?"🔊 Sons : oui":"🔇 Sons : non")+'</button>';
const blobToData=b=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(b)});
function saveSon(nom,data){const id="son-"+uid(),o={nom:String(nom||"Mon son").slice(0,40),data,by:myId||"",ts:Date.now()};SONS.set(id,Object.assign({id},o));if(remote)enqueue(keyOf("groupe",id),()=>fs.setDoc(ref("groupe",id),o));return id}
function soundPicker(c,k){
  const cur=soundOf(c,k),MAXS=6;let rec=null,chunks=[],tmr=null,blobData=null;
  const row=(id,label,del)=>'<div class="sndrow'+(id===cur?" on":"")+'"><button class="btn sm" data-try="'+id+'">▶</button><span>'+esc(label)+'</span>'+(del?'<button class="btn sm" data-del="'+id+'">🗑</button>':'')+'<button class="btn sm pri" data-pick="'+id+'">'+(id===cur?"✓":"Choisir")+'</button></div>';
  const mine=[...SONS.values()].sort((a,b)=>(b.ts||0)-(a.ts||0));
  const m=modal('<h2>🔊 Son de « '+esc(k.nom)+' »</h2>'+
    '<div class="card recbox"><h3 style="margin:0 0 6px">🎙️ Crée ton son</h3><p class="small mute" style="margin:0 0 8px">Enregistre-toi (6 s max) : cri de guerre, bruitage, incantation… ou importe un fichier audio.</p>'+
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" id="recb">● Enregistrer</button><label class="btn" style="margin:0">📁 Importer<input type="file" id="impf" accept="audio/*" style="display:none"></label></div>'+
      '<div id="recout" class="small" style="margin-top:8px"></div></div>'+
    (mine.length?'<div class="catt">Sons du groupe</div>'+mine.map(s=>row(s.id,"🎙️ "+s.nom,s.by===myId||!s.by)).join(""):'')+
    (SYNTH_ON?'<div class="catt">Sons intégrés</div>'+Object.keys(PRESETS).map(p=>row("p:"+p,PRESETS[p][0])).join(""):'')+row("none","🔇 Aucun son")+
    '<div class="acts"><button class="btn" data-x>Fermer</button></div>');
  m.classList.add("sndm");
  const out=m.querySelector("#recout"),recb=m.querySelector("#recb");
  const pick=id=>{c.sons=Object.assign({},c.sons);if(id===(SYNTH_ON?defaultSound(k):"none"))delete c.sons[k.key];else c.sons[k.key]=id;schedule(c);m.remove();toast("Son de la carte : "+sndLabel(id));rerenderPane()};
  const offer=data=>{blobData=data;out.innerHTML='<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="pv">▶ Écouter</button><input id="snm" value="'+esc(k.nom)+'" style="flex:1;min-width:120px" maxlength="40"><button class="btn sm pri" id="keep">Garder</button></div>';
    out.querySelector("#pv").onclick=()=>{try{new Audio(blobData).play()}catch(e){}};
    out.querySelector("#keep").onclick=()=>{if(blobData.length>900000){out.textContent="Fichier trop lourd (900 Ko max). Prends un son plus court.";return}pick(saveSon(out.querySelector("#snm").value,blobData))}};
  const stop=()=>{if(rec&&rec.state!=="inactive")rec.stop();clearInterval(tmr)};
  recb.onclick=async()=>{
    if(rec&&rec.state==="recording"){stop();return}
    try{const st=await navigator.mediaDevices.getUserMedia({audio:true});
      const mt=["audio/webm;codecs=opus","audio/mp4","audio/webm"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
      rec=new MediaRecorder(st,Object.assign({audioBitsPerSecond:48000},mt?{mimeType:mt}:{}));chunks=[];
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      rec.onstop=async()=>{st.getTracks().forEach(t=>t.stop());recb.textContent="● Recommencer";recb.classList.remove("live");offer(await blobToData(new Blob(chunks,{type:rec.mimeType||"audio/webm"})))};
      rec.start();let s=MAXS;recb.textContent="■ Stop ("+s+" s)";recb.classList.add("live");out.textContent="Enregistrement…";
      tmr=setInterval(()=>{s--;recb.textContent="■ Stop ("+s+" s)";if(s<=0)stop()},1000);
    }catch(e){out.textContent="Micro inaccessible : autorise le micro pour l'appli, ou importe un fichier."}};
  m.querySelector("#impf").onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>650000){out.textContent="Fichier trop lourd (650 Ko max). Coupe-le à quelques secondes.";return}offer(await blobToData(f))};
  m.querySelectorAll("[data-try]").forEach(b=>b.onclick=()=>playSnd(b.dataset.try,true));
  m.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>pick(b.dataset.pick));
  m.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const id=b.dataset.del,s=SONS.get(id);confirmBox("Supprimer le son « "+(s?s.nom:"")+" » pour tout le groupe ?",()=>{SONS.delete(id);if(remote)enqueue(keyOf("groupe",id),()=>fs.deleteDoc(ref("groupe",id)));m.remove();soundPicker(c,k)})});
  m.querySelector("[data-x]").onclick=()=>{stop();m.remove()};
}

// Carte jouée : plan de coupe façon animé, puis l'action s'enchaîne
function castFx(c,k,then){
  let done=false;const go=()=>{if(done)return;done=true;then()};
  playSnd(soundOf(c,k));
  if(noMotion())return go();
  const im=cardImg(k),el=nrm(k.elem).replace(/[^a-z]/g,""),rnd=(a,b)=>a+Math.random()*(b-a);
  const d=document.createElement("div");d.className="cast el-"+el+" t-"+k.type;if(im&&im.col)d.style.setProperty("--glow",im.col);
  const lines=Array.from({length:18},()=>'<i style="top:'+rnd(1,99).toFixed(1)+'%;width:'+rnd(18,60).toFixed(0)+'vw;--t:'+rnd(.22,.55).toFixed(2)+'s;--d:-'+rnd(0,.6).toFixed(2)+'s"></i>').join("");
  const bolts=Array.from({length:5},(_,i)=>'<path d="'+zig(Math.round(rnd(0,100)),0,Math.round(rnd(0,100)),100,9,7,Math.round(rnd(1,999)))+'" style="--d:'+(.62+i*.05).toFixed(2)+'s"/>').join("");
  d.innerHTML='<div class="cast-in"><div class="cast-lines">'+lines+'</div>'+
    '<div class="cast-band"><div class="cast-art">'+(im?'<img src="'+im.src+'" alt="" style="object-position:'+(im.face||"60% 30%")+'">':sceneSVG(k))+'</div><i class="cast-sheen"></i></div>'+
    (k.type==="attaque"?'<svg class="cast-slash" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-6 84 Q50 46 106 12 Q52 56 -6 84Z"/></svg>':'<i class="cast-ring"></i><i class="cast-ring r2"></i>')+
    '<svg class="cast-bolts" viewBox="0 0 100 100" preserveAspectRatio="none">'+bolts+'</svg><i class="cast-fl"></i>'+
    '<div class="cast-name'+(k.nom.length>16?" long":"")+'"><small>'+esc(c.nom||"")+'</small><b>'+esc(k.nom)+'</b></div></div>';
  document.body.appendChild(d);
  const t1=setTimeout(go,1180),t2=setTimeout(()=>d.remove(),1420);
  d.addEventListener("click",()=>{clearTimeout(t1);clearTimeout(t2);d.remove();go()});
  try{navigator.vibrate&&navigator.vibrate(k.type==="attaque"?[0,640,50]:[0,640,25])}catch(e){}
}

// ===== Intros des onglets : une seule fois par onglet tant que l'appli est ouverte =====
const seenTabs=new Set();
const INTRO={persos:["Persos","Ouvre ta fiche et fais vivre ton héros","#4f9dff"],combat:["Combat","Initiative, cartes et dégâts du tour","#6cb6ff"],mj:["Vue MJ","Tout le groupe d'un seul regard","#b36bff"],
  biblio:["Grimoire","Tous les sorts, par classe et par niveau","#ff8a2a"],cartes:["Cartes","Les lieux de la campagne","#e0b46a"],commun:["Commun","Le butin et la bourse du groupe","#3ddc97"],
  planning:["Planning","Les prochaines sessions","#ff4a3a"],journal:["Journal","La mémoire de l'aventure","#e8b04a"]};
const EMB_IMG={persos:"perso",combat:"combat",mj:"mj",cartes:"carte",commun:"inventaire",journal:"journal"};
function boltPath(x0,y0,x1,y1,n,amp){let d="M"+x0.toFixed(1)+" "+y0.toFixed(1);for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=(x1-x0),L=Math.hypot(dx,dy)||1,o=(Math.random()*2-1)*amp;d+=" L"+(x+dx/L*o).toFixed(1)+" "+(y+dy/L*o).toFixed(1)}return d+" L"+x1.toFixed(1)+" "+y1.toFixed(1)}
function arcPath(r,a0,a1,n,amp){let d="";for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,rr=r+(i&&i<n?(Math.random()*2-1)*amp:0);d+=(i?" L":"M")+(Math.cos(a)*rr).toFixed(1)+" "+(Math.sin(a)*rr).toFixed(1)}return d}
function elecIntro(host,clash){
  const w=document.createElement("div");w.className="in-elec";
  w.innerHTML='<svg viewBox="-200 -200 400 400"><defs><filter id="ieg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
    '<radialGradient id="iefl"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#bff0ff"/><stop offset="1" stop-color="#3aa8ff" stop-opacity="0"/></radialGradient></defs>'+
    '<circle class="ie-flash" cy="-8" r="120" fill="url(#iefl)"/><g class="ie-b" fill="none" stroke="#dff7ff" stroke-linecap="round" stroke-linejoin="round" filter="url(#ieg)"></g></svg>';
  host.appendChild(w);
  const g=w.querySelector(".ie-b"),t0=performance.now();
  const tick=()=>{const t=(performance.now()-t0)/1000;let h="";
    // éclair qui frappe l'emblème au début
    if(clash&&t>.44&&t<.9){for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.random()*.5,r=60+Math.random()*(t<.6?120:60);h+='<path stroke-width="'+(t<.6?3:2)+'" d="'+boltPath(0,-8,Math.cos(a)*r,Math.sin(a)*r-8,6,10)+'"/>'}}
    if(!clash&&t>.12&&t<.42)h+='<path stroke-width="4" d="'+boltPath((Math.random()*40-20),-200,(Math.random()*16-8),-60,12,14)+'"/><path stroke-width="2" opacity=".7" d="'+boltPath(0,-150,(Math.random()*120-60),-120,5,8)+'"/>';
    // arcs qui courent autour du cercle
    const nA=t<1.9?3:1;for(let i=0;i<nA;i++){const a=Math.random()*Math.PI*2,L=.5+Math.random()*.9;h+='<path stroke-width="'+(1.6+Math.random()*1.6).toFixed(1)+'" d="'+arcPath(150+Math.random()*12,a,a+L,9,9)+'"/>'}
    // décharges vers l'extérieur
    if(Math.random()<.55){const a=Math.random()*Math.PI*2,r0=140,r1=185+Math.random()*25;h+='<path stroke-width="1.6" d="'+boltPath(Math.cos(a)*r0,Math.sin(a)*r0,Math.cos(a+.15)*r1,Math.sin(a+.15)*r1,5,7)+'"/>'}
    // petits arcs sur l'emblème
    if(Math.random()<.35){const x=Math.random()*160-80,y=Math.random()*160-80;h+='<path stroke-width="1.2" opacity=".8" d="'+boltPath(x,y,x+Math.random()*60-30,y+Math.random()*60-30,4,6)+'"/>'}
    g.innerHTML=h};
  tick();const iv=setInterval(tick,65);
  return()=>clearInterval(iv);
}
function quillIntro(w){
  const q=w.querySelector(".jq-q"),ink=w.querySelector(".jq-ink"),t0=performance.now(),H=[212,352];
  const L1=[[88,232],[172,238]],L2=[[92,262],[160,268]];
  const lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  let pts=[],raf=0;
  const write=(seg,k,i0)=>{const x=lerp(seg[0][0],seg[1][0],k),y=lerp(seg[0][1],seg[1][1],k);const ph=k*7*Math.PI*2;return[x+3*Math.cos(ph),y-5*Math.abs(Math.sin(ph/2))+2*Math.sin(ph)]};
  const frame=()=>{const t=(performance.now()-t0)/1000;let p,wr=false,lift=0;
    if(t<.35)p=H;
    else if(t<.75){const k=ez((t-.35)/.4);p=[lerp(H[0],L1[0][0],k),lerp(H[1],L1[0][1],k)];lift=Math.sin(k*Math.PI)}
    else if(t<1.35){p=write(L1,(t-.75)/.6);wr=1}
    else if(t<1.5){const k=ez((t-1.35)/.15);p=[lerp(L1[1][0],L2[0][0],k),lerp(L1[1][1],L2[0][1],k)];lift=Math.sin(k*Math.PI)}
    else if(t<2){p=write(L2,(t-1.5)/.5);wr=2}
    else if(t<2.4){const k=ez((t-2)/.4);p=[lerp(L2[1][0],H[0],k),lerp(L2[1][1],H[1],k)];lift=Math.sin(k*Math.PI)}
    else p=H;
    if(wr){if(!pts[wr-1])pts[wr-1]=[];pts[wr-1].push(p)}
    ink.setAttribute("d",pts.filter(Boolean).map(a=>"M"+a.map(v=>v[0].toFixed(1)+" "+v[1].toFixed(1)).join(" L")).join(" "));
    const dx=(p[0]-H[0])/4,dy=(p[1]-H[1])/4-lift*3,rot=wr?Math.sin(t*40)*3-6:-lift*8;
    q.style.transform="translate("+dx.toFixed(2)+"%,"+dy.toFixed(2)+"%) rotate("+rot.toFixed(1)+"deg) scale("+(1+lift*.05).toFixed(3)+")";
    if(t<2.6)raf=requestAnimationFrame(frame)};
  raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
}
function clashIntro(w){
  const ev=w.querySelectorAll(".cb-ev"),bg=w.querySelector(".cb-bolts"),t0=performance.now();
  const L=[[136,180,342,366],[270,180,66,368]];
  const tick=()=>{const t=(performance.now()-t0)/1000;
    ev.forEach((e,i)=>{const l=L[i];e.setAttribute("d",boltPath(l[0],l[1],l[2],l[3],16,t<.9?6:4))});
    let h="";
    if(t>.4&&t<.95){const n=t<.6?9:5;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.6,r=(t<.6?90:50)+Math.random()*70;h+='<path stroke-width="'+(t<.6?3.2:2)+'" d="'+boltPath(202,240,202+Math.cos(a)*r,240+Math.sin(a)*r,7,9)+'"/>'}}
    else if(t>=.95&&Math.random()<.5){const a=Math.random()*Math.PI*2,r=30+Math.random()*40;h+='<path stroke-width="1.6" d="'+boltPath(202,240,202+Math.cos(a)*r,240+Math.sin(a)*r,5,6)+'"/>'}
    bg.innerHTML=h};
  tick();const iv=setInterval(tick,65);return()=>clearInterval(iv);
}
function tabIntro(kind){
  const I=INTRO[kind];if(!I||seenTabs.has(kind))return;seenTabs.add(kind);if(noMotion())return;
  document.querySelectorAll(".tanim").forEach(x=>x.remove());
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const img=EMB_IMG[kind];
  const d=document.createElement("div");d.className="tanim intro ta-"+kind+(img?" in-img":"");d.style.setProperty("--ic",I[2]);if(kind==="biblio")d.style.setProperty("--td","3.3s");
  const motes=Array.from({length:22},()=>'<i class="in-mote" style="left:'+rnd(2,98).toFixed(0)+'%;top:'+rnd(20,98).toFixed(0)+'%;--dx:'+rnd(-40,40).toFixed(0)+'px;--dy:'+rnd(-160,-50).toFixed(0)+'px;--t:'+rnd(1.6,3.2).toFixed(2)+'s;--d:-'+rnd(0,3).toFixed(2)+'s;transform:scale('+rnd(.5,1.6).toFixed(2)+')"></i>').join("");
  const letters=[...I[0]].map((ch,i)=>'<span style="--i:'+i+'">'+(ch===" "?"&nbsp;":esc(ch))+'</span>').join("");
  const src=img?"img/emb/hd/"+img+".webp":"";
  const embHtml=kind==="combat"?'<div class="ie-wrap ie-clash"><div class="cb-k cb-a"><img src="img/emb/hd/combat-a.webp" alt=""><svg viewBox="0 0 400 400"><path class="cb-ev"/></svg></div><div class="cb-k cb-b"><img src="img/emb/hd/combat-b.webp" alt=""><svg viewBox="0 0 400 400"><path class="cb-ev"/></svg></div>'+
    '<svg class="cb-fx" viewBox="0 0 400 400"><defs><filter id="cbg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="cbfl"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#bff0ff"/><stop offset="1" stop-color="#3aa8ff" stop-opacity="0"/></radialGradient></defs><circle class="cb-fl" cx="202" cy="240" r="70" fill="url(#cbfl)"/><g class="cb-bolts"></g></svg></div>':kind==="planning"?'<div class="ie-wrap ie-plan"><img src="img/emb/hd/planning-base.webp" alt=""><img class="ip-s" src="img/emb/hd/planning-scroll.webp" alt=""><img class="ip-h" src="img/emb/hd/planning-head.webp" alt="">'+Array.from({length:12},(_,i)=>'<i class="ip-cr" style="--x:'+rnd(-160,160).toFixed(0)+'%;--y:'+rnd(-60,260).toFixed(0)+'%;--r:'+rnd(-400,400).toFixed(0)+'deg;--d:'+(.95+i*.05).toFixed(2)+'s"></i>').join("")+Array.from({length:10},(_,i)=>'<i class="ip-em" style="--x:'+rnd(-300,-80).toFixed(0)+'%;--y:'+rnd(-200,60).toFixed(0)+'%;--d:'+(1.75+i*.04).toFixed(2)+'s"></i>').join("")+'</div>':kind==="mj"?'<div class="ie-wrap ie-mj"><img src="img/emb/hd/mj-b.webp" alt=""><i class="dj-burst"></i><img class="dj-d" src="img/emb/hd/mj-d.webp" alt="">'+Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;return'<i class="dj-sp" style="--x:'+(Math.cos(a)*rnd(90,170)).toFixed(0)+'%;--y:'+(Math.sin(a)*rnd(90,170)).toFixed(0)+'%"></i>'}).join("")+'</div>':kind==="commun"?'<div class="ie-wrap ie-bag"><img src="img/emb/hd/commun-b.webp" alt=""><i class="bg-burst"></i><img class="bg-flap" src="img/emb/hd/commun-f.webp" alt="">'+Array.from({length:9},(_,i)=>'<i class="bg-coin" style="--dx:'+(rnd(-420,420)).toFixed(0)+'%;--dy:'+(rnd(-620,-330)).toFixed(0)+'%;--r:'+(rnd(360,900)).toFixed(0)+'deg;--d:'+(.62+i*.07).toFixed(2)+'s"></i>').join("")+'</div>'
  :kind==="journal"?'<div class="ie-wrap ie-jou"><img src="img/emb/hd/journal-b.webp" alt=""><svg viewBox="0 0 400 400"><path class="jq-ink"/></svg><img class="jq-q" src="img/emb/hd/journal-q.webp" alt=""></div>':kind==="cartes"?'<div class="ie-wrap ie-map"><img class="mp-full" src="'+src+'" alt=""><img class="mp-c" src="img/emb/hd/carte-c.webp" alt=""><img class="mp-roll mp-l" src="img/emb/hd/carte-l.webp" alt=""><img class="mp-roll mp-r" src="img/emb/hd/carte-r.webp" alt=""></div>':img?'<div class="ie-wrap ie-'+img+'"><img class="ie-img" src="'+src+'" alt=""><i class="ie-shine" style="-webkit-mask-image:url('+src+');mask-image:url('+src+')"></i></div>':emblemHtml(kind);
  d.innerHTML='<i class="in-bar t"></i><i class="in-bar b"></i>'+motes+'<div class="in-stage"><i class="in-halo"></i><div class="in-emb">'+embHtml+'</div></div>'+
    '<div class="in-t"><div class="in-name">'+letters+'</div><svg class="in-ul" viewBox="0 0 200 12" preserveAspectRatio="none"><path pathLength="1" d="M4 7 C40 1 80 11 120 6 S176 2 196 6"/></svg><div class="in-sub">'+esc(I[1])+'</div></div><div class="in-skip">Toucher pour passer</div>';
  document.body.appendChild(d);
  let stop=null;if(kind==="combat")stop=clashIntro(d.querySelector(".ie-clash"));else if(img||kind==="biblio"||kind==="planning"){const s1=elecIntro(d.querySelector(".in-emb"));const s2=kind==="journal"?quillIntro(d.querySelector(".ie-jou")):null;stop=()=>{s1();if(s2)s2()}}
  const kill=()=>{clearTimeout(tm);if(stop)stop();d.remove()};const tm=setTimeout(kill,kind==="biblio"?3300:2650);d.addEventListener("click",kill);
}
function emblemHtml(kind){
  const rnd=(a,b)=>a+Math.random()*(b-a);
  if(kind==="persos"){
    const pages=Array.from({length:6},(_,i)=>'<div class="bk-leaf bk-page" style="--i:'+i+';--z0:'+(20-i)+';--z1:'+(32+i)+'"><i></i><i></i><i></i><i></i><i></i></div>').join("");
    return '<div class="bk"><div class="bk-leaf bk-back" style="--z0:1;--z1:45"></div>'+pages+'<div class="bk-leaf bk-front" style="--z0:30;--z1:31"><span><i class=kic></i></span></div></div>';
  }
  if(kind==="mj"){
    const drops=Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return '<circle class="drop" r="'+rnd(3,6).toFixed(1)+'" style="--x:'+(Math.cos(a)*rnd(70,110)).toFixed(0)+'px;--y:'+(Math.sin(a)*rnd(70,110)).toFixed(0)+'px"/>'}).join("");
    return '<svg viewBox="-150 -110 300 220"><defs><clipPath id="eyeclip"><path class="lid" d="M-110 0 Q0 -78 110 0 Q0 78 -110 0Z"/></clipPath><radialGradient id="iris"><stop offset="0" stop-color="#0d0f14"/><stop offset=".28" stop-color="#0d0f14"/><stop offset=".32" stop-color="#7bd88f"/><stop offset=".75" stop-color="#2f8f5a"/><stop offset="1" stop-color="#123d27"/></radialGradient><radialGradient id="bub"><stop offset=".7" stop-color="#bfe8ff" stop-opacity="0"/><stop offset="1" stop-color="#bfe8ff" stop-opacity=".55"/></radialGradient></defs>'+
      '<g class="eye"><circle r="104" fill="url(#bub)" class="bubble"/><g clip-path="url(#eyeclip)"><rect x="-120" y="-80" width="240" height="160" fill="#f3efe6"/><g class="iris"><circle r="38" fill="url(#iris)"/><circle cx="-12" cy="-12" r="8" fill="#fff" opacity=".85"/></g></g>'+
      '<path class="lidline" d="M-110 0 Q0 -78 110 0 Q0 78 -110 0Z" fill="none" stroke="#1a1c22" stroke-width="5"/></g><circle class="popring" r="60" fill="none" stroke="#bfe8ff" stroke-width="4"/><g class="drops" fill="#bfe8ff">'+drops+'</g></svg>';
  }
  if(kind==="biblio"){
    const books=[5,4,3,2,1,0].map((n,i)=>'<img class="bb2-b" src="img/biblio/livre'+n+'.webp" alt="" style="--i:'+i+';--r0:'+((i%2?1:-1)*rnd(8,16)).toFixed(0)+'deg">').join("");
    const emb=Array.from({length:16},(_,i)=>'<i class="bb2-em" style="--x:'+rnd(-90,90).toFixed(0)+'px;--y:'+rnd(-150,-70).toFixed(0)+'px;--d:'+(1.75+i*.07).toFixed(2)+'s"></i>').join("");
    return '<div class="bb2"><div class="bb2-card"><img src="img/biblio/carte-boule-de-feu.webp" alt=""><div class="bb2-sw"><img src="img/biblio/carte-boule-de-feu.webp" alt=""></div><i class="bb2-glow"></i>'+emb+'</div><div class="bb2-books">'+books+'</div></div>';
  }
  if(kind==="commun"){
    const coins=Array.from({length:18},(_,i)=>'<span class="coin" style="--x:'+rnd(-150,150).toFixed(0)+'px;--h:'+rnd(-260,-140).toFixed(0)+'px;--r:'+rnd(-540,540).toFixed(0)+'deg;animation-delay:'+(0.35+i*0.025).toFixed(2)+'s"></span>').join("");
    return '<div class="pouch"><svg viewBox="-80 -90 160 170"><defs><radialGradient id="leather" cx=".4" cy=".35"><stop offset="0" stop-color="#b07a45"/><stop offset="1" stop-color="#5e3a1c"/></radialGradient></defs>'+
      '<path d="M-58 20 C-70 70 70 70 58 20 C52 -10 26 -30 18 -38 L-18 -38 C-26 -30 -52 -10 -58 20Z" fill="url(#leather)" stroke="#3b2310" stroke-width="3"/>'+
      '<path d="M-22 -40 C-30 -60 -12 -70 0 -52 C12 -70 30 -60 22 -40Z" fill="#8a5a2f" stroke="#3b2310" stroke-width="3"/><rect x="-26" y="-44" width="52" height="9" rx="4" fill="#c9a24a" stroke="#6b5420" stroke-width="2"/>'+
      '<text x="0" y="38" text-anchor="middle" font-size="34" font-weight="800" fill="#f2d16b" stroke="#6b5420" stroke-width="1.5">PO</text></svg>'+coins+'</div>';
  }
  if(kind==="cartes"){
    const dash=Array.from({length:17},()=>"3 3").join(" ")+" 0 100";
    return '<svg viewBox="-150 -110 300 220" class="mp"><defs><linearGradient id="mpg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7ba"/><stop offset="1" stop-color="#c8a566"/></linearGradient></defs><g class="mp-sheet">'+
      '<path d="M-112 -70 Q-75 -84 -38 -70 T38 -70 T112 -70 L112 70 Q75 84 38 70 T-38 70 T-112 70Z" fill="url(#mpg)" stroke="#7a5a2a" stroke-width="2.5"/>'+
      '<path d="M-38 -70 L-38 70 M38 -70 L38 70" stroke="#a88a55" stroke-width="1.2" opacity=".6"/>'+
      '<path d="M-98 -18 l13 -24 l13 24 M-76 -22 l11 -20 l11 20 M-58 -18 l9 -16 l9 16" fill="none" stroke="#6b4a22" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'+
      '<path d="M2 -34 h7 v-7 h5 v7 h7 v-7 h5 v7 h7 v22 h-31Z" fill="#6b4a22" opacity=".85"/>'+
      '<path d="M48 40 q6 -7 12 0 t12 0 t12 0 M58 55 q6 -7 12 0 t12 0" fill="none" stroke="#3f6f8f" stroke-width="2.2" stroke-linecap="round"/>'+
      '<path d="M-70 20 a7 7 0 1 1 .1 0 M-54 28 a6 6 0 1 1 .1 0 M-80 34 a6 6 0 1 1 .1 0" fill="#5f7f3a" opacity=".75"/>'+
      '<path class="mp-route" pathLength="100" d="M-92 52 C-60 14 -34 62 -6 26 S14 0 24 -4" fill="none" stroke="#9e2a2a" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'+
      '<circle class="mp-start" cx="-92" cy="52" r="5.5" fill="#9e2a2a"/><path class="mp-x" d="M16 -12 L32 4 M32 -12 L16 4" stroke="#9e2a2a" stroke-width="5.5" stroke-linecap="round"/></g>'+
      '<g transform="translate(84,-40)"><g class="mp-rose"><circle r="19" fill="#f6e7ba" stroke="#6b4a22" stroke-width="2"/><path d="M0 -25 L5 0 L0 25 L-5 0Z" fill="#6b4a22"/><path d="M-25 0 L0 -5 L25 0 L0 5Z" fill="#a88a55"/><path d="M0 -25 L5 0 L-5 0Z" fill="#9e2a2a"/><circle r="2.5" fill="#f6e7ba"/></g></g></svg>';
  }
  if(kind==="planning"){
    const days=Array.from({length:7},(_,i)=>'<rect class="hg-day'+(i===5?" on":"")+'" x="'+(-96+i*30)+'" y="92" width="12" height="12" rx="2" style="--i:'+i+'"/>').join("");
    return '<svg viewBox="-150 -110 300 220" class="hgs"><g class="hg"><path d="M-40 -74 L-40 74 M40 -74 L40 74" stroke="#8a6508" stroke-width="4" stroke-linecap="round"/>'+
      '<path d="M-33 -72 L33 -72 C33 -30 6 -12 6 0 C6 12 33 30 33 72 L-33 72 C-33 30 -6 12 -6 0 C-6 -12 -33 -30 -33 -72Z" fill="rgba(190,230,255,.13)" stroke="#bfe8ff" stroke-width="3"/>'+
      '<path class="hg-top" d="M-25 -60 L25 -60 C23 -34 6 -16 0 -6 C-6 -16 -23 -34 -25 -60Z" fill="#f2d16b"/>'+
      '<path class="hg-str" d="M0 -6 L0 66" stroke="#f2d16b" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/>'+
      '<path class="hg-bot" d="M-29 70 C-27 50 -12 42 0 36 C12 42 27 50 29 70Z" fill="#f2d16b"/>'+
      '<rect x="-46" y="-86" width="92" height="13" rx="4" fill="#c9a24a" stroke="#6b5420" stroke-width="2"/><rect x="-46" y="73" width="92" height="13" rx="4" fill="#c9a24a" stroke="#6b5420" stroke-width="2"/></g>'+days+'</svg>';
  }
  if(kind==="journal"){
    const L=["M-76 -50 c8 -14 14 12 22 0 s12 -12 20 0 s14 10 22 -2 s12 -10 22 2 s14 8 24 -4 s12 -6 20 4 s10 6 22 -2","M-76 -18 c6 -12 16 10 24 -2 s10 -10 22 2 s12 8 20 -4 s14 -8 24 2 s10 10 22 -2 s12 -8 20 2 s8 4 20 0","M-76 14 c8 -14 12 12 22 0 s14 -10 22 0 s10 12 22 -2 s12 -8 22 2 s12 8 22 -2 s12 -10 22 2 s8 4 20 -2","M-76 46 c8 -14 14 12 22 0 s12 -12 20 0 s16 12 30 -6 c10 -12 16 4 6 8 s-14 -6 2 -10"];
    return '<svg viewBox="-150 -110 300 220" class="jr"><defs><linearGradient id="jrg" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8efd6"/><stop offset="1" stop-color="#d6c08e"/></linearGradient></defs><g class="jr-page">'+
      '<path d="M-104 -86 L96 -92 L104 86 L-98 92Z" fill="url(#jrg)" stroke="#7a5a2a" stroke-width="2.5"/><path d="M-86 -84 L-80 88" stroke="#c06a5a" stroke-width="1.4" opacity=".7"/>'+
      L.map((p,i)=>'<path class="jr-l" pathLength="1" d="'+p+'" style="--i:'+i+'"/>').join("")+'</g>'+
      '<g class="jr-q"><g class="jr-qi"><path d="M0 0 L7 -11 C20 -42 42 -64 68 -78 C62 -52 42 -24 13 -6Z" fill="#f4f4f8" stroke="#3b4150" stroke-width="1.6"/><path d="M0 0 L52 -62" stroke="#3b4150" stroke-width="1.3"/><path d="M0 0 L8 -10 L3 -12Z" fill="#15161b"/></g></g></svg>';
  }
  return "";
}

// Animation des épées croisées
function swordsAnim(big,host){
  if(noMotion())return null;
  const bolt=(x0,y0,x1,y1,n,amp)=>{let d="M"+x0.toFixed(1)+" "+y0.toFixed(1);for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=(x1-x0),L=Math.hypot(dx,dy)||1,o=(Math.random()*2-1)*amp;d+=" L"+(x+dx/L*o).toFixed(1)+" "+(y+dy/L*o).toFixed(1)}return d+" L"+x1.toFixed(1)+" "+y1.toFixed(1)};
  const kat=id=>'<g class="kat">'+
    '<path d="M-8 -6 C-10 -70 -5 -140 9 -200 L15 -196 C9 -140 8 -70 8 -6 Z" fill="url(#bk)" stroke="#7fa6d6" stroke-width="1.4" filter="url(#rim)"/>'+
    '<path d="M5 -8 C6 -70 7 -140 13 -194" fill="none" stroke="#cfe9ff" stroke-width="1.6" opacity=".8" class="hamon"/>'+
    '<path class="ev" id="'+id+'" fill="none" stroke="#bff0ff" stroke-width="2.2" filter="url(#gl)"/>'+
    '<rect x="-9" y="-10" width="18" height="7" rx="1.5" fill="#c9a24a"/>'+
    '<ellipse cx="0" cy="-1" rx="22" ry="6" fill="#15161b" stroke="#c9a24a" stroke-width="2"/>'+
    '<rect x="-7" y="4" width="14" height="60" rx="4" fill="#0b0b0e" stroke="#4a5266" stroke-width="1"/><rect x="-7" y="4" width="14" height="60" rx="4" fill="url(#ito)"/>'+
    '<rect x="-8" y="62" width="16" height="7" rx="2" fill="#c9a24a"/></g>';
  const d=document.createElement("div");d.className="swords"+(big?" swbig":"")+(host?" inl":"");
  d.innerHTML='<svg viewBox="-160 -170 320 320"><defs>'+
    '<linearGradient id="bk" x1="0" x2="1"><stop offset="0" stop-color="#060709"/><stop offset=".5" stop-color="#2a2f3c"/><stop offset=".62" stop-color="#11141b"/><stop offset="1" stop-color="#040506"/></linearGradient>'+
    '<pattern id="ito" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8M8 0L0 8" stroke="#3b4150" stroke-width="2"/></pattern>'+
    '<filter id="rim" x="-50%" y="-20%" width="200%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#3aa8ff" flood-opacity=".9"/></filter><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
    '<radialGradient id="fl"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#bff0ff"/><stop offset="1" stop-color="#3aa8ff" stop-opacity="0"/></radialGradient></defs>'+
    '<g class="swl"><g transform="translate(0,100)">'+kat("evl")+'</g></g><g class="swr"><g transform="translate(0,100) scale(-1,1)">'+kat("evr")+'</g></g>'+
    '<g class="spark"><circle r="46" fill="url(#fl)"/><g class="bolts" stroke="#dff7ff" stroke-width="2.5" fill="none" filter="url(#gl)"></g></g></svg>'+(big?'<div class="swt">Au combat !</div>':'');
  (host||document.body).appendChild(d);
  const evl=d.querySelector("#evl"),evr=d.querySelector("#evr"),bg=d.querySelector(".bolts");
  const tick=()=>{evl.setAttribute("d",bolt(2,-12,12,-192,14,4));evr.setAttribute("d",bolt(2,-12,12,-192,14,4));
    bg.innerHTML=Array.from({length:7},(_,i)=>{const a=i/7*Math.PI*2+Math.random()*.6,r=60+Math.random()*50;return '<path d="'+bolt(0,0,Math.cos(a)*r,Math.sin(a)*r,6,8)+'"/>'}).join("")};
  tick();const iv=setInterval(tick,70);
  if(big)setTimeout(()=>d.classList.add("shake"),450);
  const stop=()=>{clearInterval(iv);d.remove()};setTimeout(stop,host?2600:big?1800:1350);
  try{navigator.vibrate&&navigator.vibrate(big?[40,60,40]:30)}catch(e){}
  return stop;
}


// ---------- Sorts officiels (SRD 5.1 en français) ----------
let SRD=[];
function loadSRD(){if(SRD.length)return;fetch("sorts-srd.json").then(r=>r.json()).then(d=>{SRD=d;softRender()}).catch(()=>{})}
const MAISON=[
  {id:"mai-rayon-de-ivre",type:"sort",maison:1,nom:"Rayon de ivre",niv:0,ecole:"Invocation",temps:"1 action",portee:"18 mètres",comp:"V, S",duree:"Instantanée",conc:false,rituel:false,classes:"Barde, Druide, Magicien",attaque:"ranged",dmg:{type:"froid",slots:null,perso:{"1":"1d8","5":"2d8","11":"3d8","17":"4d8"}},
    desc:"Un jet de bière glacée jaillit de vos mains tendues en direction d'une créature ou d'un objet à portée. Effectuez une attaque de sort à distance contre la cible. Si elle est touchée, elle subit 1d8 dégâts de froid et doit réussir un jet de sauvegarde de Constitution ou être empoisonnée jusqu'à la fin de son prochain tour. La créature ciblée a un désavantage sur ce jet de sauvegarde si elle a bu de l'alcool au cours de la dernière heure.\n\nLes dégâts du sort augmentent de 1d8 au niveau 5 (2d8), 11 (3d8) et 17 (4d8)."},
  {id:"mai-invoc-elementaire",type:"sort",maison:1,nom:"Invocation d'Élémentaire",niv:4,ecole:"Invocation",temps:"1 action",portee:"27 mètres",comp:"V, S",duree:"Concentration, jusqu'à 1 heure",conc:true,rituel:false,classes:"Magicien (Violette)",desc:ELEM_NOTE},
  {id:"mai-invoc-elem-foudre",type:"sort",maison:1,nom:"Invocation d'Élémentaire de Foudre",niv:4,ecole:"Invocation",temps:"1 action",portee:"27 mètres",comp:"V, S",duree:"Concentration, jusqu'à 1 heure",conc:true,rituel:false,classes:"Occultiste (Génie de la Foudre)",desc:"Tu invoques un serviteur élémentaire de foudre (taille Moyenne, neutre), amical envers toi et tes compagnons. Il a sa propre initiative, obéit à tes ordres verbaux (sans action de ta part) et, sans ordre, ne fait que se défendre. Il disparaît à 0 PV ou à la fin du sort.\nArmure physique 0, armure magique 1 par niveau de sort. PV 50 + 10 par niveau au-dessus du 4e. Vitesse 12 m, vol plané 12 m. For 18, Dex 15, Con 17, Int 4, Sag 10, Cha 16.\nRésistance : tonnerre. Immunités : foudre, poison, fatigue, paralysie, pétrification. Vision dans le noir 18 m. Amorphe : passe par des espaces larges de 2,5 cm.\nAttaque multiple : niveau du sort ÷ 2 attaques (arrondi en dessous). Écrasement : 1d10 + 4 + niveau du sort, dégâts de foudre."}
];
const getBib=id=>id&&id.startsWith("srd-")?SRD.find(s=>s.id===id):id&&id.startsWith("mai-")?MAISON.find(s=>s.id===id):S.biblio.get(id);
const CLASSES_SORTS=["Barde","Clerc","Druide","Ensorceleur","Magicien","Occultiste","Paladin","Rôdeur"];
const myClasses=c=>c.classes.filter(x=>CLASSES_SORTS.includes(x.nom)||x.nom==="Artificier"||niveauSortMax(x.nom,x.niv,x.sous)>=0&&!CLASSES_2024[x.nom]?.lanceur&&/occulte|arcanique/i.test(x.sous||"")).map(x=>x.nom==="Guerrier"?"Magicien":x.nom==="Roublard"?"Magicien":x.nom);
function bibList(t,Q,niv,cls){
  Q=(Q||"").toLowerCase();
  return [...(t==="sort"?SRD.concat(MAISON):[]),...S.biblio.values()].filter(b=>b.type===t&&(!Q||(b.nom+" "+(b.classes||"")+" "+(b.ecole||"")).toLowerCase().includes(Q))&&(t!=="sort"||niv===""||niv==null||String(num(b.niv))===String(niv))&&(!cls||!cls.length||cls.some(k=>(b.classes||"").includes(k))))
    .sort((a,b)=>t==="sort"?(num(a.niv)-num(b.niv)||String(a.nom).localeCompare(b.nom)):String(a.nom).localeCompare(b.nom));
}
// Dés de dégâts d'un sort pour un personnage (tour de magie selon le niveau du perso, sinon niveau de base)
function sortDice(c,b,niv){
  const d=b.dmg;if(!d)return null;
  if(d.perso){const L=level(c);const k=Object.keys(d.perso).map(Number).filter(x=>x<=L).sort((x,y)=>y-x)[0];return d.perso[k||1]}
  if(d.slots){const n=niv||num(b.niv);return d.slots[n]||d.slots[Object.keys(d.slots)[0]]}
  return null;
}
function sortToAttack(c,b){
  const n=(num(c.pacte.max)&&num(c.pacte.niv)>num(b.niv)&&num(b.niv)>0)?num(c.pacte.niv):num(b.niv);
  const dice=sortDice(c,b,n);if(!dice)return null;
  const dd=8+prof(c)+mod(carE(c,c.sortCar));
  return {nom:b.nom+(num(b.niv)&&n!==num(b.niv)?" (niv "+n+")":""),kind:"sort",main:"",carac:b.attaque?c.sortCar:"",maitrise:true,modDegats:false,jetAttaque:!!b.attaque,bonusToucher:0,
    des:[{n:dice,type:b.dmg.type||""}],fixe:[],pct:[],degats:(b.jds?"JdS "+b.jds+" DD "+dd+". ":"")+(b.portee?b.portee+". ":"")+(b.dmg.perso?"Dés selon ton niveau.":"")};
}
function addSortToPerso(c,b,withAtk){
  c.sorts.push({niv:num(b.niv),nom:b.nom,prep:false,conc:!!b.conc,note:[b.temps,b.portee,b.duree,b.comp].filter(Boolean).join(" · ")+(b.desc?"\n"+b.desc:"")});
  let atk=false;if(withAtk&&b.dmg&&!c.attaques.some(a=>a.nom&&a.nom.startsWith(b.nom))){const a=sortToAttack(c,b);if(a){c.attaques.push(a);atk=true}}
  schedule(c);return atk;
}
function srdModal(b){
  const mine=persos().filter(c=>c.ownerId===myId);
  const m=modal('<h2>'+esc(b.nom)+'</h2><div class="small"><b>'+(num(b.niv)?"Niveau "+num(b.niv):"Tour de magie")+'</b> · '+esc(b.ecole)+(b.rituel?" · rituel":"")+'</div>'+
    '<div class="grid g2 small" style="margin:10px 0"><div><span class="mute">Incantation</span><br>'+esc(b.temps)+'</div><div><span class="mute">Portée</span><br>'+esc(b.portee)+'</div><div><span class="mute">Composantes</span><br>'+esc(b.comp)+'</div><div><span class="mute">Durée</span><br>'+esc(b.duree)+(b.conc?" (concentration)":"")+'</div></div>'+
    '<div class="small mute">Classes : '+esc(b.classes||"-")+'</div><div class="srddesc">'+esc(b.desc||"").replace(/\n/g,"<br>")+'</div>'+
    (mine.length&&!readOnly?'<div class="catt">Ajouter à ma fiche</div>'+(b.dmg?'<label class="row small" style="margin-bottom:6px"><input type="checkbox" class="tog" id="watk" checked> Créer aussi l\'action d\'attaque</label>':'')+mine.map(c=>'<button class="btn" data-add="'+c.id+'" style="width:100%;margin-bottom:6px">+ '+esc(c.nom)+'</button>').join(""):'')+
    '<div class="small mute" style="margin-top:8px">'+(b.maison?"Source : règles de la table.":"Source : SRD 5.1 (Wizards of the Coast), licence CC BY 4.0.")+'</div><div class="acts"><button class="btn" data-x>Fermer</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelectorAll("[data-add]").forEach(x=>x.onclick=()=>{const c=S.persos.get(x.dataset.add);if(!c)return;const w=m.querySelector("#watk");const atk=addSortToPerso(c,b,w&&w.checked);toast(b.nom+" ajouté à "+c.nom+(atk?" (et aux attaques)":""));m.remove()});
}

// ---------- Illustrations des cartes (scènes vectorielles, silhouette du perso) ----------
const ELC={foudre:["#7fd4ff","#0a1426","#2f6fae"],tonnerre:["#c9b8ff","#120f26","#5a4fa8"],feu:["#ffb347","#2a0b04","#e0621a"],froid:["#cff4ff","#0b2230","#4fb8d8"],
  "nécrotique":["#b48cff","#0c0814","#4b2d73"],radiant:["#fff1b0","#3a2a08","#e8c35a"],poison:["#c4ff8a","#0e1a08","#4f8a2a"],acide:["#c4ff8a","#0e1a08","#4f8a2a"],
  psychique:["#ffb3f5","#1e0b22","#a04fa8"],force:["#ffb3f5","#1e0b22","#a04fa8"],tranchant:["#e6eef8","#15181e","#5d6876"],perforant:["#e6eef8","#15181e","#5d6876"],
  contondant:["#e6eef8","#15181e","#5d6876"],passif:["#f2d16b","#1a150a","#8a7340"],capa:["#a8ffe8","#08201b","#2f8f7a"],arcane:["#d9c8ff","#140f26","#6b4fb8"]};
let ARTN=0;
// Silhouette du héros. style "samurai" (Seiko) ou "hood" (cape et capuche)
function hero(pose,style,col,opa){
  const S=style==="samurai";const f='fill="#07080b" stroke="'+col+'" stroke-width="1.2" stroke-linejoin="round"';const o=opa?' opacity="'+opa+'"':'';
  const head=S?'<circle cx="70" cy="40" r="7" '+f+'/><ellipse cx="65.5" cy="31.5" rx="3.2" ry="4.2" '+f+'/>':'<path d="M61 46 C59 34 66 28 72 30 C79 32 80 42 77 47 Z" '+f+'/>';
  const robe=S?'<path d="M64 48 C50 60 44 78 36 94 L56 88 L66 74 Z" '+f+'/>':'<path d="M63 47 C48 66 40 90 34 112 L60 104 L68 74 Z" '+f+'/>';
  if(pose==="slash")return '<g'+o+'>'+robe+'<path d="M68 72 L56 96 L44 122 L51 124 L63 100 L75 77 Z" '+f+'/><path d="M78 72 L96 95 L94 124 L101 124 L103 93 L85 69 Z" '+f+'/>'+
    '<path d="M64 47 L79 46 L86 71 L66 75 Z" '+f+'/><path d="M66 50 L52 61 L56 64 L69 56 Z" '+f+'/><path d="M76 48 L100 40 L102 46 L79 55 Z" '+f+'/>'+head+
    (S?'<path d="M60 70 L38 79" stroke="#07080b" stroke-width="3.5"/><path d="M60 70 L38 79" stroke="'+col+'" stroke-width=".8" opacity=".6"/>':'')+'</g>';
  if(pose==="cast")return '<g'+o+'>'+robe+'<path d="M68 72 L60 98 L56 124 L63 124 L68 100 L75 77 Z" '+f+'/><path d="M78 72 L90 96 L92 124 L99 124 L97 94 L85 70 Z" '+f+'/>'+
    '<path d="M64 47 L79 46 L84 71 L66 75 Z" '+f+'/><path d="M66 50 L54 64 L58 66 L69 56 Z" '+f+'/><path d="M77 48 L102 50 L103 56 L78 56 Z" '+f+'/><path d="M102 47 L109 45 L111 50 L109 56 L103 57 Z" '+f+'/>'+head+
    (S?'<path d="M60 70 L36 80" stroke="#07080b" stroke-width="3.5"/><path d="M62 72 L40 84" stroke="#07080b" stroke-width="3.5"/>':'')+'</g>';
  // garde
  return '<g'+o+'>'+robe+'<path d="M67 73 L64 98 L62 124 L69 124 L71 100 L74 77 Z" '+f+'/><path d="M77 73 L82 98 L84 124 L91 124 L88 96 L83 72 Z" '+f+'/>'+
    '<path d="M64 47 L79 46 L83 72 L66 75 Z" '+f+'/><path d="M66 50 L60 70 L64 71 L69 54 Z" '+f+'/><path d="M78 50 L84 66 L80 68 L75 54 Z" '+f+'/>'+head+
    (S?'<path d="M82 66 Q86 40 84 12" stroke="#07080b" stroke-width="3.5" fill="none"/><path d="M82 66 Q86 40 84 12" stroke="'+col+'" stroke-width="1" fill="none"/>':'<path d="M83 70 L86 14" stroke="#07080b" stroke-width="3.5"/><circle cx="86" cy="13" r="4" fill="'+col+'"/>')+'</g>';
}
const enemy=(col,x)=>'<g transform="translate('+(x||0)+',0)"><path d="M160 124 L164 96 L158 78 C156 66 166 58 172 62 C180 66 178 78 174 84 L178 98 L176 124 L171 124 L170 102 L166 102 L166 124 Z" fill="#0b0c10" stroke="'+col+'" stroke-width=".8" opacity=".95"/><circle cx="170" cy="66" r="1.4" fill="'+col+'"/><circle cx="174" cy="66" r="1.4" fill="'+col+'"/></g>';
const zig=(x0,y0,x1,y1,n,a,seed)=>{let r=seed||7,d="M"+x0+" "+y0;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=x1-x0,L=Math.hypot(dx,dy)||1,o=(rnd()*2-1)*a;d+=" L"+(x+dx/L*o).toFixed(1)+" "+(y+dy/L*o).toFixed(1)}return d+" L"+x1+" "+y1};
function sceneOf(k){const n=nrm(k.nom);
  const has=(...w)=>w.some(x=>n.includes(x));
  if(has("kuroi")&&k.type!=="capacite")return "kuroi";if(has("ruine")&&!has("tempete"))return "ruine";if(has("tempete"))return "tempete";
  if(has("echo","liberation"))return "echo";if(has("fracassement"))return "fracas";if(has("eclair"))return "eclair";if(has("vague tonnante"))return "vague";
  if(has("contact glacial"))return "glacial";if(has("assassin"))return "assassin";if(has("fantasmagorique","illusion"))return "fantasme";if(has("elementaire de foudre","ecrasement"))return "elem";
  if(has("detection"))return "detect";if(has("nourriture"))return "food";if(has("hantise"))return "hantise";if(has("arret du temps","kuroi ventus"))return "temps";
  if(has("fougue"))return "fougue";if(has("vol ","don elementaire"))return "vol";if(has("bouteille","receptacle"))return "lampe";if(has("colere","genie"))return "genie";
  if(has("boule de feu","feu"))return "feu";if(k.type==="attaque")return "kuroi";if(k.type==="sort")return k.elem==="arcane"?"aura":"burst";return k.eco==="passif"?"garde":"aura"}
function sceneSVG(k){
  const c=S.persos.get(state._deckC)||{};const style=c.nom==="Seiko"||(c.classes||[]).some(x=>/guerrier|samoura|echo/i.test(x.nom+" "+x.sous))?"samurai":"hood";
  const sc=sceneOf(k);const E=ELC[k.elem]||ELC.arcane;const id="a"+(++ARTN);let col=E[0],fx="",pose="cast",back="";
  const glow='filter="url(#g'+id+')"';
  switch(sc){
    case "kuroi":col=ELC.foudre[0];pose="slash";fx='<path d="M101 44 Q126 22 154 5" stroke="#d6f4ff" stroke-width="3.2" fill="none" '+glow+'/><path d="'+zig(103,42,152,7,9,3,3)+'" stroke="#7fd4ff" stroke-width="1.4" fill="none" '+glow+'/>'+
      '<path d="M120 10 C170 20 182 70 160 112" stroke="#bff0ff" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round" '+glow+'/>'+enemy(col,6);back=ELC.foudre;break;
    case "ruine":col=ELC["nécrotique"][0];pose="slash";fx='<path d="M101 44 Q126 22 154 5" stroke="#e4d4ff" stroke-width="3.2" fill="none" '+glow+'/><path d="M118 12 C168 22 180 72 158 114" stroke="#9b6bff" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round" '+glow+'/>'+
      [0,1,2,3,4].map(i=>'<circle cx="'+(150+i*7)+'" cy="'+(40+i*14)+'" r="'+(2+i%2)+'" fill="#5fd38a" opacity=".7" '+glow+'/>').join("")+enemy(col,6);back=ELC["nécrotique"];break;
    case "echo":col=ELC.foudre[0];pose="slash";back=ELC.arcane;fx='<g transform="translate(46,-4)" opacity=".38">'+hero("slash",style,"#d9c8ff")+'<path d="M101 44 Q126 22 154 5" stroke="#d9c8ff" stroke-width="3" fill="none"/></g><path d="M101 44 Q126 22 150 7" stroke="#d6f4ff" stroke-width="3" fill="none" '+glow+'/>';break;
    case "tempete":col=ELC["nécrotique"][0];back=ELC["nécrotique"];fx=[0,1,2,3].map(i=>'<ellipse cx="160" cy="'+(70+i*4)+'" rx="'+(30-i*6)+'" ry="'+(42-i*9)+'" fill="none" stroke="'+(i%2?"#5fd38a":"#9b6bff")+'" stroke-width="'+(2.5-i*.4)+'" transform="rotate('+(i*25)+' 160 72)" '+glow+'/>').join("")+'<path d="M110 52 C130 44 140 58 150 62" stroke="#b48cff" stroke-width="2" fill="none" '+glow+'/>'+enemy(col,-2);break;
    case "eclair":col=ELC.foudre[0];back=ELC.foudre;fx='<path d="'+zig(110,52,198,40,12,7,11)+'" stroke="#fff" stroke-width="3" fill="none" '+glow+'/><path d="'+zig(110,52,198,44,10,10,5)+'" stroke="#7fd4ff" stroke-width="1.6" fill="none" '+glow+'/>';break;
    case "fracas":col=ELC.tonnerre[0];back=ELC.tonnerre;fx=[14,24,34,44].map((r,i)=>'<circle cx="160" cy="80" r="'+r+'" fill="none" stroke="#e0d6ff" stroke-width="'+(3-i*.6)+'" opacity="'+(1-i*.2)+'" '+glow+'/>').join("")+'<path d="M160 80 L150 60 M160 80 L178 66 M160 80 L170 100 M160 80 L144 92" stroke="#fff" stroke-width="1.4" '+glow+'/>'+enemy(col,-4);break;
    case "vague":col=ELC.tonnerre[0];back=ELC.tonnerre;fx=[0,1,2].map(i=>'<rect x="'+(100+i*14)+'" y="'+(30-i*8)+'" width="'+(30+i*18)+'" height="'+(80+i*16)+'" rx="4" fill="none" stroke="#c9b8ff" stroke-width="'+(3-i*.7)+'" opacity="'+(1-i*.25)+'" '+glow+'/>').join("")+enemy(col,14);break;
    case "glacial":col=ELC["nécrotique"][0];back=ELC.froid;fx='<path d="M150 112 L150 82 M150 82 L142 64 M150 82 L148 60 M150 82 L156 61 M150 82 L162 66 M150 82 L168 78" stroke="#cff4ff" stroke-width="3" stroke-linecap="round" '+glow+'/><path d="M110 52 C126 50 136 62 146 74" stroke="#cff4ff" stroke-width="1.5" fill="none" stroke-dasharray="3 3" '+glow+'/>'+enemy("#cff4ff",10);break;
    case "assassin":col=ELC.psychique[0];back=ELC.psychique;fx='<path d="M170 20 C150 30 150 70 158 120 L190 120 C196 70 192 30 170 20Z" fill="#ffb3f5" opacity=".22" '+glow+'/><circle cx="165" cy="40" r="2.5" fill="#fff"/><circle cx="175" cy="40" r="2.5" fill="#fff"/>'+enemy(col,-8);break;
    case "fantasme":col=ELC.psychique[0];back=ELC.psychique;fx=[0,1,2].map(i=>'<path d="M'+(150+i*6)+' 60 C'+(130+i*8)+' 40 '+(190-i*4)+' 30 '+(170-i*3)+' '+(56-i*4)+'" stroke="#ffb3f5" stroke-width="1.6" fill="none" '+glow+'/>').join("")+enemy(col,0);break;
    case "elem":col=ELC.foudre[0];back=ELC.foudre;fx='<path d="M150 124 L156 94 L148 80 C146 62 158 52 166 56 C176 60 176 74 170 82 L178 96 L174 124 Z" fill="#7fd4ff" opacity=".28" '+glow+'/><path d="'+zig(150,120,160,58,8,5,2)+'M'+zig(172,120,164,60,8,5,9).slice(1)+'" stroke="#e6f8ff" stroke-width="1.4" fill="none" '+glow+'/>';break;
    case "detect":col=ELC.radiant[0];back=ELC.radiant;pose="garde";fx='<ellipse cx="72" cy="78" rx="44" ry="56" fill="none" stroke="#fff1b0" stroke-width="1.5" stroke-dasharray="4 4" '+glow+'/><path d="M136 60 Q156 44 176 60 Q156 76 136 60Z" fill="none" stroke="#fff1b0" stroke-width="2" '+glow+'/><circle cx="156" cy="60" r="5" fill="#fff1b0"/>';break;
    case "food":col=ELC.radiant[0];back=ELC.capa;fx='<ellipse cx="150" cy="96" rx="22" ry="11" fill="#c08a4a" stroke="#fff1b0" stroke-width="1.2" '+glow+'/><path d="M172 64 L188 64 L184 100 L176 100 Z" fill="#6cb6ff" opacity=".7" stroke="#cff4ff" '+glow+'/>';break;
    case "hantise":col=ELC["nécrotique"][0];back=ELC["nécrotique"];fx=[0,1,2].map(i=>'<path d="M'+(140+i*16)+' 110 C'+(130+i*16)+' 80 '+(160+i*16)+' 70 '+(146+i*16)+' 40" stroke="#b48cff" stroke-width="2" fill="none" opacity=".7" '+glow+'/>').join("");break;
    case "temps":col=ELC.foudre[0];back=ELC.arcane;pose="garde";fx='<circle cx="72" cy="70" r="52" fill="none" stroke="#d9c8ff" stroke-width="2" '+glow+'/>'+Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return '<path d="M'+(72+Math.cos(a)*46).toFixed(1)+' '+(70+Math.sin(a)*46).toFixed(1)+' L'+(72+Math.cos(a)*52).toFixed(1)+' '+(70+Math.sin(a)*52).toFixed(1)+'" stroke="#d9c8ff" stroke-width="2"/>'}).join("")+'<path d="M72 70 L72 34 M72 70 L96 80" stroke="#fff" stroke-width="2.5" '+glow+'/>'+enemy("#d9c8ff",4).replace('opacity=".95"','opacity=".4"');break;
    case "fougue":col=ELC.feu[0];back=ELC.feu;pose="slash";fx=[0,1,2,3,4].map(i=>'<path d="M'+(10+i*4)+' '+(50+i*12)+' L'+(46+i*2)+' '+(50+i*12)+'" stroke="#ffb347" stroke-width="2" opacity=".7" '+glow+'/>').join("")+'<path d="M101 44 Q126 22 154 5" stroke="#ffe0b0" stroke-width="3" fill="none" '+glow+'/>';break;
    case "vol":col=ELC.foudre[0];back=ELC.foudre;pose="garde";fx='<path d="M64 52 C30 30 18 40 8 26 C28 58 40 64 62 62Z M80 52 C114 30 126 40 136 26 C116 58 104 64 82 62Z" fill="#7fd4ff" opacity=".35" '+glow+'/><path d="'+zig(56,128,88,128,8,3,4)+'" stroke="#7fd4ff" stroke-width="1.5" fill="none" '+glow+'/>';break;
    case "lampe":col=ELC.capa[0];back=ELC.capa;pose="garde";fx='<path d="M136 104 C136 92 172 92 172 104 L180 104 C186 96 194 100 188 108 L176 112 C168 118 140 118 136 112Z" fill="#c9a24a" stroke="#fff1b0" stroke-width="1.2" '+glow+'/><path d="M156 92 C150 70 170 60 160 30" stroke="#a8ffe8" stroke-width="3" fill="none" opacity=".7" '+glow+'/>';break;
    case "genie":col=ELC.foudre[0];back=ELC.foudre;pose="garde";fx='<path d="M150 112 C140 90 170 80 156 60 C150 46 162 30 176 34 C190 38 190 56 178 62 C170 70 186 92 168 112Z" fill="#7fd4ff" opacity=".3" '+glow+'/><circle cx="170" cy="46" r="2.5" fill="#fff"/><circle cx="180" cy="46" r="2.5" fill="#fff"/><path d="'+zig(160,30,150,4,5,4,6)+'" stroke="#fff" stroke-width="1.5" fill="none" '+glow+'/>';break;
    case "feu":col=ELC.feu[0];back=ELC.feu;fx='<circle cx="160" cy="76" r="30" fill="#ff7a1a" opacity=".5" '+glow+'/><circle cx="160" cy="76" r="18" fill="#ffd34d" '+glow+'/><path d="M110 52 C130 50 140 62 146 68" stroke="#ffb347" stroke-width="3" fill="none" '+glow+'/>';break;
    case "burst":back=E;fx='<circle cx="160" cy="76" r="26" fill="'+E[0]+'" opacity=".35" '+glow+'/><circle cx="160" cy="76" r="12" fill="'+E[0]+'" '+glow+'/><path d="M110 52 C130 50 140 62 148 70" stroke="'+E[0]+'" stroke-width="2.5" fill="none" '+glow+'/>'+enemy(E[0],8);break;
    case "garde":pose="garde";back=ELC.passif;col=ELC.passif[0];fx='<path d="M150 40 L176 48 L176 76 C176 96 162 108 150 114 C138 108 124 96 124 76 L124 48Z" fill="none" stroke="#f2d16b" stroke-width="2.5" '+glow+'/>';break;
    default:pose="garde";back=E;fx='<ellipse cx="72" cy="80" rx="40" ry="54" fill="none" stroke="'+E[0]+'" stroke-width="2" '+glow+'/>';
  }
  back=back||E;
  return '<svg class="scene" viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="b'+id+'" cx=".55" cy=".45" r=".8"><stop offset="0" stop-color="'+back[2]+'"/><stop offset="1" stop-color="'+back[1]+'"/></radialGradient>'+
    '<filter id="g'+id+'" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
    '<rect width="200" height="140" fill="url(#b'+id+')"/><path d="M0 128 L200 124 L200 140 L0 140Z" fill="#000" opacity=".55"/><path d="M0 104 L40 84 L70 96 L110 74 L150 92 L200 70 L200 126 L0 130Z" fill="#000" opacity=".22"/>'+
    '<g transform="translate(16,0)"><g class="shero">'+hero(pose,style,col)+'</g><g class="sfx">'+fx+'</g></g></svg>';
}

// ---------- Deck de cartes (attaques, sorts, capacités) ----------
state.played={};state.deckF="tout";
const ECOL={action:"Action",bonus:"Bonus",reac:"Réaction",passif:"Passif",libre:"Libre"};
const TYPICON={tranchant:"🗡️",perforant:"🏹",contondant:"🔨",nécrotique:"💀",radiant:"☀️",feu:"🔥",froid:"❄️",foudre:"⚡",tonnerre:"💥",poison:"☠️",acide:"🧪",force:"✴️",psychique:"🌀",vitalité:"❤️"};
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function ecoOf(txt,def){const t=nrm(txt);
  if(/action bonus|bonus action/.test(t))return "bonus";
  if(/reaction/.test(t))return "reac";
  if(/(^|[^a-z])(1 action|une action|pour une action|action :|action d'attaque|\(action\))/.test(t))return "action";
  return def||"passif"}
function linkRes(c,nom){const n=nrm(nom);return c.ressources.find(r=>{const rn=nrm(r.nom);return rn&&(rn.includes(n)||n.includes(rn.split(" (")[0])||rn.split(/[^a-z]+/).filter(w=>w.length>5).some(w=>n.includes(w)))})}
// ---------- Grimoire : compétences innées, rangées par classe (à part des sorts) ----------
const bibSeg=t=>'<div class="seg"><button data-bt="sort" class="'+(t==="sort"?"on":"")+'">✨ Sorts</button><button data-bt="cap" class="'+(t==="cap"?"on":"")+'">🌀 Compétences</button><button data-bt="objet" class="'+(t==="objet"?"on":"")+'">🗡️ Objets</button></div>';
function bibCapPane(){
  const CL=Object.keys(CLASSES_2024);
  if(!state.capCl){const mine=[...S.persos.values()].find(p=>p.ownerId===myId);const x=mine&&(mine.classes||[]).find(y=>CLASSES_2024[y.nom]);state.capCl=x?x.nom:CL[0];if(x&&x.sous)state.capSous=x.sous}
  const cl=state.capCl,C=CLASSES_2024[cl],sousL=Object.keys(C.sous),SS=state.capSous||"",nmax=num(state.capNiv)||20,q=nrm(state.bibQ),bv=bibView();
  const keep=f=>f[0]<=nmax&&(!q||nrm(f[1]+" "+f[2]).includes(q));
  const base=[],par={};C.cap.forEach(f=>{if(!CAP_SKIP.test(nrm(f[1]))&&keep(f))par[f[1]]=[f[0],f[1],f[2],""]});base.push(...Object.values(par));
  const groupes=[["Capacités de "+cl,base]].concat(SS==="__base"?[]:sousL.filter(n=>!SS||n===SS).map(n=>[n,C.sous[n].filter(f=>!CAP_SKIP.test(nrm(f[1]))&&keep(f)).map(f=>[f[0],f[1],f[2],n])]));
  const L=state._capList=[];
  const sect=(titre,ks)=>ks.length?'<div class="catt">'+esc(titre)+' <span class="prep-cpt">· '+ks.length+'</span></div>'+(bv==="cartes"?'<div class="deck bibdeck">'+ks.map(k=>{L.push(k);return cardHtml(k,true,L.length-1,true,'data-capk="'+(L.length-1)+'"')}).join("")+'</div>'
      :ks.map(k=>{L.push(k);return '<button class="bib" data-capk="'+(L.length-1)+'"><div class="row"><b style="flex:1">'+esc(k.nom)+'</b><span class="tag">'+esc(k.medal==="↺"?"":(k.typeL==="Forme sauvage"?"FP ":"Niv ")+k.medal)+'</span><span class="tag">'+ECOL[k.eco]+'</span></div><div class="small mute">'+esc(k.desc.split("\n")[0].slice(0,140))+'</div></button>'}).join("")):"";
  let html=groupes.map(([t,fs])=>sect(t,fs.sort((a,b)=>a[0]-b[0]).map(f=>capCarte(cl,f,null)))).join("");
  if(cl==="Druide"&&SS!=="__base"){const fp=[...S.persos.values()].flatMap(p=>(p.formesPerso||[]).map(b=>Object.assign({},b,{perso:1,proprio:p.nom})));
    html+=sect("Formes sauvages (bêtes)",fp.concat(BETES).filter(b=>!q||nrm(b.nom+" "+b.traits).includes(q)).map(b=>{const k=carteForme(b,null,null);k.desc=k.desc.replace(/\n\n🔒.*$/,"");return k}))}
  return '<div class="seg">'+[["cartes","🃏 Cartes"],["liste","📋 Liste"]].map(([k,l])=>'<button data-act="bibview" data-v="'+k+'" class="'+(bv===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
    '<div class="row" style="margin-bottom:8px;gap:6px"><select id="capcl" style="flex:1">'+CL.map(k=>'<option value="'+esc(k)+'"'+(k===cl?" selected":"")+'>'+(CLA_ICO[k]||"")+" "+esc(k)+'</option>').join("")+'</select>'+
      '<select id="capniv" style="width:110px"><option value="">Tous niv.</option>'+Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'"'+(num(state.capNiv)===i+1?" selected":"")+'>Jusqu\'au '+(i+1)+'</option>').join("")+'</select></div>'+
    '<select id="capsous" style="margin-bottom:8px"><option value="">Classe + toutes les sous-classes</option><option value="__base"'+(SS==="__base"?" selected":"")+'>Classe seule</option>'+sousL.map(n=>'<option'+(SS===n?" selected":"")+'>'+esc(n)+'</option>').join("")+'</select>'+
    '<input id="bibq" placeholder="Rechercher une capacité…" value="'+esc(state.bibQ)+'" style="width:100%;margin-bottom:8px">'+
    '<div class="small mute" style="margin-bottom:8px">Capacités innées de la classe, à part des sorts. Elles apparaissent automatiquement en cartes dans le deck de combat des persos de cette classe, selon leur niveau.</div>'+
    (html||'<div class="empty"><div class="big1">🌀</div><p>Rien ne correspond.</p></div>');
}
// ---------- Objets en cartes (avec l'illustration de l'objet quand il en a une) ----------
const ICO_CAT={"Équipé magique":"✨","Équipé non magique":"🛡️","Sac":"🎒","Potions":"🧪","Bouffe":"🍖","Objets précieux":"💎","Objets pour créations":"🔨","Objets de quête":"📜"};
// Types d'objets (devinés d'après le nom, modifiables) et emplacements d'équipement façon Diablo
const TYPES_OBJ=[["arme","Arme","⚔️"],["bouclier","Bouclier","🛡️"],["tete","Casque","🪖"],["cou","Pendentif","📿"],["cape","Cape","🧥"],["torse","Armure / plastron","🦺"],["bras","Brassards","🦾"],["mains","Gants","🧤"],["anneau","Anneau","💍"],["ceinture","Ceinture","🎗️"],["jambes","Jambières","👖"],["pieds","Bottes","🥾"],["potion","Potion","🧪"],["bouffe","Nourriture","🍖"],["divers","Divers","📦"]];
const typeL=t=>(TYPES_OBJ.find(x=>x[0]===t)||TYPES_OBJ[14]);
// icône d'un objet : emoji dans la version habituelle, icône de jeu de rôle dans la version Néo
const objI=x=>__NEO__?NEO.objIco(x,typeObj(x)):typeL(typeObj(x))[2];
function typeObj(x){if(x.type&&TYPES_OBJ.some(t=>t[0]===x.type))return x.type;const n=nrm(x.nom||"");
  {const c=cur();if(c&&n&&(c.attaques||[]).some(a=>a.kind==="arme"&&nrm(a.nom||"")&&(nrm(a.nom).includes(n)||n.includes(nrm(a.nom)))))return "arme"}
  if(/bouclier|ecu\b|pavois|rondache/.test(n))return "bouclier";
  if(/casque|heaume|couronne|diademe|chapeau|capuche|tiare|cornes/.test(n))return "tete";
  if(/amulette|pendentif|collier|talisman|medaillon|sablier|ruban|pierre de lune|relique/.test(n))return "cou";
  if(/anneau|bague|chevaliere/.test(n))return "anneau";
  if(/brassard|bracelet|bracer/.test(n))return "bras";
  if(/gant|gantelet|mitaine/.test(n))return "mains";
  if(/botte|chausse|soulier|sandale|bottine/.test(n))return "pieds";
  if(/jambiere|greve|pantalon|cuissard/.test(n))return "jambes";
  if(/ceinture|ceinturon/.test(n))return "ceinture";
  if(/cape|manteau|cap(e|uchon)|houppelande/.test(n))return "cape";
  if(/armure|cotte|plastron|cuirasse|harnois|brigandine|tunique|robe|veste|gambison|clibanion|demi-plate|chemise de mailles|ecailles/.test(n))return "torse";
  if(x.estArme||/epee|dague|baton|arc\b|lames?\b|nodachi|wakizashi|tanto|arbalete|hache|hachette|masse|lance|marteau|serpe|cimeterre|rapiere|fouet|fleau|coutille|hallebarde|pique|trident|gourdin|massue|fronde|javeline|morgenstern|faux|sabre|katana|crosse/.test(n))return "arme";
  if(/potion|fiole|elixir|philtre|onguent/.test(n))return "potion";
  if(/ration|pain|viande|fromage|fruit|biere|vin|repas|nourriture|^eau\b|\seau\b/.test(n))return "bouffe";
  if(x.cat==="Potions")return "potion";if(x.cat==="Bouffe")return "bouffe";return "divers"}
const SLOTS=[["tete","Casque","🪖",["tete"]],["cou","Pendentif","📿",["cou"]],["cape","Cape","🧥",["cape"]],["torse","Armure","🦺",["torse"]],["bras","Brassards","🦾",["bras"]],["mains","Gants","🧤",["mains"]],
  ["anneau1","Anneau 1","💍",["anneau"]],["anneau2","Anneau 2","💍",["anneau"]],["ceinture","Ceinture","🎗️",["ceinture"]],["jambes","Jambières","👖",["jambes"]],["pieds","Bottes","🥾",["pieds"]],["md","Main droite","🗡️",["arme"]],["mg","Main gauche","🛡️",["arme","bouclier"]]];
if(__NEO__)SLOTS.forEach(z=>{z[2]=NEO.slotIco(z)});
const INV_TABS=[["equipe","🧍 Équipement",null],["tout","🎒 Tout",null],["armes","⚔️ Armes",["arme","bouclier"]],["armures","🛡️ Armures",["tete","cape","torse","bras","mains","ceinture","jambes","pieds"]],["bijoux","💍 Bijoux",["cou","anneau"]],["potions","🧪 Potions",["potion"]],["autres","📦 Divers",["bouffe","divers"]]];
const equipDe=c=>c.equip||{};
const slotDe=(c,x)=>x&&x.id?Object.keys(equipDe(c)).find(k=>equipDe(c)[k]===x.id):null;
const objSlot=(c,k)=>{const id=equipDe(c)[k];return id?c.items.find(x=>x.id===id):null};
// équiper : l'objet prend l'emplacement, celui qui y était retourne dans le sac
function equiper(c,i,slot){const x=c.items[i];if(!x||!canEdit(c))return;if(!x.id)x.id=uid();c.equip=Object.assign({},c.equip||{});
  Object.keys(c.equip).forEach(k=>{if(c.equip[k]===x.id)delete c.equip[k]});const avant=objSlot(c,slot);c.equip[slot]=x.id;
  schedule(c);rerenderPane();toast("🧍 "+(x.nom||"Objet")+" équipé : "+SLOTS.find(s=>s[0]===slot)[1]+(avant?" (à la place de "+(avant.nom||"l'objet")+")":""))}
function desequiper(c,slot){if(!canEdit(c))return;c.equip=Object.assign({},c.equip||{});const x=objSlot(c,slot);delete c.equip[slot];schedule(c);rerenderPane();toast((x&&x.nom||"Objet")+" retiré")}
const slotsPour=x=>SLOTS.filter(s=>s[3].includes(typeObj(x)));
function choixEquip(c,i){const x=c.items[i];let L=slotsPour(x);const libreType=!L.length;if(libreType)L=SLOTS;
  if(L.length===1)return equiper(c,i,L[0][0]);
  const libre=L.find(s=>!equipDe(c)[s[0]]);
  const m=modal('<h2>Où l\'équiper ?</h2><div class="small mute" style="margin-bottom:8px">'+esc(x.nom||"Objet")+'</div>'+L.map(s=>{const o=objSlot(c,s[0]);return '<button class="btn" data-sl="'+s[0]+'" style="width:100%;margin-bottom:6px">'+s[2]+' '+s[1]+(o?' <span class="small mute">(remplace '+esc(o.nom||"objet")+')</span>':(libre&&libre[0]===s[0]?' <span class="small mute">(libre)</span>':''))+'</button>'}).join("")+'<div class="acts"><button class="btn" data-x>Annuler</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelectorAll("[data-sl]").forEach(b=>b.onclick=()=>{m.remove();if(libreType)x.type=SLOTS.find(z=>z[0]===b.dataset.sl)[3][0];equiper(c,i,b.dataset.sl)})}
// le bonhomme : emplacements autour d'une silhouette
function poupeeHTML(c){const ed=canEdit(c);
  const sil='<svg class="pp-sil" viewBox="0 0 100 220" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><circle cx="50" cy="22" r="14"/><path d="M38 40 Q50 46 62 40 L80 52 Q86 56 85 64 L82 110 M20 110 L17 64 Q16 56 22 52 L38 40"/><path d="M30 56 L30 118 Q50 124 70 118 L70 56"/><path d="M33 120 L30 168 L28 210 M67 120 L70 168 L72 210 M50 124 L50 166"/></g></svg>';
  return '<div class="poupee">'+sil+SLOTS.map(([k,l,ico])=>{const x=objSlot(c,k),i=x?c.items.indexOf(x):-1;
    return '<button class="pp-slot pp-'+k+(x?" plein":"")+'" data-ppslot="'+k+'"'+(x?' data-itemk="'+i+'"':'')+'>'+(x?(x.img?'<img src="'+x.img+'" alt="">':'<span class="pp-ico">'+objI(x)+'</span>')+'<span class="pp-nom">'+esc(x.nom||"Objet")+'</span>':'<span class="pp-ico vide">'+ico+'</span><span class="pp-lab">'+l+'</span>')+'</button>'}).join("")+'</div>'+
    (ed&&!Object.keys(equipDe(c)).length&&c.items.some(x=>/^equipe/.test(nrm(x.cat||""))&&slotsPour(x).length)?'<button class="btn" data-act="autoequip" style="width:100%;margin-top:10px">✨ Placer automatiquement mes objets « Équipé »</button>':'')+
    '<div class="hint" style="margin-top:8px">Touche une case vide pour choisir un objet, ou une case pleine pour le voir et le retirer. Équiper un objet remplace celui qui était posé (il retourne dans l\'inventaire).</div>'}
function choixSlot(c,k){const s=SLOTS.find(z=>z[0]===k),L=c.items.map((x,i)=>[x,i]).filter(([x])=>s[3].includes(typeObj(x))),A=c.items.map((x,i)=>[x,i]).filter(([x])=>!slotsPour(x).length);
  const m=modal('<h2>'+s[2]+' '+s[1]+'</h2>'+(L.length?'<div class="list">'+L.map(([x,i])=>{const ou=slotDe(c,x);return '<button class="bib" data-eq="'+i+'"><div class="row">'+(x.img?'<img class="it-img" src="'+x.img+'" alt="">':'<span style="font-size:22px">'+objI(x)+'</span>')+'<div style="flex:1;text-align:left"><b>'+esc(x.nom||"Objet")+'</b>'+(x.rarete?'<div class="small mute">'+esc(x.rarete)+'</div>':'')+(ou?'<div class="small mute">Déjà porté : '+SLOTS.find(z=>z[0]===ou)[1]+'</div>':'')+'</div></div></button>'}).join("")+'</div>':'<p class="small mute">Aucun objet de ce type dans l\'inventaire.</p>')+
    (A.length?'<div class="catt">Autres objets de l\'inventaire</div><div class="small mute" style="margin:-4px 0 6px">Objets sans emplacement reconnu : en choisir un le range dans ce type.</div><div class="list">'+A.map(([x,i])=>'<button class="bib" data-eq="'+i+'" data-retype="1"><div class="row">'+(x.img?'<img class="it-img" src="'+x.img+'" alt="">':'<span style="font-size:22px">'+objI(x)+'</span>')+'<div style="flex:1;text-align:left"><b>'+esc(x.nom||"Objet")+'</b><div class="small mute">'+typeL(typeObj(x))[1]+'</div></div></div></button>').join("")+'</div>':'')+
    '<div class="acts"><button class="btn" data-x>Fermer</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelectorAll("[data-eq]").forEach(b=>b.onclick=()=>{m.remove();if(b.dataset.retype)c.items[+b.dataset.eq].type=s[3][0];equiper(c,+b.dataset.eq,k)})}
// ---------- Particularités physiques : tatouage magique, cicatrice… avec stats passives ou capacité à activer ----------
const PART_ZONES=["Visage","Tête","Cou","Torse","Dos","Bras gauche","Bras droit","Mains","Jambes","Pieds","Tout le corps","Autre"];
const ABS6=[["for","Force"],["dex","Dextérité"],["con","Constitution"],["int","Intelligence"],["sag","Sagesse"],["cha","Charisme"]];
// [clé, libellé, groupe] — les valeurs « oui/non » valent 1 quand elles sont actives
const BONUS_STATS=[].concat(
  ABS6.map(([k,n])=>["car."+k,n,"Caractéristiques"]),
  ABS6.map(([k,n])=>["jds."+k,"Jet de sauvegarde "+n,"Jets de sauvegarde"]),
  [["res.physique","Défense physique (%)","Défense"],["res.magique","Défense magique (%)","Défense"],["ca","CA","Défense"],["pvmax","Points de vie max","Défense"],
   ["bouclier","Bouclier (points, à part des PV temporaires)","Bouclier"],["regenbouclier","Régénération du bouclier par tour (%)","Bouclier"]],
  RES.filter(([k])=>k!=="physique"&&k!=="magique").map(([k,n])=>["res."+k,"Résistance "+n+" (%)","Résistances élémentaires"]),
  [["dgtarme","Dégâts physiques des armes (+ nombre ou dé)","Dégâts"]],
  RES.filter(([k])=>k!=="physique"&&k!=="magique").map(([k,n])=>["dgt."+k,"Dégâts de "+n.toLowerCase()+" en plus (+ nombre ou dé)","Dégâts"]),
  [["dgtcrit","Coup critique : + 1 dé de base","Dégâts"],["explobonus","Chaque dé qui explose ajoute 1 dé non explosif","Dégâts"],["ignorearm","Ignore une part de l'armure physique (%)","Dégâts"],
   ["physmag","Les dégâts physiques deviennent magiques","Dégâts"],["avantage","Avantage aux attaques","Dégâts"],["soins","Soins reçus en plus (%) : potions, sorts","Soins"],["autre","Autre (texte libre)","Autre"]]);
const STAT_OUI=["dgtcrit","explobonus","physmag","avantage"],STAT_TXT=["dgtarme","autre"],STAT_DE=k=>k==="dgtarme"||k.startsWith("dgt.");
const bonusL=k=>(BONUS_STATS.find(b=>b[0]===k)||[k,k])[1];
// tous les bonus actifs : particularités passives + objets posés sur la silhouette
function bonusSrc(c){if(!c)return [];const L=[];(c.particu||[]).forEach(p=>{if(p.passif!==false)(p.bonus||[]).forEach(b=>L.push(Object.assign({src:p.nom||"Particularité"},b)))});
  Object.values(c.equip||{}).forEach(id=>{const x=(c.items||[]).find(y=>y.id===id);if(x)(x.bonus||[]).forEach(b=>L.push(Object.assign({src:x.nom||"Objet"},b)))});return L}
function bonusP(c,k){let t=0;bonusSrc(c).forEach(b=>{if(b.k===k)t+=STAT_OUI.includes(k)?1:num(b.v)});return t}
const bonusTxt=(c,k)=>bonusSrc(c).filter(b=>b.k===k&&String(b.v||"").trim()).map(b=>String(b.v).trim());
const carE=(c,k)=>num((c.car||{})[k])+bonusP(c,"car."+k);
const bonusLigne=b=>{const l=bonusL(b.k).replace(/ \(.*\)$/,"");if(STAT_OUI.includes(b.k))return l;if(b.k==="ignorearm")return "Ignore "+num(b.v)+" % de l'armure physique";if(b.k==="soins")return "+"+num(b.v)+" % de soins reçus";if(b.k==="regenbouclier")return "Bouclier : +"+num(b.v)+" % par tour";if(b.k==="bouclier")return "+"+num(b.v)+" de bouclier";if(b.k==="autre")return String(b.v||"");if(STAT_DE(b.k))return "+"+String(b.v||"").replace(/^\+/,"")+" "+l.replace(" en plus","");const v=num(b.v);return (v>0?"+":"")+v+(/%/.test(bonusL(b.k))?" %":"")+" "+l};
function bonusResume(c){const tot={},L=[];bonusSrc(c).forEach(b=>{if(STAT_OUI.includes(b.k)||STAT_TXT.includes(b.k)||STAT_DE(b.k)){const t=bonusLigne(b);if(t&&!L.includes(t))L.push(t)}else if(num(b.v))tot[b.k]=(tot[b.k]||0)+num(b.v)});
  return Object.entries(tot).map(([k,v])=>bonusLigne({k,v})).concat(L)}
function particuHTML(c){const ed=canEdit(c)&&!readOnly,L=c.particu||[],res=bonusResume(c);
  return '<div class="card"><h3>✦ Particularités physiques</h3><div class="hint" style="margin:-4px 0 8px">Tatouage magique, cicatrice, marque… <b>Passive</b> : ses stats comptent tout le temps (caracs, armure %, etc.). <b>À activer</b> : une capacité que tu déclenches, elle apparaît en carte dans le deck de combat.</div>'+
    (res.length?'<div class="pbonus">Bonus passifs en cours : <b>'+res.map(esc).join(" · ")+'</b></div>':'')+
    '<div class="list">'+L.map((p,i)=>'<div class="it part"><div class="grow">'+
      '<div class="row" style="gap:6px"><input placeholder="Nom (ex : Tatouage du corbeau)" data-k="particu.'+i+'.nom" value="'+esc(p.nom||"")+'" style="flex:2"><select data-k="particu.'+i+'.zone" style="flex:1">'+PART_ZONES.map(z=>'<option'+(p.zone===z?" selected":"")+'>'+z+'</option>').join("")+'</select></div>'+
      '<div class="seg" style="margin:6px 0"><button data-ptog="'+i+'" data-v="1" class="'+(p.passif!==false?"on":"")+'">✦ Passive</button><button data-ptog="'+i+'" data-v="0" class="'+(p.passif===false?"on":"")+'">⚡ À activer</button></div>'+
      '<textarea placeholder="Effet, apparence, histoire…" data-k="particu.'+i+'.desc">'+esc(p.desc||"")+'</textarea>'+
      statsEdit("particu."+i,p.bonus,ed,'data-pbonus="'+i+'"')+
      (p.passif===false?'<div class="small mute">Les stats d\'une particularité « à activer » ne comptent pas en permanence : elles sont rappelées sur sa carte.</div>':'')+
      '</div><button class="del" data-rm="particu.'+i+'">✕</button></div>').join("")+'</div>'+
    (ed?'<button class="btn add" data-act="addpart">+ Particularité</button>':'')+'</div>'}
function statsEdit(base,L,ed,addAttr){const grp=[...new Set(BONUS_STATS.map(x=>x[2]))];
  return '<div class="pstats">'+(L||[]).map((b,j)=>'<span class="pstat"><select data-k="'+base+'.bonus.'+j+'.k" data-rr>'+grp.map(g=>'<optgroup label="'+g+'">'+BONUS_STATS.filter(x=>x[2]===g).map(([k,l])=>'<option value="'+k+'"'+(b.k===k?" selected":"")+'>'+l+'</option>').join("")+'</optgroup>').join("")+'</select>'+
    (STAT_OUI.includes(b.k)?'<span class="small mute">actif</span>':STAT_TXT.includes(b.k)||STAT_DE(b.k)?'<input type="text" data-k="'+base+'.bonus.'+j+'.v" value="'+esc(String(b.v??""))+'" placeholder="'+(b.k==="autre"?"ex : vision dans le noir":"ex : 2 ou 1d6")+'" style="width:'+(b.k==="autre"?"150px":"70px")+'">':'<input type="number" inputmode="numeric" data-k="'+base+'.bonus.'+j+'.v" data-t="n" value="'+num(b.v)+'">')+
    '<button class="del" data-rm="'+base+'.bonus.'+j+'">✕</button></span>').join("")+(ed?'<button class="btn sm" '+addAttr+'>+ Stat</button>':'')+'</div>'}
function cartesParticu(c){return (c.particu||[]).filter(p=>p.nom).map(p=>{const act=p.passif===false,bl=(p.bonus||[]).map(bonusLigne).filter(Boolean);
  return {elem:act?"capa":"passif",medal:act?"⚡":"✦",flavor:p.desc||"",key:"part:"+p.nom,type:"capacite",typeL:"Particularité",nom:p.nom,icon:"✦",eco:act?ecoOf(p.desc||"","action"):"passif",
    sub:(p.zone||"Particularité")+(act?" · à activer":" · passive"),tags:bl,cost:"",empty:false,desc:(p.desc||"")+(bl.length?"\n\n"+(act?"Quand elle est activée : ":"Stats passives : ")+bl.join(", "):""),
    play:act?()=>{toast("✦ "+p.nom+" activée"+(bl.length?" : "+bl.join(", "):""))}:null}})}
function itemCarte(x,i){
  return {type:"objet",elem:x.cat==="Équipé magique"?"capa":"passif",medal:num(x.qty)>1?"×"+num(x.qty):"✦",flavor:x.legende||"",key:"obj:"+i,nom:x.nom||"Objet",icon:ICO_CAT[x.cat]||"🎒",eco:"passif",
    sub:x.rarete||typeL(typeObj(x))[1],tags:[typeL(typeObj(x))[2]+" "+typeL(typeObj(x))[1]].concat((()=>{const c=cur(),sl=c&&slotDe(c,x);return sl?["🧍 Porté : "+SLOTS.find(z=>z[0]===sl)[1]]:[]})()),cost:"",empty:false,img:x.img||"",carte:x.carte||"",typeL:"Objet",idx:i,
    desc:(x.legende?x.legende+"\n\n":"")+(x.note||"")};
}
// Grimoire : ajouter une bête aux formes d'un de mes persos (accord du MJ, sans limite de niveau)
function formeAjoutHTML(b){const L=persos().filter(c=>canEdit(c)&&clv(c,"Druide")>0);if(!L.length)return "";
  return '<div class="catt">Ajouter à mes formes sauvages</div><div class="small mute" style="margin:-4px 0 6px">Avec l\'accord du MJ : la forme sera toujours disponible pour ce perso, quel que soit son niveau.</div>'+
    L.map(c=>{const deja=(c.formesPerso||[]).some(x=>nrm(x.nom)===nrm(b.nom));return '<button class="btn" data-addforme="'+c.id+'" style="width:100%;margin-bottom:6px">'+(deja?"✓ Déjà dans les formes de ":"🐾 Ajouter à ")+esc(c.nom)+'</button>'}).join("")}
function objActsHTML(i){const c=cur();if(!c)return "";const x=c.items[i];if(!x)return "";const sl=slotDe(c,x),ed=canEdit(c)&&!readOnly;if(!ed)return sl?'<div class="small mute" style="margin-top:8px">🧍 Porté : '+SLOTS.find(z=>z[0]===sl)[1]+'</div>':"";
  return '<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">'+(sl?'<button class="btn" data-ouneq="'+sl+'" style="flex:1">Retirer ('+SLOTS.find(z=>z[0]===sl)[1]+')</button>':('<button class="btn pri" data-oeq="'+i+'" style="flex:1">🧍 Équiper</button>'))+
    '<button class="btn" data-ostats="'+i+'" style="flex:1">✏️ Stats et détails</button>'+
    '<select data-otype="'+i+'" style="flex:1" title="Type d\'objet">'+TYPES_OBJ.map(t=>'<option value="'+t[0]+'"'+(typeObj(x)===t[0]?" selected":"")+'>'+t[2]+' '+t[1]+'</option>').join("")+'</select></div>'}
function featModal(k){
  const m=modal('<div class="card4 bigc t-'+k.type+'">'+artHtml(k)+'<div class="ribbon"><div class="medal">'+esc(k.medal)+'</div><div class="ecoic e-'+k.eco+'">'+ECOI[k.eco]+'</div></div>'+
    '<div class="parch"><div class="ptitle'+longW(k.nom)+'">'+esc(k.nom)+'</div><div class="psub">'+esc(k.sub||"")+'</div>'+
    (k.tags.length?'<div class="ptags">'+k.tags.map(t=>'<span>'+esc(t)+'</span>').join("")+'</div>':'')+
    '<div class="pdesc">'+esc(k.desc).replace(/\n/g,"<br>")+'</div></div><div class="cfoot"><span>'+(k.typeL||TYPEL[k.type])+'</span><span>'+ECOL[k.eco]+'</span></div><i class="glare"></i></div>'+
    (k.bete&&!readOnly?formeAjoutHTML(k.bete):'')+(k.idx!==undefined?objActsHTML(k.idx):'')+
    '<div class="acts">'+(k.carte?'<button class="btn" data-orig>🖼️ Carte originale</button>':'')+'<button class="btn" data-x>Fermer</button></div>');
  m.querySelectorAll("[data-ostats]").forEach(b=>b.onclick=()=>{const c=cur(),i=+b.dataset.ostats,x=c&&c.items[i];if(!x)return;m.remove();
    state.invTab=(INV_TABS.find(t=>t[2]&&t[2].includes(typeObj(x)))||["tout"])[0];state.invView="liste";rerenderPane();
    setTimeout(()=>{const r=document.querySelector('[data-k="items.'+i+'.nom"]');if(r){const it=r.closest(".it");it.scrollIntoView({block:"center"});it.classList.add("flash")}},60)});
  m.querySelectorAll("[data-oeq]").forEach(b=>b.onclick=()=>{const c=cur();m.remove();choixEquip(c,+b.dataset.oeq)});
  m.querySelectorAll("[data-ouneq]").forEach(b=>b.onclick=()=>{const c=cur();m.remove();desequiper(c,b.dataset.ouneq)});
  m.querySelectorAll("[data-otype]").forEach(sel=>sel.onchange=()=>{const c=cur(),x=c&&c.items[+sel.dataset.otype];if(!x)return;x.type=sel.value;const sl=slotDe(c,x);if(sl&&!SLOTS.find(z=>z[0]===sl)[3].includes(x.type)){c.equip=Object.assign({},c.equip);delete c.equip[sl]}schedule(c);rerenderPane();toast("Type : "+typeL(x.type)[1])});
  m.querySelectorAll("[data-addforme]").forEach(bt=>bt.onclick=()=>{const c=S.persos.get(bt.dataset.addforme);if(!c||!canEdit(c))return;
    const b=Object.assign({},k.bete);delete b.perso;delete b.proprio;c.formesPerso=(c.formesPerso||[]).filter(x=>nrm(x.nom)!==nrm(b.nom));c.formesPerso.unshift(b);
    schedule(c);m.remove();toast("🐾 "+b.nom+" ajouté aux formes de "+c.nom+" (onglet 🐾 Formes en combat)")});
  m.classList.add("cardm");tiltBind(m);m.querySelector("[data-x]").onclick=()=>m.remove();
  const o=m.querySelector("[data-orig]");if(o)o.onclick=()=>{const v=modal('<img src="'+k.carte+'" alt="" style="width:100%;border-radius:10px;display:block"><div class="acts"><button class="btn" data-x>Fermer</button></div>');v.querySelector("[data-x]").onclick=()=>v.remove()};
}
// ---------- Cartes de capacités de classe (propres à chaque classe et sous-classe) ----------
// Les choix de création (sous-classe, amélioration…) et les listes de sorts ne font pas de carte
const CAP_SKIP=/^(sous-classe|amelioration de caracteristique|don epique|incantation|magie de pacte|style de combat|expertise$|maitrises? supplementaires?|maitrise d'arme|ordre (divin|primitif)|sorts (du|de|des|psioniques|psychiques)\b|druidique|jargon des voleurs|eleve de la guerre|outils d'|entrainement martial|infusions)/;
const CLA_ICO={Barbare:"🪓",Barde:"🎵",Clerc:"☀️",Druide:"🌿",Ensorceleur:"🔮",Guerrier:"⚔️",Magicien:"📜",Moine:"👊",Occultiste:"👁️",Paladin:"🛡️",Rôdeur:"🏹",Roublard:"🗡️",Artificier:"⚙️"};
// action de combat associée à une capacité (même code que les boutons « Capacités de classe »)
function capPlayV(cl,nom){const n=nrm(nom);
  if(n==="rage")return "rage";if(n==="second souffle")return "souffle";if(n==="fougue")return "fougue";if(n==="imposition des mains")return "mains";
  if(n==="conduit divin"&&cl==="Clerc")return "etincelle";if(n==="inspiration bardique")return "inspi";if(n==="ennemi jure")return "marque";
  if(n==="discipline du moine")return "moine";if(n==="forme sauvage")return "forme";
  if(/attaque sournoise|chatiment du paladin|frappe etourdissante|frappes? (benies|radiantes)|fureur elementaire/.test(n))return "atk";return ""}
function capCarte(cl,f,c){
  const [niv,nom,txt,sous]=f,v=c?capPlayV(cl,nom):"";
  let eco=ecoOf(txt,v&&v!=="atk"?"bonus":"passif");if(v==="rage"||v==="forme"||v==="souffle")eco="bonus";if(v==="fougue")eco="libre";
  const actif=eco!=="passif";
  const resN=c&&actif&&ressourcesClasse(cl,20,c).map(r=>r.nom).find(r=>nrm(nom).includes(nrm(r.split(" (")[0]))||nrm(txt).includes(nrm(r.split(" (")[0])));
  const r=resN&&ress(c,resN);
  return {elem:actif?"capa":"passif",medal:r?String(num(r.act)):String(niv),flavor:txt.slice(0,110),key:"cls:"+cl+":"+nom,type:"capacite",typeL:sous?"Sous-classe":"Classe",nom,icon:CLA_ICO[cl]||"🌀",eco,
    sub:cl+(sous?" · "+sous:"")+" · niv. "+niv,tags:[r?r.nom+" : "+num(r.act)+"/"+num(r.max):""].filter(Boolean),cost:"",empty:!!(r&&num(r.act)<=0&&v!=="atk"),desc:txt,
    play:!c||!actif?null:()=>{
      if(v==="atk")return attackModal(c,"list");
      if(v==="moine"){const m=modal('<h2>👊 Discipline du moine</h2><div class="cla-btns" style="margin-top:10px"><button class="btn" data-v="deluge">Déluge de coups</button><button class="btn" data-v="patience">Défense patiente</button><button class="btn" data-v="pasvent">Pas du vent</button></div><div class="acts"><button class="btn" data-x>Annuler</button></div>');
        m.querySelector("[data-x]").onclick=()=>m.remove();m.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{m.remove();claAct(c,b.dataset.v)});return}
      if(v)return claAct(c,v);
      if(r){if(!depense(c,r.nom))return;schedule(c)}
      toast((CLA_ICO[cl]||"🌀")+" "+nom+(r?" · "+r.nom+" : "+r.act+" restant":""));rerenderPane()}};
}
function cartesClasse(c,fusion){
  const L=[],dons=new Map((c.dons||[]).map(d=>[nrm(d.nom),d]));
  (c.classes||[]).forEach(x=>{if(!CLASSES_2024[x.nom]||!num(x.niv))return;const par={};
    capacitesClasse(x.nom,x.niv,x.sous).acquises.forEach(f=>{if(!CAP_SKIP.test(nrm(f[1])))par[f[1]]=f});
    Object.values(par).forEach(f=>{const d=dons.get(nrm(f[1]));
      if(d){if(!capPlayV(x.nom,f[1]))return;if(fusion)fusion.add(nrm(d.nom));f=[f[0],f[1],d.desc||f[2],f[3]]}// texte de la table, carte jouable
      L.push(capCarte(x.nom,f,c))})});
  return L;
}
// Formes sauvages en cartes : une par bête accessible, ou « Reprendre forme » une fois transformé
function carteForme(b,R,c){const ok=!R||formeOk(b,R);
  return {bete:b,grp:"forme",elem:"capa",medal:b.perso?"★":fpTxt(b.fp),flavor:b.traits||"",key:"forme:"+b.nom,type:"capacite",typeL:"Forme sauvage",nom:b.nom,icon:b.ico||"🐾",eco:"bonus",
    sub:(b.perso?"Forme de "+(c?c.nom:b.proprio||"perso"):"FP "+fpTxt(b.fp))+" · CA "+(c?caForme(c,b,R):b.ca)+" · "+b.vit,tags:[b.maison?"🏠 Règle maison : accord du MJ":"",b.pvNiv?"PV : niveau × "+b.pvNiv:"",b.res?"Armure "+(b.res.physique||0)+" % phys. · "+(b.res.magique||0)+" % mag.":"","FOR "+b.for+" · DEX "+b.dex+" · CON "+b.con].filter(Boolean),cost:c?"1 Forme sauvage":"",
    empty:c&&(!ress(c,"Forme sauvage")||num(ress(c,"Forme sauvage").act)<=0),
    desc:"Vitesse : "+b.vit+"\n"+(b.traits?b.traits+"\n":"")+"\n"+b.atk.map(a=>"• "+a.n+" : "+(a.d?a.d+" "+a.t:a.f?a.f+" "+a.t:"pas de dégâts")+(a.e?". "+a.e:"")).join("\n")+(R&&!ok?"\n\n🔒 Pas encore accessible à ton niveau.":""),
    play:!c?null:()=>{if(b.maison)return confirmBox("L'Ours-hibou est une règle maison : le MJ est d'accord ?",()=>transformer(c,b),"Oui, je me transforme");transformer(c,b)}}}
function cartesFormes(c){
  if(clv(c,"Druide")<2)return [];const R=regleForme(c);
  if(c.forme)return [{grp:"forme",elem:"capa",medal:"↺",flavor:"",key:"forme:__fin",type:"capacite",typeL:"Forme sauvage",nom:"Reprendre forme",icon:"🌿",eco:"bonus",sub:"Tu es : "+c.forme.nom,tags:[],cost:"",desc:"Action bonus : tu quittes ta forme sauvage et retrouves tes caractéristiques, ta CA, ta vitesse et tes attaques.",play:()=>finForme(c)}];
  return betesDe(c).filter(b=>formeOk(b,R)).map(b=>carteForme(b,R,c));
}
function deckCards(c){
  const cards=[];const used=new Set();
  c.sorts.forEach((s,i)=>{
    const ai=c.attaques.findIndex(a=>isStruct(a)&&a.nom&&nrm(a.nom).startsWith(nrm(s.nom)));if(ai>=0)used.add(ai);
    const a=ai>=0?c.attaques[ai]:null;const dmg=a&&a.des&&a.des[0];
    cards.push({elem:dmg?dmg.type:"arcane",medal:num(s.niv)?String(num(s.niv)):"T",flavor:(s.note||"").split("\n").pop().slice(0,110),key:"sort:"+s.nom,type:"sort",nom:s.nom,icon:dmg?(TYPICON[dmg.type]||"✨"):"✨",eco:ecoOf(s.note,"action"),
      sub:(num(s.niv)?"Niveau "+num(s.niv):"Tour de magie")+(dmg?" · "+(a.des||[]).map(d=>d.n+" "+(d.type||"")).join(" + "):""),
      tags:[s.conc?"Concentration":"",a&&a.jetAttaque?"Jet d'attaque":"",(a&&a.degats||"").match(/JdS \w+ DD \d+/)?(a.degats.match(/JdS \w+ DD \d+/)[0]):""].filter(Boolean),
      cost:num(s.niv)?"Emplacement niv "+num(s.niv)+"+":"Gratuit",desc:s.note||"",play:()=>castSpell(c,i,()=>{if(ai>=0)attackModal(c,"dice",ai)})})});
  c.attaques.forEach((a,i)=>{if(!isStruct(a)||used.has(i))return;const r=a.cout&&c.ressources.find(x=>x.nom===a.cout);const dmg=a.des&&a.des[0];
    cards.push({elem:dmg?dmg.type:"tranchant",medal:a.carac&&atkRoll(a)?sg(atkHit(c,a)):(dmg?dmg.n:"-"),flavor:a.degats||"",key:"atk:"+a.nom,type:atkKind(a)==="sort"?"sort":"attaque",nom:a.nom,icon:atkKind(a)==="arme"?"⚔️":(dmg&&TYPICON[dmg.type])||"🌀",
      eco:atkKind(a)==="arme"?"action":ecoOf(a.degats,"action"),sub:(a.des||[]).map(d=>d.n+" "+(d.type||"")).join(" + ")+(a.carac&&atkRoll(a)?" · "+sg(atkHit(c,a))+" toucher":""),
      tags:[a.main?MAINS[a.main]:""].filter(Boolean),cost:r?r.nom+" : "+num(r.act)+"/"+num(r.max):"",empty:r&&num(r.act)<=0,desc:a.degats||"",play:()=>attackModal(c,"dice",i)})});
  c.dons.forEach((d,i)=>{const e=ecoOf(d.desc,"passif");const r=e!=="passif"?linkRes(c,d.nom):null;
    cards.push({elem:e==="passif"?"passif":"capa",medal:r?String(num(r.act)):(e==="passif"?"∞":"•"),flavor:(d.desc||"").slice(0,110),key:"cap:"+d.nom,type:"capacite",nom:d.nom,icon:e==="passif"?"🛡️":"🌀",eco:e,sub:r?r.nom+" : "+num(r.act)+"/"+num(r.max):(e==="passif"?"Effet permanent":""),
      tags:[],cost:r?"1 utilisation":"",empty:r&&num(r.act)<=0,desc:d.desc||"",play:e==="passif"?null:()=>{if(r){if(num(r.act)<=0){toast("Plus d'utilisation pour "+r.nom);return}r.act=num(r.act)-1;schedule(c)}toast(d.nom+" utilisé"+(r?" ("+r.act+" restant)":""));rerenderPane()}})});
  if(c.forme)cards.forEach(k=>{if(k.key.startsWith("atk:"))k.grp="forme"});
  const fus=new Set(),cc=cartesClasse(c,fus);
  if(fus.size)for(let i=cards.length-1;i>=0;i--)if(cards[i].key.startsWith("cap:")&&fus.has(nrm(cards[i].key.slice(4))))cards.splice(i,1);
  cards.push(...cc,...cartesFormes(c),...cartesParticu(c));
  if(RC().intervention!==false)cards.push({elem:"capa",medal:"↺",flavor:"",key:"cap:__intervention",type:"capacite",nom:"Intervention",icon:"🛡️",eco:"reac",sub:"Règle de la table",tags:[],cost:"",desc:"Réaction : quand une attaque (projectile, mêlée ou sort) cible un allié juste à côté de toi, tu utilises la moitié de ton déplacement encore disponible pour t'interposer. Le MJ décide du jet et des conséquences.",play:()=>{toast("Intervention : préviens le MJ, il décide du jet");rerenderPane()}});
  return cards;
}
const ECOI={action:"⚔",bonus:"✦",reac:"↺",passif:"◈",libre:"•"};
const TYPEL={attaque:"Attaque",sort:"Sort",capacite:"Capacité"};
// Illustrations fournies par les joueurs (perso | début du nom de carte | type)
const CARD_IMGS=[
  {p:"seiko",n:"kuroi ventus",t:"attaque",src:"img/seiko/kuroi-ventus.jpg",fx:"kuroi",col:"#7fb4ff",face:"50% 22%"},
  {p:"seiko",n:"fracassement",src:"img/seiko/fracassement.jpg",fx:"fracas",col:"#b48cff",face:"80% 20%"},
  {p:"seiko",n:"echo",src:"img/seiko/echo.jpg",fx:"echo",col:"#b48cff",face:"70% 18%",ghost:1},
  {p:"seiko",n:"manifestation",src:"img/seiko/echo.jpg",fx:"echo",col:"#b48cff",face:"70% 18%",ghost:1},
  {p:"seiko",n:"convocation d'elementaire",src:"img/seiko/elementaire.jpg",fx:"elem",col:"#9ff5ff",face:"50% 25%"},
  {p:"seiko",n:"elementaire de foudre",src:"img/seiko/elementaire.jpg",fx:"elem",col:"#9ff5ff",face:"50% 25%"},
  {p:"seiko",n:"kuroi ventus",t:"capacite",src:"img/seiko/tokidome.jpg",fx:"tokidome",col:"#a88bff",face:"40% 30%"},
  {p:"seiko",n:"tempete necrotique",src:"img/seiko/tempete.jpg",fx:"tempete",col:"#7dffc0",face:"45% 28%"},
  {p:"seiko",n:"eclair",src:"img/seiko/eclair.jpg",fx:"eclair",col:"#7fb4ff",face:"35% 30%"},
  {p:"seiko",n:"fougue",src:"img/seiko/fougue.jpg",fx:"fougue",col:"#ffa23a",face:"40% 25%"},
  {p:"seiko",n:"decharge occulte",src:"img/seiko/decharge.jpg",fx:"decharge",col:"#ff3b4a",face:"45% 20%"},
  {p:"seiko",n:"ruine",src:"img/seiko/ruine.jpg",fx:"ruine",col:"#6dff7a",face:"52% 22%"},
  // sans « p » : l'image vaut pour tous les persos qui ont ce sort
  {n:"bouffee de poison",src:"img/sorts/bouffee-de-poison.jpg",fx:"poison",col:"#9dff3a",face:"30% 50%"},
  {n:"aspersion acide",src:"img/sorts/aspersion-acide.jpg",fx:"acide",col:"#d4ff3a",face:"45% 50%"},
  {n:"illusion mineure",src:"img/sorts/illusion-mineure.jpg",fx:"imineure",col:"#9a7bff",face:"55% 45%"},
  {n:"lumieres dansantes",src:"img/sorts/lumieres-dansantes.jpg",fx:"ldansantes",col:"#c07bff",face:"50% 50%"},
  {n:"lumiere",ex:1,src:"img/sorts/lumiere.jpg",fx:"lumiere",col:"#7fb4ff",face:"62% 45%"},
  {n:"armure du mage",src:"img/sorts/armure-du-mage.jpg",fx:"armure",col:"#6fb8ff",face:"50% 40%"},
  {n:"bouclier",ex:1,t:"sort",src:"img/sorts/bouclier.jpg",fx:"bouclier",col:"#8f8bff",face:"50% 45%"},
  {n:"enchevetrement",src:"img/sorts/enchevetrement.jpg",fx:"enchev",col:"#9be35a",face:"55% 45%"},
  {n:"resistance",ex:1,src:"img/sorts/resistance.jpg",fx:"resist",col:"#ffc45a",face:"50% 40%"},
  {n:"charme-personne",src:"img/sorts/charme-personne.jpg",fx:"charme",col:"#ff5ad0",face:"50% 45%"},
  {n:"grande foulee",src:"img/sorts/grande-foulee.jpg",fx:"gfoulee",col:"#5ab8ff",face:"60% 40%"},
  {n:"deguisement",src:"img/sorts/deguisement.jpg",fx:"deguis",col:"#b45aff",face:"50% 35%"},
  {n:"feuille morte",src:"img/sorts/feuille-morte.jpg",fx:"fmorte",col:"#ffa23a",face:"50% 45%"},
  {n:"fou rire",src:"img/sorts/fou-rire.jpg",fx:"fourire",col:"#ff5ad8",face:"55% 35%"},
  {n:"mot de guerison",ex:1,src:"img/sorts/mot-de-guerison.jpg",fx:"motgue",col:"#8aff5a",face:"55% 50%"},
  {n:"vague tonnante",src:"img/sorts/vague-tonnante.jpg",fx:"vague",col:"#8fd4ff",face:"55% 40%"},
  {n:"soins",ex:1,src:"img/sorts/soins.jpg",fx:"soins",col:"#8aff5a",face:"45% 45%"},
  {n:"sommeil",src:"img/sorts/sommeil.jpg",fx:"sommeil",col:"#9a7bff",face:"50% 50%"},
  {n:"invisibilite",ex:1,src:"img/sorts/invisibilite.jpg",fx:"invis",col:"#c8d8ff",face:"45% 35%"},
  {n:"alarme",src:"img/sorts/alarme.jpg",fx:"alarme",col:"#ff4a5a",face:"50% 50%"},
  {n:"projectile magique",src:"img/sorts/projectile-magique.jpg",fx:"projmag",col:"#5a8cff",face:"55% 45%"},
  {n:"mains brulantes",src:"img/sorts/mains-brulantes.jpg",fx:"mainsbr",col:"#ff8a3a",face:"55% 50%"},
  {n:"nappe de brouillard",src:"img/sorts/nappe-de-brouillard.jpg",fx:"brouill",col:"#dfe8f5",face:"50% 50%"},
  {n:"desintegration",src:"img/sorts/desintegration.jpg",fx:"desint",col:"#b45aff",face:"50% 50%"},
  {n:"rayon de soleil",src:"img/sorts/rayon-de-soleil.jpg",fx:"rsoleil",col:"#ffd24a",face:"50% 45%"},
  {n:"globe d",src:"img/sorts/globe-invulnerabilite.jpg",fx:"globe",col:"#ffd86a",face:"50% 40%"},
  {n:"chaine d",src:"img/sorts/chaine-eclairs.jpg",fx:"chaine",col:"#7fa8ff",face:"45% 45%"},
  {n:"cercle de mort",src:"img/sorts/cercle-de-mort.jpg",fx:"cmort",col:"#b45aff",face:"50% 50%"},
  {n:"creation ou destruction d'eau",ex:1,src:"img/sorts/creation-destruction-eau.jpg",fx:"wisp",col:"#7fd0ff",face:"40% 45%"},
  {n:"amitie avec les animaux",ex:1,src:"img/sorts/amitie-animaux.jpg",fx:"mote",col:"#9be27a",face:"50% 45%"},
  {n:"reparation",ex:1,src:"img/sorts/reparation.jpg",fx:"rune",col:"#ffc45a",face:"50% 40%"},
  {n:"stabilisation",ex:1,src:"img/sorts/stabilisation.jpg",fx:"ray",col:"#fff2c0",face:"50% 55%"},
  {n:"appel de familier",ex:1,src:"img/sorts/appel-familier.jpg",fx:"rune",col:"#c48cff",face:"60% 35%"},
  {n:"baies nourricieres",ex:1,src:"img/sorts/baies-nourricieres.jpg",fx:"mote",col:"#e05aa8",face:"40% 55%"},
  {n:"communication avec les animaux",ex:1,src:"img/sorts/communication-animaux.jpg",fx:"ripple",col:"#ffd86a",face:"50% 35%"},
  {n:"thaumaturgie",ex:1,src:"img/sorts/thaumaturgie.jpg",fx:"ripple",col:"#9ab8ff",face:"50% 30%"},
  {n:"prestidigitation",ex:1,src:"img/sorts/prestidigitation.jpg",fx:"couleurs",col:"#ff8af0",face:"58% 60%"},
  {n:"message",ex:1,src:"img/sorts/message.jpg",fx:"ripple",col:"#7fd0ff",face:"60% 40%"},
  {n:"main du mage",ex:1,src:"img/sorts/main-du-mage.jpg",fx:"wisp",col:"#8fe0ff",face:"45% 35%"},
  {n:"crosse des druides",ex:1,src:"img/sorts/crosse-druides.jpg",fx:"mote",col:"#9be27a",face:"50% 45%"},
  {n:"coup au but",ex:1,src:"img/sorts/coup-au-but.jpg",fx:"ripple",col:"#ff4a4a",face:"60% 40%"},
  {n:"rayon tracant",ex:1,src:"img/sorts/rayon-tracant.jpg",fx:"ray",col:"#cfeaff",face:"60% 45%"},
  {n:"repli expeditif",ex:1,src:"img/sorts/repli-expeditif.jpg",fx:"wisp",col:"#e8d5b0",face:"62% 45%"},
  {n:"agrandissement/rapetissement",ex:1,src:"img/sorts/agrandissement.jpg",fx:"ripple",col:"#ff9a6a",face:"40% 40%"},
  {n:"aide",ex:1,src:"img/sorts/aide.jpg",fx:"ray",col:"#ffd86a",face:"50% 35%"},
  {n:"amelioration de caracteristique",ex:1,src:"img/sorts/amelioration-caracteristique.jpg",fx:"rune",col:"#8fd0ff",face:"50% 40%"},
  {n:"apaisement des emotions",ex:1,src:"img/sorts/apaisement-emotions.jpg",fx:"ripple",col:"#a8d8ff",face:"50% 30%"},
  {n:"appel de destrier",ex:1,src:"img/sorts/appel-destrier.jpg",fx:"mote",col:"#cfefff",face:"55% 40%"},
  {n:"arme magique",ex:1,src:"img/sorts/arme-magique.jpg",fx:"bolt",col:"#6cb6ff",face:"55% 45%"},
  {n:"arme spirituelle",ex:1,src:"img/sorts/arme-spirituelle.jpg",fx:"bolt",col:"#bfe8ff",face:"45% 40%"},
  {n:"augure",ex:1,src:"img/sorts/augure.jpg",fx:"wisp",col:"#d8c8ff",face:"45% 35%"},
  {n:"aura magique de l’arcaniste",ex:1,src:"img/sorts/aura-arcaniste.jpg",fx:"rune",col:"#7fc8ff",face:"50% 35%"},
  {n:"bouche magique",ex:1,src:"img/sorts/bouche-magique.jpg",fx:"ripple",col:"#e8f4ff",face:"50% 50%"},
  {n:"bourrasque",ex:1,src:"img/sorts/bourrasque.jpg",fx:"wisp",col:"#e0f0e8",face:"45% 45%"},
  {n:"cecite/surdite",ex:1,src:"img/sorts/cecite-surdite.jpg",fx:"wisp",col:"#c8a8ff",face:"40% 35%"},
  {n:"gardien de la foi",ex:1,src:"img/sorts/gardien-foi.jpg",fx:"ray",col:"#ffe08a",face:"40% 35%"},
  {n:"invisibilite supreme",ex:1,src:"img/sorts/invisibilite-supreme.jpg",fx:"wisp",col:"#bcd8ff",face:"50% 35%"},
  {n:"mur de feu",ex:1,src:"img/sorts/mur-de-feu.jpg",fx:"ember",col:"#ff8a2a",face:"40% 50%"},
  {n:"mur de pierre",ex:1,src:"img/sorts/mur-de-pierre.jpg",fx:"mote",col:"#d8c8a8",face:"35% 50%"},
  {n:"animation des objets",ex:1,src:"img/sorts/animation-objets.jpg",fx:"rune",col:"#ffd27a",face:"45% 45%"},
  {n:"apparence trompeuse",ex:1,src:"img/sorts/apparence-trompeuse.jpg",fx:"wisp",col:"#b8d8ff",face:"50% 35%"},
  {n:"brume mortelle",ex:1,src:"img/sorts/brume-mortelle.jpg",fx:"wisp",col:"#9be27a",face:"50% 45%"},
  {n:"cercle de teleportation",ex:1,src:"img/sorts/cercle-teleportation.jpg",fx:"ward",col:"#e0c8ff",face:"50% 50%"},
  {n:"colonne de flamme",ex:1,src:"img/sorts/colonne-flamme.jpg",fx:"ember",col:"#ffb04a",face:"50% 40%"},
  {n:"communion",ex:1,src:"img/sorts/communion.jpg",fx:"ray",col:"#ffe08a",face:"50% 40%"},
  {n:"communion avec la nature",ex:1,src:"img/sorts/communion-nature.jpg",fx:"mote",col:"#9be27a",face:"50% 40%"},
  {n:"cone de froid",ex:1,src:"img/sorts/cone-de-froid.jpg",fx:"snow",col:"#bfe8ff",face:"40% 40%"},
  {n:"contact avec les plans",ex:1,src:"img/sorts/contact-plans.jpg",fx:"rune",col:"#c48cff",face:"55% 40%"},
  {n:"contagion",ex:1,src:"img/sorts/contagion.jpg",fx:"wisp",col:"#9be27a",face:"40% 40%"},
  {n:"coquille antivie",ex:1,src:"img/sorts/coquille-antivie.jpg",fx:"ward",col:"#9fe8ff",face:"50% 45%"},
  {n:"creation",ex:1,src:"img/sorts/creation.jpg",fx:"ray",col:"#fff2c0",face:"50% 45%"},
  {n:"invocation d'elementaire",ex:1,src:"img/sorts/invocation-elementaire.jpg",fx:"rune",col:"#7fd0ff",face:"50% 45%"},
  {n:"fleau d’insectes",ex:1,src:"img/sorts/fleau-insectes.jpg",fx:"mote",col:"#d8b080",face:"60% 50%"},
  {n:"rayon de ivre",ex:1,src:"img/sorts/rayon-de-ivre.jpg",fx:"couleurs",col:"#ffd34d",face:"70% 45%"},
  {n:"appel de la foudre",ex:1,src:"img/sorts/appel-foudre.jpg",fx:"bolt",col:"#bfe8ff",face:"55% 40%"},
  {n:"animation des morts",ex:1,src:"img/sorts/animation-morts.jpg",fx:"wisp",col:"#7bd88f",face:"50% 40%"},
  {n:"antidetection",ex:1,src:"img/sorts/antidetection.jpg",fx:"ward",col:"#cfe4ff",face:"30% 35%"},
  {n:"caresse du vampire",ex:1,src:"img/sorts/caresse-vampire.jpg",fx:"wisp",col:"#ff4a6a",face:"35% 35%"},
  {n:"cercle magique",ex:1,src:"img/sorts/cercle-magique.jpg",fx:"ward",col:"#ffd86a",face:"50% 45%"},
  {n:"clairvoyance",ex:1,src:"img/sorts/clairvoyance.jpg",fx:"ripple",col:"#cfe4ff",face:"55% 45%"},
  {n:"clignotement",ex:1,src:"img/sorts/clignotement.jpg",fx:"wisp",col:"#9fe8ff",face:"60% 40%"},
  {n:"communication a distance",ex:1,src:"img/sorts/communication-distance.jpg",fx:"bolt",col:"#9fe8ff",face:"50% 45%"},
  {n:"bannissement",ex:1,src:"img/sorts/bannissement.jpg",fx:"ray",col:"#ffe08a",face:"45% 45%"},
  {n:"bouclier de feu",ex:1,src:"img/sorts/bouclier-de-feu.jpg",fx:"ember",col:"#ff8a2a",face:"50% 40%"},
  {n:"barriere de lames",ex:1,src:"img/sorts/barriere-lames.jpg",fx:"blade",col:"#e0e8f0",face:"50% 50%"},
  {n:"allie planaire",ex:1,src:"img/sorts/allie-planaire.jpg",fx:"ember",col:"#ffb04a",face:"50% 35%"},
  {n:"mur de glace",ex:1,src:"img/sorts/mur-de-glace.jpg",fx:"snow",col:"#bfe8ff",face:"40% 45%"},
  {n:"teleportation",ex:1,src:"img/sorts/teleportation.jpg",fx:"ray",col:"#d8ffc0",face:"50% 50%"},
  {n:"nuee de meteores",ex:1,src:"img/sorts/nuee-meteores.jpg",fx:"ember",col:"#ff8a2a",face:"50% 45%"},
  {n:"druidisme",ex:1,src:"img/sorts/druidisme.jpg",fx:"mote",col:"#9be27a",face:"55% 30%"},
  {n:"assistance",ex:1,src:"img/sorts/assistance.jpg",fx:"ray",col:"#ffd86a",face:"50% 40%"},
  {n:"marque du chasseur",ex:1,src:"img/sorts/marque-chasseur.jpg",fx:"rune",col:"#6fffd2",face:"45% 45%"},
  {n:"sanctuaire",ex:1,src:"img/sorts/sanctuaire.jpg",fx:"ward",col:"#ffd86a",face:"50% 45%"},
  {n:"detection de la magie",ex:1,src:"img/sorts/detection-magie.jpg",fx:"rune",col:"#b48cff",face:"55% 40%"},
  {n:"blessure",ex:1,src:"img/sorts/blessure.jpg",fx:"wisp",col:"#ff3b3b",face:"60% 40%"},
  {n:"bouclier de la foi",ex:1,src:"img/sorts/bouclier-foi.jpg",fx:"ward",col:"#ffd86a",face:"50% 35%"},
  {n:"detection du mal et du bien",ex:1,src:"img/sorts/detection-mal-bien.jpg",fx:"ray",col:"#e7c2ff",face:"50% 35%"},
  {n:"detection du poison et des maladies",ex:1,src:"img/sorts/detection-poison.jpg",fx:"wisp",col:"#7bd88f",face:"50% 45%"},
  {n:"faveur divine",ex:1,src:"img/sorts/faveur-divine.jpg",fx:"ray",col:"#ffd86a",face:"50% 40%"},
  {n:"disque flottant",ex:1,src:"img/sorts/disque-flottant.jpg",fx:"ward",col:"#7fd0ff",face:"50% 60%"},
  {n:"couleurs dansantes",ex:1,src:"img/sorts/couleurs-dansantes.jpg",fx:"couleurs",col:"#ff8af0",face:"50% 40%"},
  {n:"benediction",ex:1,src:"img/sorts/benediction.jpg",fx:"bened",col:"#7fe8ff",face:"50% 50%"},
  {n:"comprehension des langues",ex:1,src:"img/sorts/comprehension-langues.jpg",fx:"langues",col:"#ffffff",face:"50% 46%"},
  {n:"boule de feu",ex:1,src:"img/sorts/boule-de-feu.jpg",fx:"bfeu",col:"#ff7a2a",face:"50% 50%"},
  {n:"flamme sacree",src:"img/sorts/flamme-sacree.jpg",fx:"fsacree",col:"#ffc45a",face:"55% 50%"},
  {n:"contact glacial",src:"img/sorts/contact-glacial.jpg",fx:"cglacial",col:"#bfe6ff",face:"55% 55%"},
  {n:"poigne electrique",src:"img/sorts/poigne-electrique.jpg",fx:"poigne",col:"#7fa8ff",face:"55% 55%"},
  {n:"trait de feu",src:"img/sorts/trait-de-feu.jpg",fx:"tfeu",col:"#ff8a3a",face:"45% 50%"},
  {n:"rayon de givre",src:"img/sorts/rayon-de-givre.jpg",fx:"rgivre",col:"#bfe6ff",face:"55% 50%"},
  {n:"flammes",src:"img/sorts/flammes.jpg",fx:"flammes",col:"#ffa23a",face:"50% 40%"},
  {n:"moquerie cruelle",src:"img/seiko/moquerie.jpg",fx:"moquerie",col:"#8a3fd0",face:"50% 45%"},
  {p:"seiko",n:"hantise",src:"img/seiko/hantise.jpg",fx:"hantise",col:"#ffffff",face:"68% 40%",ghost:"m"},
  {p:"seiko",n:"assassin imaginaire",src:"img/seiko/assassin.jpg",fx:"assassin",col:"#e4ebf5",face:"48% 50%",ghost:"m"},
  {p:"seiko",n:"creation de nourriture",src:"img/seiko/festin.jpg",fx:"festin",col:"#bfe6ff",face:"50% 55%"},
  {p:"seiko",n:"force fantasmagorique",src:"img/seiko/illusion.jpg",fx:"illusion",col:"#ff4a3a",face:"57% 28%",ghost:1},
  {p:"seiko",n:"illusion fantasmagorique",src:"img/seiko/illusion.jpg",fx:"illusion",col:"#ff4a3a",face:"57% 28%",ghost:1}];
const longW=t=>{t=String(t||"").replace(/\//g,"/ ");return (t.length>30||t.split(/\s+/).some(w=>w.length>14))?" lw xl":(t.length>20||t.split(/\s+/).some(w=>w.length>10))?" lw":""};
function cardImg(k){if(k.img)return {src:k.img,fx:"objet"};const c=S.persos.get(state._deckC)||{};const pn=nrm(c.nom),kn=nrm(k.nom);return CARD_IMGS.find(f=>(!f.p||f.p===pn)&&(f.ex?kn===f.n:kn.startsWith(f.n))&&(!f.t||f.t===k.type))||null}
function artHtml(k){const im=cardImg(k);return '<div class="art el-'+nrm(k.elem).replace(/[^a-z]/g,"")+(im?' hasimg':'')+'">'+
  (im?'<div class="aw aw-'+im.fx+'"><img class="artimg" src="'+im.src+'" alt="" loading="lazy">'+(im.ghost?'<img class="artimg ghost'+(im.ghost==="m"?" gm":"")+'" src="'+im.src+'" alt="" loading="lazy">':'')+cardFx(k,im)+'</div>':sceneSVG(k)+cardFx(k,null))+'<div class="artico mini">'+k.icon+'</div></div>'}
function cardHtml(k,small,n,calm,attr){const fav=(state._favs||[]).includes(k.key);const pl=!calm&&state.played[k.key];
  return '<button class="card4 t-'+k.type+(small?" sm":"")+(pl?" played":"")+(k.empty?" empty":"")+'" style="--n:'+(n||0)+';--sd:-'+(((n||0)*1.37)%7).toFixed(2)+'s" '+(attr||'data-act="cardopen" data-key="'+esc(k.key)+'"')+'>'+
    artHtml(k)+'<div class="ribbon"><div class="medal">'+esc(k.medal)+'</div><div class="ecoic e-'+k.eco+'" title="'+ECOL[k.eco]+'">'+ECOI[k.eco]+'</div></div>'+
    (fav?'<div class="favst">★</div>':'')+
    '<div class="parch"><div class="ptitle'+longW(k.nom)+'">'+esc(k.nom).replace(/\//g,"/<wbr>")+'</div><div class="psub">'+esc(k.sub||ECOL[k.eco])+'</div></div>'+
    '<div class="cfoot"><span>'+(k.typeL||TYPEL[k.type])+'</span><span>'+ECOL[k.eco]+'</span></div>'+(pl?'<div class="c3pl">Jouée</div>':'')+'</button>'}
const nonPrep=(c,k)=>{if(!k.key.startsWith("sort:")||k.medal==="T")return false;const s=c.sorts.find(x=>x.nom===k.key.slice(5));return !(s&&s.prep)};
const deckCombat=c=>deckCards(c).filter(k=>!nonPrep(c,k));
function deckHtml(c){
  const cards=deckCombat(c);state._favs=c.favs||[];state._deck=cards;state._deckC=c.id;
  const favs=cards.filter(k=>state._favs.includes(k.key));
  // onglets : les formes sauvages ont le leur, les capacités de classe le leur, les sorts = préparés seulement
  const g=k=>k.grp||k.type,trans=!!c.forme;
  if(state.deckF==="forme"&&!cards.some(k=>k.grp==="forme"))state.deckF="tout";
  const F=state.deckF;const list=cards.filter(k=>F==="tout"?(g(k)!=="forme"||trans):F==="dispo"?(k.eco!=="passif"&&!state.played[k.key]&&!k.empty&&(g(k)!=="forme"||trans)):g(k)===F);
  const cnt=t=>cards.filter(k=>g(k)===t).length,nbNP=c.sorts.filter(s=>num(s.niv)&&!s.prep).length;
  state._dealt=state._dealt||{};const dk=c.id+":"+F;const deal=state._dealt[dk]?"":" deal";state._dealt[dk]=1;
  return '<div class="catt">🃏 Ma main (favoris)</div>'+(favs.length?'<div class="hand'+deal+'">'+favs.map((k,i)=>cardHtml(k,false,i)).join("")+'</div>':'<div class="small mute">Touche une carte puis ☆ pour l\'épingler ici : tu la retrouveras tout de suite au round 1.</div>')+
    '<div class="catt">Mon deck</div>'+fxBtn()+'<div class="seg deckseg">'+[["tout","Tout"],["attaque","<i class=kic></i> "+cnt("attaque")],["sort","✨ "+cnt("sort")],["capacite","🌀 "+cnt("capacite")]].concat(cnt("forme")?[["forme",(trans?"🐾 Forme":"🐾 Formes")+" "+cnt("forme")]]:[]).concat([["dispo","Dispo"]]).map(([k,l])=>'<button data-act="deckf" data-f="'+k+'" class="'+(F===k?"on":"")+'">'+l+'</button>').join("")+'</div>'+
    (trans&&F!=="forme"&&F!=="tout"?'<div class="hint">🐾 Tu es en forme sauvage ('+esc(c.forme.nom)+') : tes attaques de bête sont dans l\'onglet 🐾 Forme.</div>':'')+
    ((F==="sort"||F==="tout")&&nbNP?'<div class="hint">'+nbNP+' sort'+(nbNP>1?"s":"")+' non préparé'+(nbNP>1?"s":"")+' caché'+(nbNP>1?"s":"")+' : prépare-les dans l\'onglet ✨ Sorts de ta fiche pour les avoir en combat.</div>':'')+
    '<div class="deck'+deal+'">'+list.map((k,i)=>cardHtml(k,true,i)).join("")+'</div>';
}
// Fluidité : les animations des cartes se mettent en pause pendant le défilement, et peuvent être coupées
let fxOff=false;try{fxOff=localStorage.getItem("fj_fx")==="0"}catch(e){}
document.body.classList.toggle("nofx",fxOff);
const fxBtn=()=>'<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm fxtog" data-act="fxtog">'+(fxOff?"✨ Animations : non":"✨ Animations : oui")+'</button>'+sndBtn()+'</div>';
{let st=null;window.addEventListener("scroll",()=>{if(!st)document.body.classList.add("scrolling");clearTimeout(st);st=setTimeout(()=>{st=null;document.body.classList.remove("scrolling")},220)},{passive:true})}
// Biblio : les mêmes entrées en cartes ou en liste
const bibView=()=>{if(!state.bibView){try{state.bibView=localStorage.getItem("fj_bibview")||"cartes"}catch(e){state.bibView="cartes"}}return state.bibView};
function bibCards(list,t){
  const mine=[...S.persos.values()].find(p=>p.ownerId===myId);state._deckC=mine?mine.id:null;state._favs=[];
  return fxBtn()+'<div class="deck bibdeck">'+list.map((b,i)=>{
    let k;
    if(t==="sort"){const dt=b.dmg&&b.dmg.type;const dn=b.dmg?(b.dmg.perso?b.dmg.perso[1]:b.dmg.slots&&b.dmg.slots[Object.keys(b.dmg.slots)[0]]):"";
      k={elem:dt||"arcane",medal:num(b.niv)?String(num(b.niv)):"T",key:"bib:"+b.id,type:"sort",nom:b.nom||"Sans nom",icon:dt?(TYPICON[dt]||"✨"):"✨",eco:ecoOf(b.temps||"","action"),
        sub:(num(b.niv)?"Niveau "+num(b.niv):"Tour de magie")+(dn?" · "+dn+" "+dt:"")+(b.conc?" · C":"")+(b.srd?"":" · Groupe")}}
    else k={elem:"passif",medal:(b.rarete||"•").trim().charAt(0).toUpperCase()||"•",key:"bib:"+b.id,type:"capacite",typeL:"Objet",nom:b.nom||"Sans nom",icon:"🗡️",eco:"passif",sub:[b.typeObj,b.rarete,b.harmo?"Harmonisation":""].filter(Boolean).join(" · ")};
    return cardHtml(k,true,i,true,'data-bib="'+esc(b.id)+'"')}).join("")+'</div>'}
// Onglet Sorts : affichage en liste (pour modifier) ou en cartes
const sortView=()=>{if(!state.sortView){try{state.sortView=localStorage.getItem("fj_sortview")||"cartes"}catch(e){state.sortView="cartes"}}return state.sortView};
const sortViewSeg=()=>'<div class="seg">'+[["cartes","🃏 Cartes"],["liste","📋 Liste"]].map(([k,l])=>'<button data-act="sortview" data-v="'+k+'" class="'+(sortView()===k?"on":"")+'">'+l+'</button>').join("")+'</div>';
function sortCards(c){
  const cards=deckCards(c);state._favs=c.favs||[];state._deck=cards;state._deckC=c.id;
  const sorts=cards.filter(k=>k.key.startsWith("sort:"));
  if(!sorts.length)return '<div class="small mute">Aucun sort pour l\'instant. Passe en liste pour en ajouter.</div>';
  const niv=k=>k.medal==="T"?0:num(k.medal);const levels=[...new Set(sorts.map(niv))].sort((a,b)=>a-b);
  state._dealt=state._dealt||{};const dk="sv:"+c.id;const deal=state._dealt[dk]?"":" deal";state._dealt[dk]=1;let n=0;
  // sorts préparés : barre de choix par niveau, cartes non préparées en retrait (les tours de magie sont toujours prêts)
  const sIdx=k=>c.sorts.findIndex(x=>x.nom===k.key.slice(5)),si=k=>c.sorts[sIdx(k)]||{};
  return fxBtn()+levels.map(L=>{const ks=sorts.filter(k=>niv(k)===L),np=ks.filter(k=>si(k).prep).length;
    return '<div class="catt">'+(L?"Niveau "+L+' <span class="prep-cpt">· '+np+' préparé'+(np>1?"s":"")+' sur '+ks.length+'</span>':"Tours de magie <span class=\"prep-cpt\">· toujours prêts</span>")+'</div>'+
      (L&&canEdit(c)?'<div class="prep-bar">'+ks.map(k=>{const i=sIdx(k),on=!!si(k).prep;return '<button class="pchip'+(on?" on":"")+'" data-act="sprep" data-i="'+i+'">'+(on?"✓ ":"○ ")+esc(si(k).nom||k.nom)+'</button>'}).join("")+'</div>':'')+
      '<div class="deck'+deal+'">'+ks.map(k=>{const h=cardHtml(k,true,n++,true);return L&&!si(k).prep?h.replace('class="card4 ','class="card4 nonprep '):h}).join("")+'</div>'}).join("")+
    '<div class="hint" style="margin-top:10px">✓ = sort préparé pour aujourd\'hui : touche son nom pour le préparer ou non (les cartes non préparées sont grisées). Touche une carte pour l\'ouvrir, la lancer ou l\'épingler. Pour ajouter un sort, passe en liste.</div>';
}
const canReact=k=>k.eco==="reac"||/reaction/.test(nrm(k.desc));
function cardModal(c,key){
  const k=(state._deck||deckCards(c)).find(x=>x.key===key);if(!k)return;const fav=(c.favs||[]).includes(key);
  const m=modal('<div class="card4 bigc t-'+k.type+'">'+artHtml(k)+'<div class="ribbon"><div class="medal">'+esc(k.medal)+'</div><div class="ecoic e-'+k.eco+'">'+ECOI[k.eco]+'</div></div>'+
    '<div class="parch"><div class="ptitle'+longW(k.nom)+'">'+esc(k.nom).replace(/\//g,"/<wbr>")+'</div><div class="psub">'+esc(k.sub||"")+'</div>'+
    (k.tags.length||k.cost?'<div class="ptags">'+k.tags.concat(k.cost?["Coût : "+k.cost]:[]).map(t=>'<span>'+esc(t)+'</span>').join("")+'</div>':'')+
    '<div class="pdesc">'+(esc(k.desc)||'<i>Pas de description.</i>').replace(/\n/g,"<br>")+'</div></div>'+
    '<div class="cfoot"><span>'+(k.typeL||TYPEL[k.type])+'</span><span>'+ECOL[k.eco]+'</span></div><i class="glare"></i></div>'+
    '<div class="acts"><button class="btn" data-fav>'+(fav?"★ Retirer de ma main":"☆ Mettre dans ma main")+'</button><button class="btn" data-x>Fermer</button>'+(k.play&&!readOnly?'<button class="btn pri" data-play'+(k.empty?" disabled":"")+'>'+(k.empty?"Épuisée":"Jouer")+'</button>':'')+'</div>');
  m.querySelector(".acts").insertAdjacentHTML("beforebegin",'<div class="sndline"><span>🔊 '+esc(sndLabel(soundOf(c,k)))+'</span><button class="btn sm" data-sndp>▶</button>'+(canEdit(c)?'<button class="btn sm" data-sndc>🎙️ Changer le son</button>':'')+'</div>');
  m.querySelector("[data-sndp]").onclick=()=>playSnd(soundOf(c,k),true);
  const sc=m.querySelector("[data-sndc]");if(sc)sc.onclick=()=>{m.remove();soundPicker(c,k)};
  const rmOk=canEdit(c)&&!readOnly&&key!=="cap:__intervention"&&!/^(cls|forme):/.test(key);
  if(rmOk)m.querySelector(".acts").insertAdjacentHTML("afterend",'<button class="btn bad" data-rmcard style="width:100%;margin-top:8px">🗑️ Retirer cette carte de la fiche</button>');
  const rc=m.querySelector("[data-rmcard]");if(rc)rc.onclick=()=>{m.remove();confirmBox("Retirer « "+k.nom+" » de la fiche de "+c.nom+" ?",()=>{
    const nm=key.slice(key.indexOf(":")+1);
    if(key.startsWith("sort:")){c.sorts=c.sorts.filter(x=>x.nom!==nm);c.attaques=c.attaques.filter(a=>!(isStruct(a)&&a.nom&&nrm(a.nom).startsWith(nrm(nm))))}
    else if(key.startsWith("atk:"))c.attaques=c.attaques.filter(a=>!(isStruct(a)&&a.nom===nm));
    else if(key.startsWith("cap:"))c.dons=c.dons.filter(d=>d.nom!==nm);
    c.favs=(c.favs||[]).filter(x=>x!==key);schedule(c);rerenderPane();toast("« "+k.nom+" » retiré de la fiche")},"Retirer")};
  m.classList.add("cardm");tiltBind(m);
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelector("[data-fav]").onclick=()=>{c.favs=c.favs||[];if(fav)c.favs=c.favs.filter(x=>x!==key);else c.favs.push(key);schedule(c);m.remove();rerenderPane()};
  const p=m.querySelector("[data-play]");if(p)p.onclick=()=>{m.remove();castFx(c,k,()=>{state.played[key]=true;if(state.cbFoe&&canReact(k))state.eco.reac=true;else{if(k.eco==="action"&&k.type!=="attaque")state.eco.action=true;if(k.eco==="bonus")state.eco.bonus=true;if(k.eco==="reac")state.eco.reac=true}k.play();rerenderPane()})};
}

// ---------- Combat ----------
const FULLC=["Barde","Clerc","Druide","Ensorceleur","Magicien"],HALFC=["Paladin","Rôdeur"];
const SLOTTBL={1:[2],2:[3],3:[4,2],4:[4,3],5:[4,3,2],6:[4,3,3],7:[4,3,3,1],8:[4,3,3,2],9:[4,3,3,3,1],10:[4,3,3,3,2],11:[4,3,3,3,2,1],12:[4,3,3,3,2,1],13:[4,3,3,3,2,1,1],14:[4,3,3,3,2,1,1],15:[4,3,3,3,2,1,1,1],16:[4,3,3,3,2,1,1,1],17:[4,3,3,3,2,1,1,1,1],18:[4,3,3,3,3,1,1,1,1],19:[4,3,3,3,3,2,1,1,1],20:[4,3,3,3,3,2,2,1,1]};
const PACTN=[0,1,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,4],PACTL=[0,1,1,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5,5,5];
// Emplacements selon les règles D&D 5e (multiclasse comprise)
function calcSlots(c){
  const cls=c.classes.filter(x=>x.nom);
  const third=x=>["Guerrier","Roublard"].includes(x.nom)&&/occulte|arcanique|eldritch|trickster/i.test(x.sous||"");
  const casters=cls.filter(x=>FULLC.includes(x.nom)||HALFC.includes(x.nom)||x.nom==="Artificier"||third(x));
  const multi=casters.length>1;let lvl=0;
  casters.forEach(x=>{const n=num(x.niv);
    if(FULLC.includes(x.nom))lvl+=n;
    else if(x.nom==="Artificier")lvl+=Math.ceil(n/2);
    else if(HALFC.includes(x.nom))lvl+=Math.ceil(n/2);
    else lvl+=multi?Math.floor(n/3):(n>=3?Math.ceil(n/3):0)});
  const slots=SLOTTBL[Math.min(20,lvl)]||[];
  const w=cls.find(x=>x.nom==="Occultiste");let pacte=null;
  if(w){const n=clamp(num(w.niv),0,20);pacte={niv:PACTL[n],max:PACTN[n]}}
  return {slots,pacte,lvl};
}
function slotText(r){const p=[];if(r.slots.length)p.push(r.slots.map((n,i)=>n+" × niv "+(i+1)).join(", "));if(r.pacte)p.push("pacte : "+r.pacte.max+" × niv "+r.pacte.niv);return p.join(" ; ")||"aucun emplacement (classe sans sorts)"}
function applySlots(c){const r=calcSlots(c);c.slots=c.slots.map((s,i)=>{const m=r.slots[i]||0;return{max:m,used:Math.min(num(s.used),m)}});if(r.pacte)c.pacte={niv:r.pacte.niv,max:r.pacte.max,used:Math.min(num(c.pacte.used),r.pacte.max)};return r}

const ECO=[["action","Action"],["bonus","Action bonus"],["reac","Réaction"],["mouv","Mouvement"]];
state.eco={};state.sopen={};let lastTour=null;
function lignesTriees(cb){return Object.entries(cb.lignes||{}).map(([id,l])=>Object.assign({id},l)).sort((a,b)=>{const ai=a.init===""||a.init==null?-999:num(a.init),bi=b.init===""||b.init==null?-999:num(b.init);return bi-ai||String(a.nom).localeCompare(b.nom)})}
function cbUpdate(fields){const k="groupe/combat";lsSave();if(!remote)return;enqueue(k,()=>fs.updateDoc(ref("groupe","combat"),fields))}
const cbTimers={};
function combatPane(){
  const cb=G.combat||GDEF().combat;
  const mine=persos().filter(c=>c.ownerId===myId&&!c.retire);
  if(!state.cbPerso||!S.persos.get(state.cbPerso)||S.persos.get(state.cbPerso).ownerId!==myId)state.cbPerso=(mine[0]||{}).id||"";
  let h="";
  if(!cb.actif){state.cbFoe=false;
    h+='<div class="card"><h3>Combat</h3><p class="small mute" style="margin-top:0">Lance un combat pour suivre l\'initiative de tout le groupe en direct. Chaque joueur entre son initiative (ou lance le dé), le MJ ajoute les monstres.</p>'+(readOnly?'':'<button class="btn pri" data-act="cbstart" style="width:100%;padding:12px"><i class=kic></i> Lancer un combat</button>')+'</div>';
  }else{
    const L=lignesTriees(cb);
    h+='<div class="card"><div class="row"><h3 style="flex:1;margin:0">Round '+num(cb.round||1)+'</h3><button class="btn sm" data-act="cbend">Terminer le combat</button></div><div class="ini">'+
      L.map(l=>{const on=l.id===cb.tour;const p=l.persoId&&S.persos.get(l.persoId);const ed=!readOnly&&(!l.persoId||canEdit(p));const foe=!p&&l.camp!=="allie";const mineL=!l.by||l.by===myId;const dead=!p&&num(l.pvmax)>0&&num(l.pv)<=0;
        return '<div class="inil'+(on?' on':'')+(foe?' foe':'')+(dead?' dead':'')+'"><span class="arrow">'+(on?'▶':'')+'</span>'+(p?avatar(p,30):'<div class="av" style="width:30px;height:30px;font-size:14px">'+(foe?'👹':'🧑')+'</div>')+
        '<div class="grow"><b>'+esc(l.nom||"?")+'</b>'+(__NEO__&&(p||(num(l.pvmax)&&!(l.cache&&!mineL)))?'<div class="nhp"><i style="width:'+(100*clamp((p?num(p.pv.act):num(l.pv))/Math.max(1,p?num(p.pv.max):num(l.pvmax)),0,1)).toFixed(0)+'%"></i></div>':'')+(p?'<div class="small mute">PV '+p.pv.act+'/'+p.pv.max+' · '+defTxt(p)+(p.etats.length?' · <span style="color:var(--warn)">'+esc(p.etats.join(", "))+'</span>':'')+'</div>':
          (l.cache&&!mineL?'<div class="small mute row" style="gap:6px">'+(dead?'<span style="color:var(--bad)">💀 Vaincu</span>':'PV <b class="qq">???</b>')+(readOnly||dead?'':'<button class="chip" data-act="cbdmg" data-line="'+l.id+'">− Dégâts</button>')+'</div>':
          '<div class="small mute row" style="gap:4px">PV <input class="mini-in" type="number" data-cpv="'+l.id+'" value="'+num(l.pv)+'"> / <input class="mini-in" type="number" data-cpvmax="'+l.id+'" value="'+num(l.pvmax)+'">'+(l.cache?' <span title="Les autres voient ???">🙈</span>':'')+(readOnly?'':'<button class="chip" data-act="cbdmg" data-line="'+l.id+'">−</button>')+'</div>'))+'</div>'+
        (p&&p.ownerId&&p.ownerId!==myId&&estMJ()?'<button class="ico msg-sec" data-act="msgsecret" data-u="'+esc(p.ownerId)+'" data-nom="'+esc(p.nom||"")+'" title="Message secret">✉️</button>':'')+
        '<input class="ini-in" type="number" inputmode="numeric" placeholder="Init" data-cinit="'+l.id+'" value="'+(l.init===""||l.init==null?"":l.init)+'" '+(ed?"":"disabled")+'>'+
        (p&&ed?'<button class="ico" data-act="cbroll" data-line="'+l.id+'" title="Lancer 1d20 + initiative">🎲</button>':'')+
        (!l.persoId&&!readOnly?'<button class="del" data-act="cbdel" data-line="'+l.id+'">✕</button>':'')+'</div>'}).join("")+'</div>'+
      (readOnly?'':'<div class="row" style="margin-top:10px"><button class="btn" data-act="cbaddpnj" style="flex:1">+ Ennemi / PNJ</button><button class="btn pri" data-act="cbnext" style="flex:1">Tour suivant ▶</button></div>')+'</div>';
    if(__NEO__&&state.cbPerso)h+='<div class="nactions">'+[["combat","Attaquer",NEO.I.Swords,"#ff5a4f"],["sorts","Sorts",NEO.I.Sparkles,"#4ea8ff"],["inv","Objets",NEO.I.Backpack,"#3fd6a0"],["des","Dés",NEO.I.Dices,"#E2B866"]].map(([t,l,i,col])=>'<button data-act="neogo" data-v="'+t+'" style="--k:'+col+'">'+NEO.ico(i)+'<span>'+l+'</span></button>').join("")+'</div>';
    // Remise à zéro des actions quand c'est mon tour
    const tl=(cb.lignes||{})[cb.tour];state.cbFoe=!!(tl&&!tl.persoId&&tl.camp!=="allie");state.cbFoeNom=tl?tl.nom:"";
    if(cb.tour!==lastTour){if(tl&&tl.persoId===state.cbPerso){state.eco={};state.turnLog=[];state.played={}}lastTour=cb.tour}
  }
  if(!mine.length)h+='<div class="card"><p class="small mute" style="margin:0">Ouvre ta fiche et touche « C\'est mon perso » pour avoir ton panneau de combat ici.</p></div>';
  else{const c=S.persos.get(state.cbPerso);state.cur=c.id;
    if(mine.length>1)h+='<div class="seg">'+mine.map(m=>'<button data-act="cbperso" data-id="'+m.id+'" class="'+(m.id===c.id?"on":"")+'">'+esc(m.nom)+'</button>').join("")+'</div>';
    if(cb.actif&&state.cbFoe){const rc=deckCombat(c).filter(canReact);state._deck=state._deck||deckCards(c);
      h+='<div class="card reacbox'+(state.eco.reac?' used':'')+'"><div class="row"><h3 style="flex:1;margin:0">↺ '+(state.eco.reac?'Réaction utilisée':'Réaction disponible')+'</h3><span class="small mute">Tour de '+esc(state.cbFoeNom||"l'ennemi")+'</span></div>'+
        (state.eco.reac?'<p class="small mute" style="margin:6px 0 0">Elle revient au début de ton prochain tour.</p>':'<div class="deck" style="margin-top:8px">'+rc.map((k,i)=>cardHtml(k,true,i,true)).join("")+'</div>')+'</div>'}
    h+=combatSheet(c)}
  return h;
}
function combatSheet(c){
  const r=calcSlots(c);const noSlots=!c.slots.some(s=>num(s.max))&&!num(c.pacte.max);const canCalc=r.slots.length||r.pacte;
  const slotRows=c.slots.map((s,i)=>num(s.max)?'<div class="slot"><b>Niv '+(i+1)+'</b><span class="small mute">'+Math.max(0,num(s.max)-num(s.used))+' / '+num(s.max)+'</span><div class="pips">'+Array.from({length:num(s.max)},(_,j)=>'<button class="pip vio '+(s.used>j?"on":"")+'" data-slot="'+i+'" data-v="'+(j+1)+'"></button>').join("")+'</div></div>':'').join("")+
    (num(c.pacte.max)?'<div class="slot"><b>Pacte</b><span class="small mute">niv '+num(c.pacte.niv)+' · '+Math.max(0,num(c.pacte.max)-num(c.pacte.used))+' / '+num(c.pacte.max)+'</span><div class="pips">'+Array.from({length:num(c.pacte.max)},(_,j)=>'<button class="pip vio '+(c.pacte.used>j?"on":"")+'" data-pacte="'+(j+1)+'"></button>').join("")+'</div></div>':'');
  const lv={};c.sorts.forEach((s,i)=>{(lv[num(s.niv)]=lv[num(s.niv)]||[]).push([s,i])});
  const sortsHtml=Object.keys(lv).sort((a,b)=>a-b).map(n=>'<div class="catt">'+(+n?"Niveau "+n:"Tours de magie")+'</div>'+lv[n].map(([s,i])=>
    '<div class="sp"><div class="row"><button class="lnk3" data-act="sexp" data-i="'+i+'">'+esc(s.nom||"Sort")+(s.conc?' <span class="tag">C</span>':'')+'</button><button class="btn sm pri" data-act="cast" data-i="'+i+'">Lancer</button></div>'+
    (state.sopen[i]&&s.note?'<div class="small desc2">'+esc(s.note)+'</div>':'')+'</div>').join("")).join("");
  return '<div class="card" style="border-left:5px solid '+c.couleur+'"><div class="row">'+avatar(c,40)+'<div class="grow" style="min-width:0"><b class="lnk2">'+esc(c.nom)+'</b><div class="small mute">'+esc(classLine(c))+'</div></div><button class="btn sm" data-open="'+c.id+'">Fiche</button></div>'+
    '<div class="bar" style="height:26px;margin-top:12px"><i data-d="pvbar"></i><i data-d="tmpbar" style="background:var(--blue);opacity:.7"></i><div class="t" data-d="pvtxt"></div></div>'+
    dmgBoxHTML(c)+
    '<div class="row small" style="margin-top:8px;gap:6px"><span class="mute">PV temp.</span><div class="counter"><button data-inc="pv.temp" data-v="-1" data-min="0">−</button><input type="number" data-k="pv.temp" data-t="n" value="'+num(c.pv.temp)+'"><button data-inc="pv.temp" data-v="1">+</button></div></div>'+
    (c.pv.act===0?'<div class="ds"><b>À terre : jets contre la mort</b><div class="row" style="justify-content:space-between;margin-top:6px"><span class="small">Succès</span><div class="pips">'+[1,2,3].map(i=>'<button class="pip '+(c.dsSucc>=i?"on":"")+'" data-pip="dsSucc" data-v="'+i+'"></button>').join("")+'</div><span class="small">Échecs</span><div class="pips">'+[1,2,3].map(i=>'<button class="pip bad '+(c.dsEch>=i?"on":"")+'" data-pip="dsEch" data-v="'+i+'"></button>').join("")+'</div></div></div>':'')+
    '<div class="stats4">'+defCell(c)+'<div><small>Init</small><b data-d="init"></b></div><div><small>Perc. pass.</small><b data-d="pp"></b></div><div><small>DD sorts</small><b data-d="dd"></b></div></div>'+
    '<div class="catt">Ce tour-ci</div><div class="eco">'+ECO.map(([k,l])=>'<button class="chip ecob '+(state.eco[k]?"used":"")+'" data-act="eco" data-e="'+k+'">'+(state.eco[k]?"✓ ":"")+l+'</button>').join("")+'<button class="chip" data-act="ecoreset" title="Nouveau tour">↺</button></div>'+
    deckHtml(c)+'<div class="catt">Attaques et dégâts</div>'+atkCalc(c)+
    (c.ressources.length?'<div class="catt">Charges et ressources</div>'+c.ressources.map((x,i)=>'<div class="row res2"><span class="grow small">'+esc(x.nom)+'</span><div class="counter"><button data-inc="ressources.'+i+'.act" data-v="-1" data-min="0">−</button><input type="number" data-k="ressources.'+i+'.act" data-t="n" value="'+num(x.act)+'"><button data-inc="ressources.'+i+'.act" data-v="1">+</button></div><span class="small mute">/ '+num(x.max)+'</span></div>').join(""):'')+
    '<div class="catt">Emplacements de sorts</div>'+(slotRows||'<div class="small mute">Aucun emplacement renseigné.</div>')+
    (canCalc&&(noSlots||state.showCalc)?'<button class="btn add" data-act="slotcalc">✨ Calculer mes emplacements (règles D&D) : '+esc(slotText(r))+'</button>':'')+
    '<div class="catt">États</div><div class="chips">'+ETATS.map(e=>'<button class="chip '+(c.etats.includes(e)?"on":"")+'" data-etat="'+e+'">'+e+'</button>').join("")+'</div>'+
    '<details class="don rules"><summary>📜 Règles de la table</summary><div class="small">'+REGLAGES.map(([k,t,sub,opts,ex])=>'<div style="margin:6px 0"><b>'+t+'</b> : '+(k==="crit"?"chaque joueur choisit sa règle dans la fenêtre d'attaque. "+esc(c.nom)+" : "+CRITS[critDe(c)]+".":ex[String(RC()[k])]||"")+'</div>').join("")+Object.values((G.regles&&G.regles.items)||{}).sort((a,b)=>num(a.ord)-num(b.ord)).map(r=>'<div style="margin:6px 0"><b>'+esc(r.titre)+'</b> : '+esc(r.texte).replace(/\n/g,"<br>")+'</div>').join("")+'</div></details>'+
    '<button class="btn" data-act="short" style="width:100%;margin-top:14px">☕ Repos court</button></div>';
}
function castSpell(c,i,after){
  const s=c.sorts[i];if(!s)return;const n=num(s.niv);
  const done=lbl=>{if(s.conc&&!c.etats.includes("Concentration"))c.etats.push("Concentration");schedule(c);rerenderPane();toast(s.nom+" lancé"+(lbl?" ("+lbl+")":""));if(after)setTimeout(after,250)};
  if(n===0)return done("");
  const opts=[];c.slots.forEach((sl,j)=>{if(j+1>=n&&num(sl.used)<num(sl.max))opts.push(["s"+j,"Emplacement niv "+(j+1)+" ("+(num(sl.max)-num(sl.used))+" restant)"])});
  if(num(c.pacte.max)&&num(c.pacte.niv)>=n&&num(c.pacte.used)<num(c.pacte.max))opts.unshift(["p","Emplacement de pacte niv "+num(c.pacte.niv)+" ("+(num(c.pacte.max)-num(c.pacte.used))+" restant)"]);
  const m=modal('<h2>'+esc(s.nom)+'</h2>'+(s.note?'<p class="small">'+esc(s.note)+'</p>':'')+(opts.length?'<div class="grid">'+opts.map(o=>'<button class="btn" data-o="'+o[0]+'">'+o[1]+'</button>').join("")+'</div>':'<p class="small" style="color:var(--bad)">Plus d\'emplacement disponible pour ce niveau.</p>')+
    '<div class="acts"><button class="btn" data-free>Sans emplacement</button><button class="btn" data-x>Annuler</button></div>');
  m.querySelector("[data-x]").onclick=()=>m.remove();
  m.querySelector("[data-free]").onclick=()=>{m.remove();done("gratuit")};
  m.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(o==="p"){c.pacte.used=num(c.pacte.used)+1;m.remove();done("pacte")}else{const j=+o.slice(1);c.slots[j].used=num(c.slots[j].used)+1;m.remove();done("niv "+(j+1))}});
}
function combatAct(a,d){
  const cb=G.combat||GDEF().combat;
  if(a==="cbstart"){swordsAnim(true);sfx("combat");const lignes={};persos().filter(p=>!p.retire).forEach(p=>{lignes["p"+p.id]={nom:p.nom,init:"",persoId:p.id}});G.combat={actif:true,round:1,tour:"",lignes};save("groupe","combat",true);rerenderPane();return true}
  if(a==="cbend")return confirmBox("Terminer le combat ? L'ordre d'initiative sera effacé.",()=>{G.combat={actif:false,round:1,tour:"",lignes:{}};save("groupe","combat",true);state.eco={};rerenderPane()},"Terminer"),true;
  if(a==="cbnext"){const L=lignesTriees(cb);if(!L.length)return true;const i=L.findIndex(l=>l.id===cb.tour);let tour,round=num(cb.round||1);
    if(i<0)tour=L[0].id;else if(i>=L.length-1){tour=L[0].id;round++}else tour=L[i+1].id;
    G.combat.tour=tour;G.combat.round=round;cbUpdate({tour,round});{const nl=cb.lignes[tour];sfx(nl&&!nl.persoId&&nl.camp!=="allie"?"ennemi":"tour")}rerenderPane();return true}
  if(a==="cbaddpnj"){const m=modal('<h2>Ajouter un ennemi / PNJ</h2><div class="grid"><div><label class="f">Nom</label><input id="pn" placeholder="Gobelin 1"></div><div class="grid g2"><div><label class="f">Initiative</label><input id="pi" type="number" inputmode="numeric"></div><div><label class="f">PV (facultatif)</label><input id="pp" type="number" inputmode="numeric"></div></div><div class="grid g2"><div><label class="f">Nombre</label><input id="pq" type="number" value="1" min="1" max="20"></div><div><label class="f">Camp</label><select id="pc"><option value="ennemi">Ennemi</option><option value="allie">Allié / PNJ</option></select></div></div><label class="row" style="gap:8px;font-size:14px"><input type="checkbox" id="ph" '+(RC().pvCaches?"checked":"")+' style="width:auto"> PV cachés : les autres joueurs voient « ??? »</label></div><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>Ajouter</button></div>');
    m.querySelector("[data-x]").onclick=()=>m.remove();
    m.querySelector("[data-ok]").onclick=()=>{const nom=m.querySelector("#pn").value.trim()||"Monstre",init=m.querySelector("#pi").value,pv=num(m.querySelector("#pp").value),qn=clamp(num(m.querySelector("#pq").value)||1,1,20),camp=m.querySelector("#pc").value,cache=m.querySelector("#ph").checked;const f={};
      for(let k=0;k<qn;k++){const id="m"+uid();const l={nom:qn>1?nom+" "+(k+1):nom,init:init===""?"":num(init),persoId:"",pv,pvmax:pv,camp,cache,by:myId};G.combat.lignes[id]=l;f["lignes."+id]=l}
      cbUpdate(f);m.remove();rerenderPane()};return true}
  if(a==="cbdmg"){const l=cb.lignes[d.line];if(!l)return true;const m=modal('<h2>'+esc(l.nom)+'</h2><label class="f">Dégâts infligés (négatif pour soigner)</label><input id="dg" type="number" inputmode="numeric" autofocus><div class="acts"><button class="btn" data-x>Annuler</button><button class="btn pri" data-ok>Appliquer</button></div>');
    m.querySelector("[data-x]").onclick=()=>m.remove();
    m.querySelector("[data-ok]").onclick=()=>{const v=num(m.querySelector("#dg").value);if(!v){m.remove();return}const mx=num(l.pvmax);let pv=num(l.pv)-v;pv=mx?clamp(pv,0,mx):pv;l.pv=pv;cbUpdate({["lignes."+d.line+".pv"]:pv});m.remove();
      sfx(mx&&pv<=0?"mort":v>0?"coup":"soin");
      if(mx&&pv<=0)toast("💀 "+l.nom+" est vaincu !");else toast(v>0?"− "+v+" PV à "+l.nom:"+ "+(-v)+" PV à "+l.nom);rerenderPane()};return true}
  if(a==="cbdel"){delete G.combat.lignes[d.line];cbUpdate({["lignes."+d.line]:fs.deleteField()});rerenderPane();return true}
  if(a==="cbroll"){const l=cb.lignes[d.line];const p=l&&S.persos.get(l.persoId);if(!p)return true;const r=1+Math.floor(Math.random()*20),v=r+mod(carE(p,"dex"))+num(p.initBonus);l.init=v;cbUpdate({["lignes."+d.line+".init"]:v});rerenderPane();toast("🎲 "+r+" "+sg(mod(carE(p,"dex"))+num(p.initBonus))+" = "+v);return true}
  if(a==="cbperso"){state.cbPerso=d.id;state.eco={};rerenderPane();return true}
  if(a==="eco"){state.eco[d.e]=!state.eco[d.e];rerenderPane();return true}
  if(a==="ecoreset"){state.eco={};state.turnLog=[];state.played={};rerenderPane();return true}
  if(a==="sexp"){state.sopen[d.i]=!state.sopen[d.i];rerenderPane();return true}
  return false;
}

// ---------- Démarrage, connexion ----------
const fbApp=initializeApp(firebaseConfig);const auth=getAuth(fbApp);window.__auth=auth;
const fdb=initializeFirestore(fbApp,{localCache:persistentLocalCache(),experimentalAutoDetectLongPolling:true});
let started=false;
const errMsg=e=>({"auth/invalid-credential":"E-mail ou mot de passe incorrect.","auth/invalid-email":"Adresse e-mail invalide.","auth/email-already-in-use":"Cette adresse a déjà un compte : connecte-toi.","auth/weak-password":"Mot de passe trop court (6 caractères minimum).","auth/missing-password":"Entre un mot de passe.","auth/network-request-failed":"Pas de connexion internet.","permission-denied":"Code du groupe incorrect."}[e&&e.code]||("Erreur : "+((e&&(e.code||e.message))||"inconnue")));
function loginScreen(mode){document.body.classList.remove("bgparch","bgsac");
  const reg=mode==="reg";
  app.innerHTML='<div class="login"><h1><i class=kic></i> JDR Fable</h1><div class="sub">'+(reg?"Créer ton compte":"Connexion")+'</div><div class="grid">'+
    '<div><label class="f">E-mail</label><input id="le" type="email" autocomplete="email"></div>'+
    '<div><label class="f">Mot de passe</label><input id="lp" type="password" autocomplete="'+(reg?"new-password":"current-password")+'"></div>'+
    '<div class="err" id="lerr"></div><button class="btn pri" id="lgo" style="padding:12px">'+(reg?"Créer mon compte":"Se connecter")+'</button>'+
    '<button class="lnkbtn" id="lsw">'+(reg?"J'ai déjà un compte":"Pas encore de compte ? En créer un")+'</button>'+(reg?'':'<button class="lnkbtn" id="lfg" style="color:var(--mute)">Mot de passe oublié</button>')+'</div></div>';
  const v=id=>document.getElementById(id).value.trim();const err=t=>document.getElementById("lerr").textContent=t;
  document.getElementById("lsw").onclick=()=>loginScreen(reg?"":"reg");
  const fg=document.getElementById("lfg");if(fg)fg.onclick=async()=>{if(!v("le"))return err("Entre ton e-mail d'abord.");try{await sendPasswordResetEmail(auth,v("le"));err("E-mail de réinitialisation envoyé.")}catch(e){err(errMsg(e))}};
  document.getElementById("lgo").onclick=async()=>{err("");try{if(reg)await createUserWithEmailAndPassword(auth,v("le"),document.getElementById("lp").value);else await signInWithEmailAndPassword(auth,v("le"),document.getElementById("lp").value)}catch(e){err(errMsg(e))}};
}
function joinScreen(u){
  app.innerHTML='<div class="login"><h1><i class=kic></i> Rejoindre le groupe</h1><div class="sub">Connecté : '+esc(u.email)+'</div><div class="grid">'+
    '<div><label class="f">Ton prénom</label><input id="jn" placeholder="Jerem"></div>'+
    '<div><label class="f">Code du groupe (demande-le au créateur)</label><input id="jc" autocapitalize="off"></div>'+
    '<div class="err" id="jerr"></div><button class="btn pri" id="jgo" style="padding:12px">Rejoindre</button><button class="lnkbtn" id="jout" style="color:var(--mute)">Changer de compte</button></div></div>';
  const err=t=>document.getElementById("jerr").textContent=t;
  document.getElementById("jout").onclick=()=>signOut(auth);
  document.getElementById("jgo").onclick=async()=>{const nom=document.getElementById("jn").value.trim(),code=document.getElementById("jc").value.trim();if(!nom||!code)return err("Remplis les deux champs.");
    try{await setDoc(doc(fdb,"users",u.uid),{nom,code,email:u.email||""});me={nom};start()}catch(e){err(errMsg(e))}};
}
function start(){if(started)return;started=true;remote={db:fdb};reveilTempsReel(fdb);lsLoad();render();subscribe();if(state.view==="home")setTimeout(()=>tabIntro(state.home),350);setTimeout(loadSRD,1500)}
onAuthStateChanged(auth,async u=>{
  if(!u){started=false;myId=null;return loginScreen("")}
  myId=u.uid;
  try{const p=await getDoc(doc(fdb,"users",u.uid));if(p.exists()){me=p.data();start()}else joinScreen(u)}
  catch(e){if(e&&e.code==="permission-denied")joinScreen(u);else{app.innerHTML='<div class="login"><h1><i class=kic></i> JDR Fable</h1><p class="sub">Impossible de joindre la base. Vérifie ta connexion.</p><button class="btn pri" onclick="location.reload()" style="width:100%">Réessayer</button></div>'}}
});
{const fb=document.getElementById("fab-des");if(fb)fb.onclick=()=>plateauDes()}
// Bouton retour Android
try{const C=window.Capacitor;if(C&&C.Plugins&&C.Plugins.App)C.Plugins.App.addListener("backButton",()=>{if(document.querySelector(".dz-ov:not([hidden])")&&window.JDRDes3D){window.JDRDes3D.fermer();return}if(document.querySelector(".modal")){document.querySelector(".modal").remove();return}if(state.view==="sheet"){state.view="home";render();return}if(state.home!=="accueil"){state.home="accueil";render();return}C.Plugins.App.exitApp()})}catch(e){}
})();

