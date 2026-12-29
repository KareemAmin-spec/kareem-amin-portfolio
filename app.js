const I18N = {
 en:{
  navAbout:"About",navWork:"Work",navServices:"Services",navContact:"Contact",letsTalk:"LET'S TALK",
  heroEyebrow:"INDEPENDENT CREATIVE PROFESSIONAL",heroHi:"HELLO, I'M",heroRole:"Creative Developer <i>&</i> Digital Creator",
  heroDesc:"I build digital experiences, create visual stories, and turn ideas into meaningful work.",exploreWork:"EXPLORE MY WORK",getInTouch:"GET IN TOUCH ↗",basedIn:"BASED IN EGYPT",available:"AVAILABLE FOR COLLABORATION",
  aboutKicker:"A LITTLE ABOUT ME",aboutTitle:"I CREATE.<br>I BUILD.<br><em>I CONNECT.</em>",aboutText:"I'm Kareem Amin, a multidisciplinary creative working across web development and visual media. I enjoy bringing ideas to life — from building functional websites to crafting images, videos, and designs that communicate with purpose.",aboutLink:"LET'S CREATE SOMETHING ↗",
  statFields:"CREATIVE FIELDS",statIdeas:"IDEAS TO EXPLORE",statMindset:"CURIOUS MINDSET",selectedWork:"SELECTED WORK",workTitle:"A SELECTION OF<br><em>WHAT I DO.</em>",workDesc:"A growing collection of projects, experiments, and visual stories.",
  filterAll:"ALL WORK",filterWeb:"WEB DEVELOPMENT",filterPhoto:"PHOTOGRAPHY",filterVideo:"VIDEOGRAPHY",filterDesign:"GRAPHIC DESIGN",sampleTitle:"Your next project",sampleDesc:"Your work will appear here.",sampleTitle2:"Visual stories",sampleDesc2:"A space for your photography.",sampleTitle3:"Design explorations",sampleDesc3:"A space for your visual design.",projectsNote:"More projects are on the way. Check back soon.",
  partnersKicker:"SUCCESS PARTNERS",partnersTitle:"BUILT WITH<br><em>GREAT PEOPLE.</em>",partnersDesc:"Projects and brands I’ve had the pleasure to work with.",whatIDo:"WHAT I DO",servicesTitle:"FROM FIRST IDEA<br>TO <em>FINAL FRAME.</em>",serviceWeb:"Web Development",serviceWebDesc:"Responsive websites & digital experiences",servicePhoto:"Photography",servicePhotoDesc:"Visual storytelling & creative photography",serviceVideo:"Videography & Editing",serviceVideoDesc:"Video production, editing & direction",serviceDesign:"Graphic Design",serviceDesignDesc:"Brand visuals, campaigns & digital design",
  contactKicker:"LET'S CONNECT",contactIntro:"HAVE A PROJECT IN MIND?",contactTitle:"LET'S MAKE<br><em>IT HAPPEN.</em>",rights:"ALL RIGHTS RESERVED.",backTop:"BACK TO TOP ↑"
 },
 ar:{
  navAbout:"نبذة عني",navWork:"أعمالي",navServices:"خدماتي",navContact:"تواصل",letsTalk:"لنتحدث",
  heroEyebrow:"مبدع مستقل وصانع تجارب رقمية",heroHi:"أهلاً، أنا",heroRole:"مطور إبداعي <i>&</i> صانع محتوى رقمي",
  heroDesc:"أبني تجارب رقمية، وأصنع قصصًا بصرية، وأحوّل الأفكار إلى أعمال لها معنى.",exploreWork:"استكشف أعمالي",getInTouch:"تواصل معي ↗",basedIn:"مقيم في مصر",available:"متاح للتعاون والمشروعات",
  aboutKicker:"نبذة بسيطة عني",aboutTitle:"أبتكر.<br>أبني.<br><em>أصنع الفرق.</em>",aboutText:"أنا كريم أمين، مبدع متعدد التخصصات أعمل في تطوير المواقع وصناعة المحتوى البصري. أستمتع بتحويل الأفكار إلى واقع؛ بدايةً من بناء مواقع عملية، وصولًا إلى صناعة الصور والفيديوهات والتصميمات التي توصل رسالتها بوضوح.",aboutLink:"خلينا نبتكر حاجة سوا ↗",
  statFields:"مجالات إبداعية",statIdeas:"أفكار بلا حدود",statMindset:"شغف بالتعلّم",selectedWork:"أعمال مختارة",workTitle:"نماذج من<br><em>أعمالي.</em>",workDesc:"مجموعة متجددة من المشروعات والتجارب والقصص البصرية.",
  filterAll:"كل الأعمال",filterWeb:"تطوير المواقع",filterPhoto:"التصوير",filterVideo:"الفيديو والمونتاج",filterDesign:"التصميم الجرافيكي",sampleTitle:"مشروعك القادم",sampleDesc:"ستظهر أعمالك هنا.",sampleTitle2:"قصص بصرية",sampleDesc2:"مساحة لأعمال التصوير.",sampleTitle3:"تجارب تصميمية",sampleDesc3:"مساحة لأعمال التصميم.",projectsNote:"المزيد من المشروعات قريبًا. تابع التحديثات.",
  partnersKicker:"شركاء النجاح",partnersTitle:"نجاحات<br><em>صنعناها سوا.</em>",partnersDesc:"مشروعات وعلامات تجارية سعدت بالعمل معها.",whatIDo:"ماذا أقدم؟",servicesTitle:"من أول فكرة<br>إلى <em>آخر لمسة.</em>",serviceWeb:"تطوير المواقع",serviceWebDesc:"مواقع متجاوبة وتجارب رقمية",servicePhoto:"التصوير الفوتوغرافي",servicePhotoDesc:"حكايات بصرية وتصوير إبداعي",serviceVideo:"تصوير ومونتاج الفيديو",serviceVideoDesc:"إنتاج الفيديو والمونتاج والإخراج",serviceDesign:"التصميم الجرافيكي",serviceDesignDesc:"هويات بصرية وحملات وتصميمات رقمية",
  contactKicker:"لنتواصل",contactIntro:"لديك مشروع أو فكرة؟",contactTitle:"دعنا نحولها<br><em>إلى واقع.</em>",rights:"جميع الحقوق محفوظة.",backTop:"العودة للأعلى ↑"
 }
};
const SOCIAL_LINKS={facebook:"#",instagram:"#",whatsapp:"#",github:"#"};
let currentLang="en",allProjects=[];
const cfg=window.PORTFOLIO_CONFIG||{};
const hasSupabase=!!(cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase);
const db=hasSupabase?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
document.getElementById("year").textContent=new Date().getFullYear();
function setLanguage(lang){
 currentLang=lang;document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(I18N[lang][key])el.innerHTML=I18N[lang][key]});
}
document.getElementById("menuToggle").addEventListener("click",()=>document.querySelector(".desktop-nav").classList.toggle("open"));
document.querySelectorAll(".desktop-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".desktop-nav").classList.remove("open")));
document.querySelectorAll(".social-links a").forEach(a=>{const k=a.textContent.trim().split(" ")[0].toLowerCase();if(SOCIAL_LINKS[k])a.href=SOCIAL_LINKS[k]});
const grid=document.getElementById("projectsGrid");
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderProjects(filter="all"){
 const list=allProjects.filter(p=>filter==="all"||p.category===filter);
 if(!list.length){grid.innerHTML=`<div class="empty-state">${currentLang==="ar"?"لا توجد مشروعات في هذا التصنيف حاليًا.":"No projects in this category yet."}</div>`;return}
 grid.innerHTML=list.map((p,i)=>{const destination=p.project_url||p.image_url||"";const action=destination?`<a class="project-preview-btn" href="${escapeHTML(destination)}" target="_blank" rel="noreferrer"><i class="fa-regular fa-eye" aria-hidden="true"></i><span>${currentLang==="ar"?"معاينة العمل":"Preview work"}</span><b><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></b></a>`:`<span class="project-preview-btn is-disabled">${currentLang==="ar"?"قريبًا":"Coming soon"}</span>`;return `<article class="project-card"><a href="${escapeHTML(destination||"#")}" ${destination?'target="_blank" rel="noreferrer"':''} class="project-art ${p.image_url?'':'art-web'}">${p.image_url?`<img class="project-image" src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.title)}">`:`<b>${escapeHTML(p.title)}</b>`}<span>${String(i+1).padStart(2,"0")}</span><small>${escapeHTML((p.category||"project").toUpperCase())}</small><label class="project-status">${escapeHTML((p.status||"COMPLETED").toUpperCase())}</label></a><div class="project-info"><div><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.description||"")}</p></div>${action}</div></article>`}).join("");
}
async function loadProjects(){
 if(!db)return;
 const {data,error}=await db.from("projects").select("*").eq("published",true).order("sort_order",{ascending:true}).order("created_at",{ascending:false});
 if(!error&&data){allProjects=data;document.querySelectorAll(".placeholder-card").forEach(el=>el.remove());renderProjects("all")}
}
document.querySelectorAll(".filter-btn").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".filter-btn").forEach(b=>b.classList.remove("active"));btn.classList.add("active");renderProjects(btn.dataset.filter)}));


