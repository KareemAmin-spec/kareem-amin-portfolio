(() => {
  "use strict";
  const cfg = window.PORTFOLIO_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const notice = $("setupNotice"), authArea = $("authArea"), manager = $("manager");
  const loginForm = $("loginForm"), logoutBtn = $("logoutBtn"), msg = $("adminMessage");
  const list = $("adminList"), form = $("projectForm");
  let db = null, editingId = null;

  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) {
    notice.textContent = "Supabase connection is missing. Check config.js and reload this page.";
    authArea.hidden = true;
    return;
  }

  db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  authArea.hidden = false;
  notice.textContent = "Secure connection ready. Sign in with your admin account.";
  checkSession();

  async function checkSession() {
    const { data, error } = await db.auth.getSession();
    if (error) { notice.textContent = error.message; return; }
    if (data.session) await verifyAdmin(data.session.user.id);
    else showLogin();
  }

  async function verifyAdmin(userId) {
    const { data, error } = await db.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
    if (error || !data) {
      await db.auth.signOut();
      showLogin();
      notice.textContent = "This account is not authorized to manage this portfolio.";
      return;
    }
    showManager();
  }

  function showLogin() {
    manager.hidden = true;
    loginForm.hidden = false;
    logoutBtn.hidden = true;
  }

  function showManager() {
    manager.hidden = false;
    loginForm.hidden = true;
    logoutBtn.hidden = false;
    loadList();
    loadSettings();
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    notice.textContent = "Signing in…";
    const { data, error } = await db.auth.signInWithPassword({
      email: $("email").value.trim(), password: $("password").value
    });
    if (error) { notice.textContent = error.message; return; }
    $("password").value = "";
    await verifyAdmin(data.user.id);
  });

  logoutBtn.addEventListener("click", async () => {
    await db.auth.signOut();
    resetForm();
    showLogin();
    notice.textContent = "You have signed out.";
  });

  const categoryHelp = {
    web: {label:"رابط الموقع أو المعاينة", placeholder:"https://your-website.com", hint:"حط رابط الموقع المنشور. صورة الغلاف اختيارية."},
    video: {label:"رابط الفيديو", placeholder:"رابط YouTube أو Vimeo أو Google Drive", hint:"ارفع الفيديو على YouTube أو Drive والصق رابطه هنا. صورة الغلاف اختيارية."},
    design: {label:"رابط التصميم (اختياري)", placeholder:"رابط Behance أو ملف التصميم", hint:"ارفع صورة التصميم كغلاف، ويمكنك إضافة رابط Behance أو رابط عرض التصميم."},
    photo: {label:"رابط ألبوم الصور (اختياري)", placeholder:"رابط الألبوم أو المعرض", hint:"ارفع صورة مميزة كغلاف، ويمكنك إضافة رابط ألبوم الصور."}
  };
  function updateProjectType() {
    const info = categoryHelp[$("category").value] || categoryHelp.web;
    $("linkLabel").firstChild.textContent = info.label;
    $("project_url").placeholder = info.placeholder;
    $("typeHint").textContent = info.hint;
  }
  $("category").addEventListener("change", updateProjectType);
  $("coverFile").addEventListener("change", () => {
    const f = $("coverFile").files[0];
    if (!f) { $("coverPreview").hidden = true; return; }
    if (f.size > 5 * 1024 * 1024) { msg.textContent = "حجم الصورة لازم يكون 5MB أو أقل."; $("coverFile").value = ""; return; }
    $("coverPreview").src = URL.createObjectURL(f);
    $("coverPreview").hidden = false;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const saveButton = $("saveProjectBtn");
    saveButton.disabled = true;
    msg.textContent = "جاري حفظ المشروع...";
    let imageUrl = editingId ? (window.currentEditingImage || "") : "";
    const file = $("coverFile").files[0];
    if (file) {
      const ext = file.name.split(".").pop().toLowerCase();
      const path = `projects/cover-${Date.now()}.${ext}`;
      const {error: uploadError} = await db.storage.from("portfolio-assets").upload(path, file, {upsert:true, contentType:file.type});
      if (uploadError) { saveButton.disabled = false; msg.textContent = "فشل رفع صورة الغلاف: " + uploadError.message; return; }
      imageUrl = db.storage.from("portfolio-assets").getPublicUrl(path).data.publicUrl;
    }
    const row = {
      title: value("title"), category: value("category"), description: value("description"),
      project_url: value("project_url"), image_url: imageUrl, status: value("status"),
      sort_order: Number(value("sort_order") || 0), published: $("published").checked
    };
    const result = editingId ? await db.from("projects").update(row).eq("id", editingId) : await db.from("projects").insert(row);
    saveButton.disabled = false;
    if (result.error) { msg.textContent = "حصل خطأ: " + result.error.message; return; }
    msg.textContent = editingId ? "تم تحديث المشروع بنجاح." : "تمت إضافة المشروع بنجاح.";
    resetForm();
    await loadList();
  });

  async function loadList() {
    msg.textContent = "Loading projects…";
    const { data, error } = await db.from("projects").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false });
    if (error) { msg.textContent = "Could not load projects: " + error.message; return; }
    const counter = document.getElementById("projectCount"); if(counter) counter.textContent = data.length;
    list.replaceChildren();
    if (!data.length) { list.textContent = "No projects yet. Add your first project above."; msg.textContent = ""; return; }
    data.forEach((project) => {
      const item = document.createElement("article"); item.className = "admin-item project-admin-card";
      const thumb = document.createElement("div"); thumb.className = "admin-item-thumb";
      if (project.image_url) { const image = document.createElement("img"); image.src = project.image_url; image.alt = ""; thumb.append(image); }
      else { thumb.textContent = ({web:"⌘",video:"▶",design:"✳",photo:"◉"})[project.category] || "✦"; }
      const details = document.createElement("div"); details.className = "admin-item-details";
      const title = document.createElement("b"); title.className = "admin-item-title"; title.textContent = project.title;
      const meta = document.createElement("div"); meta.className = "admin-item-meta";
      const category = {web:"مواقع إلكترونية",photo:"تصوير فوتوغرافي",video:"فيديو ومونتاج",design:"تصميم جرافيك"}[project.category] || project.category;
      const categoryTag = document.createElement("span"); categoryTag.className = "project-type-tag"; categoryTag.textContent = category;
      const visibility = document.createElement("span"); visibility.className = project.published ? "visibility-tag is-visible" : "visibility-tag is-hidden"; visibility.textContent = project.published ? "منشور" : "مسودة";
      meta.append(categoryTag, visibility); details.append(title, meta);
      const actions = document.createElement("div"); actions.className = "admin-actions";
      const preview = document.createElement("a"); preview.className = "icon-action preview-action"; preview.textContent = "معاينة"; preview.setAttribute("aria-label", "معاينة المشروع");
      const destination = project.project_url || project.image_url;
      if (destination) { preview.href = destination; preview.target = "_blank"; preview.rel = "noreferrer"; }
      else { preview.href = "#"; preview.classList.add("is-disabled"); preview.setAttribute("aria-disabled", "true"); preview.addEventListener("click", e => e.preventDefault()); }
      preview.insertAdjacentHTML("afterbegin", '<i class="fa-regular fa-eye" aria-hidden="true"></i>');
      const edit = document.createElement("button"); edit.type = "button"; edit.className = "icon-action edit-action"; edit.innerHTML = '<i class="fa-solid fa-pen-to-square" aria-hidden="true"></i><span>تعديل</span>'; edit.setAttribute("aria-label", "تعديل المشروع");
      edit.addEventListener("click", () => startEdit(project));
      const del = document.createElement("button"); del.type = "button"; del.className = "icon-action delete-action"; del.innerHTML = '<i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>حذف</span>'; del.setAttribute("aria-label", "حذف المشروع");
      del.addEventListener("click", () => deleteProject(project.id, project.title));
      actions.append(preview, edit, del); item.append(thumb, details, actions); list.append(item);
    });
    msg.textContent = `عندك ${data.length} مشروع في لوحة التحكم.`;
  }

  function startEdit(p) {
    editingId = p.id;
    ["title", "category", "description", "project_url", "status", "sort_order"].forEach((id) => { $(id).value = p[id] ?? ""; });
    window.currentEditingImage = p.image_url || "";
    if (p.image_url) { $("coverPreview").src = p.image_url; $("coverPreview").hidden = false; } else { $("coverPreview").hidden = true; }
    $("coverFile").value = "";
    $("published").checked = !!p.published;
    updateProjectType();
    $("formHeading").textContent = "Edit project";
    $("saveProjectBtn").textContent = "UPDATE PROJECT";
    $("cancelEditBtn").hidden = false;
    msg.textContent = `Editing: ${p.title}`;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetForm() {
    editingId = null; window.currentEditingImage = ""; form.reset(); $("published").checked = true; $("sort_order").value = "0"; $("coverPreview").hidden = true; updateProjectType();
    $("formHeading").textContent = "Add a project";
    $("saveProjectBtn").textContent = "SAVE PROJECT";
    $("cancelEditBtn").hidden = true;
  }

  $("cancelEditBtn").addEventListener("click", () => { resetForm(); msg.textContent = "Edit cancelled."; });

  function askDelete(projectTitle) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div"); overlay.className = "confirm-overlay";
      overlay.innerHTML = `<section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="deleteDialogTitle"><div class="confirm-icon">!</div><h3 id="deleteDialogTitle">تأكيد حذف المشروع</h3><p>هل أنت متأكد إنك عايز تحذف <strong></strong>؟ لا يمكن التراجع عن هذا الإجراء.</p><div class="confirm-actions"><button type="button" class="confirm-cancel">إلغاء</button><button type="button" class="confirm-delete">حذف المشروع</button></div></section>`;
      overlay.querySelector("strong").textContent = projectTitle;
      const finish = (value) => { overlay.remove(); resolve(value); };
      overlay.addEventListener("click", (event) => { if (event.target === overlay) finish(false); });
      overlay.querySelector(".confirm-cancel").addEventListener("click", () => finish(false));
      overlay.querySelector(".confirm-delete").addEventListener("click", () => finish(true));
      document.body.append(overlay); overlay.querySelector(".confirm-cancel").focus();
    });
  }

  async function deleteProject(id, title) {
    if (!await askDelete(title)) return;
    const { error } = await db.from("projects").delete().eq("id", id);
    msg.textContent = error ? "Delete failed: " + error.message : "Project deleted.";
    if (!error) { if (editingId === id) resetForm(); await loadList(); }
  }

  function value(id) { return $(id).value.trim(); }
  db.auth.onAuthStateChange((_event, session) => {
    if (!session) showLogin();
  });

  updateProjectType();

  // Workspace navigation
  document.querySelectorAll('.admin-nav button').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.admin-nav button').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('.admin-tab-panel').forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);$('adminTitle').textContent=btn.textContent.replace(/[⌂▦◉✳↗]/g,'').trim()}));
  let siteSettings={};
  const defaults={bg:'#101010',primary:'#c5a675',accent:'#c5a675',text:'#f0eee9'};
  async function loadSettings(){const {data}=await db.from('site_settings').select('settings').eq('id',1).maybeSingle();siteSettings=data?.settings||{};const c={...defaults,...(siteSettings.colors||{})};document.documentElement.style.setProperty('--bg',c.bg);document.documentElement.style.setProperty('--accent',c.primary);document.documentElement.style.setProperty('--gold',c.primary);document.documentElement.style.setProperty('--cyan',c.accent);document.documentElement.style.setProperty('--text',c.text);$('colorBg').value=c.bg;$('colorPrimary').value=c.primary;$('colorAccent').value=c.accent;$('colorText').value=c.text;$('contactEmail').value=siteSettings.email||'';['whatsapp','facebook','instagram','github','linkedin'].forEach(k=>{$('contact'+k[0].toUpperCase()+k.slice(1)).value=(siteSettings.social||{})[k]||''});const visibility=siteSettings.contactVisibility||{};['Email','Whatsapp','Facebook','Instagram','Github','Linkedin'].forEach(k=>{const el=$('showContact'+k);if(el)el.checked=visibility[k.toLowerCase()]!==false});$('usePortrait').checked=!!siteSettings.showPortrait;if(siteSettings.profileImage){$('profilePreview').src=siteSettings.profileImage}refreshContactPreviews();renderPartnersAdmin()}
  async function saveSettings(next){siteSettings={...siteSettings,...next};const {error}=await db.from('site_settings').upsert({id:1,settings:siteSettings,updated_at:new Date().toISOString()},{onConflict:'id'});return error}
  $('saveColors').addEventListener('click',async()=>{const colors={bg:$('colorBg').value,primary:$('colorPrimary').value,accent:$('colorAccent').value,text:$('colorText').value};const e=await saveSettings({colors});if(!e){document.documentElement.style.setProperty('--bg',colors.bg);document.documentElement.style.setProperty('--accent',colors.primary);document.documentElement.style.setProperty('--gold',colors.primary);document.documentElement.style.setProperty('--cyan',colors.accent);document.documentElement.style.setProperty('--text',colors.text)}$('colorMessage').textContent=e?'Could not save: '+e.message:'Colors saved. Refresh the portfolio to see the update.';});
  $('resetColors').addEventListener('click',()=>{Object.entries(defaults).forEach(([k,v])=>{$('color'+({bg:'Bg',primary:'Primary',accent:'Accent',text:'Text'}[k])).value=v})});
  const contactFields=['contactEmail','contactWhatsapp','contactFacebook','contactInstagram','contactGithub','contactLinkedin'];
  function refreshContactPreviews(){contactFields.forEach(id=>{const input=$(id),link=document.querySelector('[data-contact-preview=\"'+id+'\"]');if(!input||!link)return;const raw=input.value.trim();let target='';if(id==='contactEmail'&&raw&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw))target='mailto:'+raw;else if(id!=='contactEmail'&&/^https?:\/\//i.test(raw)){try{const parsed=new URL(raw);if(parsed.protocol==='https:'||parsed.protocol==='http:')target=parsed.href}catch(_){}}if(target){link.href=target;link.classList.remove('is-disabled');link.removeAttribute('aria-disabled')}else{link.href='#';link.classList.add('is-disabled');link.setAttribute('aria-disabled','true')}})}
  contactFields.forEach(id=>$(id)?.addEventListener('input',refreshContactPreviews));
  $('contactForm').addEventListener('submit',async e=>{e.preventDefault();const button=$('saveContactBtn');const message=$('contactMessage');const email=$('contactEmail').value.trim();if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){message.textContent='من فضلك اكتب بريد إلكتروني صحيح.';message.className='admin-msg contact-message is-error';$('contactEmail').focus();return}const social={};['whatsapp','facebook','instagram','github','linkedin'].forEach(k=>{const v=$('contact'+k[0].toUpperCase()+k.slice(1)).value.trim();if(v&&!/^https?:\/\//i.test(v)){social[k]='';}else social[k]=v});const invalid=['whatsapp','facebook','instagram','github','linkedin'].find(k=>{const v=$('contact'+k[0].toUpperCase()+k.slice(1)).value.trim();return v&&!/^https?:\/\//i.test(v)});if(invalid){message.textContent='تأكد إن كل رابط يبدأ بـ https:// أو http://';message.className='admin-msg contact-message is-error';$('contact'+invalid[0].toUpperCase()+invalid.slice(1)).focus();return}button.disabled=true;button.innerHTML='<i class=\"fa-solid fa-spinner fa-spin\" aria-hidden=\"true\"></i> جاري الحفظ...';message.textContent='';const contactVisibility={};['email','whatsapp','facebook','instagram','github','linkedin'].forEach(k=>{const el=$('showContact'+k[0].toUpperCase()+k.slice(1));contactVisibility[k]=!!el?.checked});const err=await saveSettings({email,social,contactVisibility});button.disabled=false;button.innerHTML='<i class=\"fa-solid fa-floppy-disk\" aria-hidden=\"true\"></i> حفظ روابط التواصل';message.textContent=err?'تعذر الحفظ: '+err.message:'تم حفظ روابط التواصل بنجاح.';message.className='admin-msg contact-message '+(err?'is-error':'is-success');refreshContactPreviews()});
  refreshContactPreviews();
  $('profileFile').addEventListener('change',()=>{const f=$('profileFile').files[0];if(f){if(f.size>5*1024*1024){$('profileMessage').textContent='Image must be 5 MB or smaller.';$('profileFile').value='';return}$('profilePreview').src=URL.createObjectURL(f)}});
  $('saveProfile').addEventListener('click',async()=>{const f=$('profileFile').files[0];$('profileMessage').textContent='Saving profile…';let image=siteSettings.profileImage||'';if(f){const ext=f.name.split('.').pop().toLowerCase();const path='profile/portrait-'+Date.now()+'.'+ext;const {error:upErr}=await db.storage.from('portfolio-assets').upload(path,f,{upsert:true,contentType:f.type});if(upErr){$('profileMessage').textContent='Upload failed: '+upErr.message;return}image=db.storage.from('portfolio-assets').getPublicUrl(path).data.publicUrl}const err=await saveSettings({profileImage:image,showPortrait:$('usePortrait').checked});$('profileMessage').textContent=err?'Could not save: '+err.message:'Profile saved successfully.'});

  let editingPartnerId = null;
  const partnerBucket = 'portfolio-assets';
  const partnerEsc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderPartnersAdmin(){
    const box=$('partnersAdminList'); if(!box)return;
    const partners=Array.isArray(siteSettings.partners)?siteSettings.partners:[];
    if(!partners.length){box.innerHTML='<p class="empty-state">لسه مفيش شركاء مضافين.</p>';return}
    box.innerHTML=partners.slice().sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)).map(p=>`
      <article class="admin-list-item partner-admin-item">
        <img src="${partnerEsc(p.logo||'')}" alt="" class="partner-admin-thumb">
        <div class="admin-list-copy"><strong>${partnerEsc(p.name)}</strong><small>${p.published===false?'مخفي':'منشور'} · ترتيب ${Number(p.sort_order)||0}</small></div>
        <div class="admin-list-actions"><button type="button" class="admin-btn secondary" data-partner-edit="${partnerEsc(p.id)}">تعديل</button><button type="button" class="admin-btn secondary" data-partner-delete="${partnerEsc(p.id)}">حذف</button></div>
      </article>`).join('');
    box.querySelectorAll('[data-partner-edit]').forEach(b=>b.addEventListener('click',()=>editPartner(b.dataset.partnerEdit)));
    box.querySelectorAll('[data-partner-delete]').forEach(b=>b.addEventListener('click',()=>deletePartner(b.dataset.partnerDelete)));
  }
  function resetPartnerForm(){
    editingPartnerId=null;$('partnerForm').reset();$('partnerSort').value='0';$('partnerPublished').checked=true;
    $('partnerLogoFile').value='';$('partnerLogoPreview').hidden=true;$('partnerLogoPreview').removeAttribute('src');
    $('savePartnerBtn').textContent='حفظ الشريك';$('cancelPartnerEdit').hidden=true;
  }
  function editPartner(id){
    const p=(siteSettings.partners||[]).find(x=>String(x.id)===String(id));if(!p)return;
    editingPartnerId=p.id;$('partnerName').value=p.name||'';$('partnerUrl').value=p.url||'';
    $('partnerSort').value=Number(p.sort_order)||0;$('partnerPublished').checked=p.published!==false;
    $('partnerLogoFile').value='';$('partnerLogoPreview').src=p.logo||'';$('partnerLogoPreview').hidden=!p.logo;
    $('savePartnerBtn').textContent='حفظ التعديلات';$('cancelPartnerEdit').hidden=false;
    $('partnerMessage').textContent='أنت تعدّل بيانات: '+p.name;
    $('partnerForm').scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function deletePartner(id){
    const p=(siteSettings.partners||[]).find(x=>String(x.id)===String(id));if(!p)return;
    if(!confirm('هل تريد حذف الشريك "'+p.name+'"؟'))return;
    const next=(siteSettings.partners||[]).filter(x=>String(x.id)!==String(id));
    $('partnerMessage').textContent='جاري الحذف...';
    const err=await saveSettings({partners:next});
    $('partnerMessage').textContent=err?'تعذر الحذف: '+err.message:'تم حذف الشريك.';
    if(!err)renderPartnersAdmin();
  }
  $('partnerLogoFile')?.addEventListener('change',()=>{
    const f=$('partnerLogoFile').files[0];if(!f)return;
    if(!['image/png','image/jpeg','image/webp'].includes(f.type)){ $('partnerMessage').textContent='صيغة اللوجو غير مدعومة. استخدم PNG أو JPG أو WEBP.';$('partnerLogoFile').value='';return }
    if(f.size>5*1024*1024){$('partnerMessage').textContent='حجم اللوجو يجب ألا يتجاوز 5MB.';$('partnerLogoFile').value='';return}
    $('partnerLogoPreview').src=URL.createObjectURL(f);$('partnerLogoPreview').hidden=false;
  });
  $('cancelPartnerEdit')?.addEventListener('click',resetPartnerForm);
  $('partnerForm')?.addEventListener('submit',async e=>{
    e.preventDefault();
    const name=$('partnerName').value.trim(),url=$('partnerUrl').value.trim(),file=$('partnerLogoFile').files[0];
    const message=$('partnerMessage'),btn=$('savePartnerBtn');
    if(url&&!/^https?:\/\//i.test(url)){message.textContent='رابط الموقع لازم يبدأ بـ https:// أو http://';return}
    if(file&&!['image/png','image/jpeg','image/webp'].includes(file.type)){message.textContent='صيغة اللوجو غير مدعومة. استخدم PNG أو JPG أو WEBP.';return}
    if(file&&file.size>5*1024*1024){message.textContent='حجم اللوجو يجب ألا يتجاوز 5MB.';return}
    const current=Array.isArray(siteSettings.partners)?siteSettings.partners.slice():[];
    const existing=editingPartnerId?current.find(p=>String(p.id)===String(editingPartnerId)):null;
    if(!file&&!existing?.logo){message.textContent='ارفع لوجو الشريك أولًا.';return}
    btn.disabled=true;message.textContent='جاري حفظ بيانات الشريك...';
    let logo=existing?.logo||'';
    if(file){
      const ext=(file.name.split('.').pop()||'png').toLowerCase().replace(/[^a-z0-9]/g,'')||'png';
      const path='partners/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
      const {error:uploadError}=await db.storage.from(partnerBucket).upload(path,file,{upsert:false,contentType:file.type||'image/png'});
      if(uploadError){btn.disabled=false;message.textContent='فشل رفع اللوجو: '+uploadError.message;return}
      logo=db.storage.from(partnerBucket).getPublicUrl(path).data.publicUrl;
    }
    const record={id:existing?.id||('partner-'+Date.now()),name,logo,url,sort_order:Number($('partnerSort').value)||0,published:$('partnerPublished').checked};
    const next=existing?current.map(p=>String(p.id)===String(editingPartnerId)?record:p):[...current,record];
    const err=await saveSettings({partners:next});
    btn.disabled=false;
    if(err){message.textContent='تعذر حفظ البيانات: '+err.message;return}
    message.textContent='تم حفظ الشريك بنجاح.';resetPartnerForm();renderPartnersAdmin();
  });

  const originalShowManager=showManager;
})();