function renderSuccessPartners(partners){
 const section=document.getElementById('partners'),track=document.getElementById('partnersTrack');
 if(!section||!track)return;
 const visible=partners.filter(p=>p&&p.published!==false&&p.name&&p.logo).sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0));
 if(!visible.length){section.hidden=true;return}
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const card=(p,duplicate=false)=>{const safeUrl=/^https?:\/\//i.test(p.url||'')?p.url:'';return `<a class="partner-item" ${safeUrl?'href="'+esc(safeUrl)+'" target="_blank" rel="noopener noreferrer"':'aria-label="'+esc(p.name)+'"'} ${duplicate?'tabindex="-1" aria-hidden="true"':''}><span class="partner-logo-wrap"><img src="${esc(p.logo)}" alt="" loading="lazy"></span><span class="partner-name">${esc(p.name)}</span></a>`};
 // Repeat the set inside each half so even a small partner list fills the viewport.
 const copies=Math.max(1,Math.ceil((window.innerWidth*1.35)/(visible.length*230)));
 const groupHTML=Array.from({length:copies},()=>visible.map(p=>card(p)).join('')).join('');
 const duplicateHTML=Array.from({length:copies},()=>visible.map(p=>card(p,true)).join('')).join('');
 track.innerHTML=`<div class="partners-group">${groupHTML}</div><div class="partners-group" aria-hidden="true">${duplicateHTML}</div>`;
 const groupWidth=visible.length*copies*230;
 track.style.setProperty('--partners-duration',Math.max(22,Math.round(groupWidth/55))+'s');
 section.hidden=false;
}

async function loadPortfolioSettings(){
 if(!db)return;
 const {data}=await db.from('site_settings').select('settings').eq('id',1).maybeSingle();
 const s=data?.settings;if(!s)return;
 renderSuccessPartners(Array.isArray(s.partners)?s.partners:[]);
 const c=s.colors||{},root=document.documentElement;
 if(c.bg)root.style.setProperty('--bg',c.bg);
 if(c.primary){root.style.setProperty('--accent',c.primary);root.style.setProperty('--gold',c.primary)}
 if(c.accent)root.style.setProperty('--cyan',c.accent);
 if(c.text)root.style.setProperty('--text',c.text);
 if(s.showPortrait&&s.profileImage){const im=document.getElementById('heroProfileImage');if(im){im.src=s.profileImage;im.hidden=false;const mon=document.getElementById('heroMonogram');if(mon)mon.hidden=true}}
 const visibility=s.contactVisibility||{};
 const email=document.querySelector('.contact-email');
 if(email){const showEmail=visibility.email!==false&&!!s.email;email.hidden=!showEmail;if(showEmail){email.href='mailto:'+s.email;email.innerHTML=escapeHTML(s.email)+' <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'}}
 const social=s.social||{};
 document.querySelectorAll('.social-links a[data-social]').forEach(a=>{const key=a.dataset.social;const show=visibility[key]!==false&&!!social[key];a.hidden=!show;if(show)a.href=social[key]});
}

loadProjects();loadPortfolioSettings();
