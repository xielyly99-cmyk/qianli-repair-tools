(function () {
  function applyAlts() {
    var ar = document.documentElement.lang === "ar";
    document.querySelectorAll("[data-alt-en]").forEach(function (img) {
      img.alt = img.getAttribute(ar ? "data-alt-ar" : "data-alt-en") || "";
    });
  }

  function setLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("qianli-lang", lang); } catch (e) {}
    var ql = new URLSearchParams(location.search).get("lang");
  if (["en","ar","es","zh"].includes(ql)) setLang(ql);
  applyAlts();
  }

  applyAlts();

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLang(btn.getAttribute("data-set-lang"));
    });
  });


  // Four-language: add ES/ZH buttons next to existing EN/AR switchers
  document.querySelectorAll(".lang,.drawer-lang,.f-lang").forEach(function (box) {
    if (box.querySelector('[data-set-lang="es"]')) return;
    var short = box.classList.contains("lang");
    [["es", short ? "ES" : "Español"], ["zh", "中文"]].forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("data-set-lang", p[0]); b.textContent = p[1];
      b.addEventListener("click", function () { setLang(p[0]); });
      box.appendChild(b);
    });
  });

  var burger = document.querySelector(".burger");
  var drawer = document.querySelector(".drawer");
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    document.body.classList.remove("nav-open");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      document.body.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeDrawer);
    });
  }

  function applyFilter(cat) {
    document.querySelectorAll(".filters [data-filter]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-filter") === cat);
    });
    document.querySelectorAll(".cat-block").forEach(function (block) {
      var show = cat === "all" || block.getAttribute("data-cat") === cat;
      block.hidden = !show;
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      var cat = b.getAttribute("data-filter");
      if (!cat) return;
      applyFilter(cat);
      var jump = b.getAttribute("data-jump");
      if (jump) {
        var el = document.querySelector(jump);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  var hash = (location.hash || "").replace("#", "");
  if (/^[a-z0-9_-]+$/i.test(hash) && document.querySelector('.cat-block[data-cat="' + hash + '"]')) {
    applyFilter(hash);
  }

  document.querySelectorAll("[data-gallery]").forEach(function (g) {
    var main = g.querySelector(".g-main img");
    var count = g.querySelector(".g-count");
    var thumbs = Array.prototype.slice.call(g.querySelectorAll(".g-thumbs .t[data-src]"));
    function select(i) {
      var t = thumbs[i];
      if (!t || !main) return;
      // Always use the original file for zoom, even when the first view is compressed.
      main.removeAttribute("data-full");
      main.src = t.getAttribute("data-src");
      var ar = document.documentElement.lang === "ar";
      main.alt = t.getAttribute(ar ? "data-alt-ar" : "data-alt-en") || t.getAttribute("data-alt") || "";
      thumbs.forEach(function (x) { x.classList.toggle("on", x === t); });
      if (count) count.textContent = (i + 1) + " / " + thumbs.length;
    }
    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
    });
  });

  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    document.querySelectorAll("[data-zoom]").forEach(function (img) {
      img.addEventListener("click", function () {
        lbImg.src = img.getAttribute("data-full") || img.currentSrc || img.src;
        lbImg.alt = img.alt || "";
        lb.hidden = false;
      });
    });
    function closeLb() { lb.hidden = true; lbImg.src = ""; }
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.id === "lightbox-close") closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeLb(); closeDrawer(); }
    });
  }
})();

// QianLi wholesale enquiries. No new third-party dependencies.
(function () {
  const one = (s, root=document) => root.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  // Only keep public campaign labels, never raw referrers, click IDs or form data.
  const params=new URLSearchParams(location.search);
  const allowed=(value,list)=>list.includes(value)?value:'';
  const sourceNames={facebook:'facebook',fb:'facebook',instagram:'instagram',ig:'instagram',google:'google',whatsapp:'whatsapp'};
  const src=(params.get('utm_source')||'').toLowerCase();
  const refHost=(()=>{try{return new URL(document.referrer).hostname}catch{return ''}})();
  const referred=/(^|\.)facebook\.com$/.test(refHost)?'facebook':/(^|\.)instagram\.com$/.test(refHost)?'instagram':/(^|\.)google\.(com|ae|com\.sa|com\.eg)$/.test(refHost)?'google':'';
  let previous={};
  try{previous=JSON.parse(sessionStorage.getItem('ql-attribution-v6'))||{}}catch{}
  if(!previous.at||Date.now()-previous.at>1800000||src||referred)previous={};
  const source=Object.hasOwn(sourceNames,src)?sourceNames[src]:referred||previous.source;
  const channelCode=allowed(source,Object.values(sourceNames))||'other';
  const marketCode=allowed(document.body.dataset.market||previous.market,['sa','ae','eg'])||'general';
  const campaign=allowed(params.get('utm_campaign')||previous.campaign,['repair_tools','sa_microscopes','ae_thermal','eg_tools'])||'none';
  const medium=allowed(params.get('utm_medium')||previous.medium,['paid_social','organic_social','social','cpc','email'])||'unknown';
  const creative=allowed(params.get('utm_content')||previous.creative,['video','catalog','reel','page','demo','post'])||'none';
  const attribution={entry_channel:channelCode,market_code:marketCode,ql_campaign:campaign,ql_medium:medium,ql_creative:creative};
  try{sessionStorage.setItem('ql-attribution-v6',JSON.stringify({source:channelCode,market:marketCode,campaign,medium,creative,at:Date.now()}))}catch{}
  function campaignRef(){
    if(!['facebook','instagram'].includes(channelCode)||campaign==='none')return '';
    return ['Ref. QL',channelCode==='facebook'?'FB':'IG',medium==='paid_social'?'AD':medium==='organic_social'?'POST':'SOC',campaign,creative,document.documentElement.lang].join('-');
  }
  function measure(event,props={}){
    if(typeof window.gtag==='function')window.gtag('event',event,{...attribution,site_language:document.documentElement.lang,...props});
  }
  document.querySelectorAll('.ql-markets a,.trade-links a').forEach(a=>a.addEventListener('click',()=>measure('market_select',{destination_page:a.pathname.split('/').pop()})));
  let formOrigin='onsite';
  const qlFrame=document.querySelector('iframe.tally-frame');
  if(qlFrame){
    let lastSubmit=0;
    function submitted(){
      const now=Date.now();
      if(now-lastSubmit<5000)return;
      lastSubmit=now;
      measure('generate_lead',{contact_channel:'website_form',placement:formOrigin});
    }
    window.addEventListener('Tally.FormSubmitted',submitted);
    window.addEventListener('message',event=>{
      if(event.origin!=='https://tally.so'||event.source!==qlFrame.contentWindow)return;
      try{
        const message=typeof event.data==='string'?JSON.parse(event.data):event.data;
        if(message?.event==='Tally.FormSubmitted')submitted();
      }catch{}
    });
  }
  const home = one('.hero-cta');
  const detail = one('.pd-cta');
  if (!home && !detail){
    const arPage=document.documentElement.lang==='ar';
    const h1=document.querySelector('h1 .t-en,h1')?.textContent.trim()||'QianLi repair tools';
    document.querySelectorAll('a[href^="https://wa.me/"],a[href^="mailto:"]').forEach(a=>{
      if(a.href.startsWith('https://wa.me/')&&!a.href.includes('?text=')){
        const msg=arPage?'مرحباً ليلى، قرأت مقالكم وأود طلب أسعار الجملة والعينات وقائمة التعبئة وخيارات الشحن. الموضوع: '+h1:'Hi Lyly, I read your article and would like wholesale prices, samples, packing list and shipping options. Topic: '+h1;
        a.href='https://wa.me/85252459362?text='+encodeURIComponent(msg);
      }
      a.addEventListener('click',()=>measure('contact_click',{placement:'article',contact_channel:a.protocol==='mailto:'?'email':'whatsapp'}));
    });
    return;
  }
  const lang = (en,ar) => document.documentElement.lang === 'ar' ? ar : en;
  const title = card => one(card ? 'h3 .t-en' : 'h1 .t-en', card || document)?.textContent.trim() || '';
  const current = detail ? title() : '';
  const pageKey=location.pathname.split('/').pop().replace(/\.html$/,'');
  function buyingTip(){
    switch(pageKey){
      case 'barlow':case 'gorilla':return lang('Please price the 0.5× and 0.7× Barlow lenses separately from the microscope.','يرجى تسعير عدستي Barlow ‏0.5× و0.7× بشكل منفصل عن المجهر.');
      case 'fireeye':case 'zfold':case 'supercamx':case 'supercam2':case 'irw9':
        return lang('Please confirm device compatibility, required software and included mounts or cables.','يرجى تأكيد توافق الجهاز والبرامج المطلوبة والحوامل أو الكابلات المرفقة.');
      case 'flyfish2d':return lang('Please quote the screwdriver types separately and as a set.','يرجى تسعير أنواع المفكات بشكل منفرد وكمجموعة.');
      case '007':return lang('Please confirm the blade and handle references and quote spare blades separately.','يرجى تأكيد رقم الشفرة والمقبض وتسعير الشفرات الاحتياطية بشكل منفصل.');
    }
    if(/^(reball|beestencil|i18mid|isocket|ipmetal|rd02)/.test(pageKey))return lang('Please confirm supported phone models and which stencils or fixtures are included.','يرجى تأكيد موديلات الهواتف المتوافقة والقوالب أو الحوامل المرفقة.');
    if(/^(ibridgea3|dndp|typectest|lt2|88fid|apollo|x12b|calibrator|tagb)$/.test(pageKey))return lang('Please confirm supported devices, adapters and any activation requirements.','يرجى تأكيد الأجهزة المتوافقة والمحولات وأي متطلبات للتفعيل.');
    return lang('Please quote trial and repeat orders separately, including pack size and available variants.','يرجى تسعير الطلب التجريبي وطلبات إعادة التوريد بشكل منفصل مع توضيح عدد القطع في العبوة والخيارات المتوفرة.');
  }
  const tip=detail?buyingTip:null;
  let buyNote;
  if(detail){
    const note=document.createElement('div');
    note.style.cssText='margin:14px 0;padding:14px 16px;border-inline-start:3px solid #0c6b6b;background:#f0f7f7;color:#174647;font-size:14px;line-height:1.55';
    note.innerHTML='<b class="t-en">Included in your WhatsApp quote request</b><b class="t-ar">ضمن طلب عرض السعر عبر واتساب</b><div></div><a style="text-decoration:underline" class="t-en" href="distributors.html#packing">Ask about carton size and shipping</a><a style="text-decoration:underline" class="t-ar" href="distributors-ar.html#packing">اسأل عن أبعاد الكرتون والشحن</a>';
    buyNote=note.querySelector('div');
    note.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
      try{sessionStorage.setItem('ql-pack',JSON.stringify({model:current,time:Date.now()}))}catch(e){}
      measure('packing_request_open',{item_id:pageKey});
    }));
    const summary=one('.pd-info .pd-sum');
    if(summary)summary.after(detail);
    note.className='buying-note';
    if(detail.parentElement)detail.parentElement.append(note);
    measure('view_item',{item_id:pageKey,items:[{item_id:pageKey,item_name:current}]});
  }
  const wa = 'https://wa.me/85252459362';
  const mail = 'mailto:sales@qianlirepairtools.com';
  const topWhatsApp=one('.hdr-actions .btn-wa');
  if(topWhatsApp)topWhatsApp.setAttribute('aria-label','WhatsApp');
  const links = all('a[href="'+wa+'"], a[href="'+mail+'"]');
  const css = document.createElement('style');
  css.textContent = `
    .ql-field{font:inherit;font-size:16px;font-weight:400;width:100%;min-width:0;padding:12px;border:1px solid #b6cece;border-radius:10px;color:#132626;background:white}
    .ql-field:focus{outline:3px solid #b7e4de;border-color:#076762}
    .ql-search{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin:0 0 16px}
    .ql-search input{flex:1 1 270px;max-width:540px}
    .ql-search output{font-size:14px;color:#345959}
    .ql-search button,.ql-form{background:none;border:0;color:#075c59;text-decoration:underline;font:inherit;cursor:pointer}
    .p[hidden],.cat-block[hidden],.ql-search [hidden]{display:none!important}
    #ql-box{margin:auto;width:min(460px,94vw);max-height:92dvh;border:0;border-radius:20px;padding:24px;color:var(--ink);box-shadow:0 24px 80px #00242140}
    #ql-box::backdrop{background:#062f3099}
    body:has(#ql-box[open]){overflow:hidden}
    #ql-box h2{font-size:24px;line-height:1.3;padding-inline-end:36px;letter-spacing:normal}
    #ql-box p{font-size:14px;line-height:1.5;color:#466363;margin:10px 0 16px}
    #ql-box label{display:block;font-size:14px;font-weight:700}
    #ql-box input{margin-top:6px}
    .ql-row{display:grid;grid-template-columns:1fr 1.5fr;gap:12px;margin:14px 0 18px}
    .ql-close{position:absolute;top:12px;inset-inline-end:12px;background:#edf5f5;width:38px;height:38px;border:0;border-radius:50%;font-size:24px;cursor:pointer;color:#104949}
    .ql-action{cursor:pointer;font-family:inherit;border:0;width:100%;display:flex;align-items:center;justify-content:center;background:#0c6b6b;color:white;font-size:15px;min-height:46px;font-weight:700;border-radius:10px;padding:8px;line-height:1.35;text-align:center}
    .ql-wa{background:#107644}
    #ql-box .ql-email{margin-top:9px;background:#eaf5f4;color:#085955}
    .ql-form{display:block;margin:14px auto 0;font-size:14px;padding:5px}
    .ql-dock{display:none}
    @media(max-width:520px){.hero-cta,.pd-cta{flex-direction:column}.hero-cta .btn,.pd-cta .btn{flex:none;min-height:48px;width:100%}}
    @media(max-width:760px){
      .ql-dock{display:grid;grid-template-columns:1fr 1fr;gap:8px;position:fixed;bottom:0;inset-inline:0;z-index:30;padding:9px 12px calc(9px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:#fff;box-shadow:0 -6px 20px #0832320d}
      body{padding-bottom:calc(72px + env(safe-area-inset-bottom))}
      .nav-open .ql-dock,body:has(#ql-box[open]) .ql-dock,.ql-dock[hidden]{display:none}
      .p-foot{gap:5px;flex-wrap:wrap}
      .p-foot .btn{padding:0 4px;font-size:13px;white-space:normal;line-height:1.2;text-align:center}
      .p-foot .btn svg{display:none}
      .p-body{padding:12px}
      .p-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
      #ql-box{padding:20px 16px}
    }`;
  document.head.append(css);
  const box = document.createElement('dialog');
  box.id = 'ql-box';
  box.setAttribute('aria-labelledby','ql-heading');
  box.innerHTML = `<button class="ql-close" type="button">×</button>
    <h2 id="ql-heading"></h2><p></p>
    <label><span></span><input class="ql-field" dir="auto" maxlength="180"></label>
    <div class="ql-row"><label><span></span><input class="ql-field" inputmode="numeric" maxlength="10" dir="auto"></label>
    <label><span></span><input class="ql-field" dir="auto" maxlength="65" autocomplete="country-name"></label></div>
    <button type="button" class="ql-action ql-wa"></button>
    <button type="button" class="ql-action ql-email"></button><button type="button" class="ql-form"></button>`;
  document.body.append(box);
  const [product,qty,country] = box.querySelectorAll('input');
  const dock = document.createElement('div');
  dock.className='ql-dock';
  dock.innerHTML='<a class="ql-action" href="#quote"></a><a class="ql-action ql-wa" target="_blank" rel="noopener"></a>';
  document.body.append(dock);
  const form = one('#quote');
  if (form && 'IntersectionObserver' in window) {
    const heroActions=one('.ql-home .hero-cta');
    const visible=new Set();
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));
      dock.hidden=visible.size>0;
    });
    observer.observe(form);
    if(heroActions){dock.hidden=true;observer.observe(heroActions)}
  }
  function message(model,amount='',place='') {
    return [lang('Hi Lyly, could you send me wholesale pricing for QianLi repair tools?', 'مرحباً ليلى، أود معرفة أسعار الجملة لأدوات صيانة الهواتف من QianLi.'),
      model && model===current && tip ? tip() : '',
      model && lang('Product: ','المنتج: ')+model,
      amount && lang('Quantity: ','الكمية: ')+amount,
      place && lang('Ship to: ','بلد الشحن: ')+place,
      lang('Please include samples, the wholesale price list, minimum order, packing list, lead time and shipping options.', 'يرجى توضيح العينات وقائمة أسعار الجملة والحد الأدنى للطلب وقائمة التعبئة ومدة التجهيز وخيارات الشحن.'),
      campaignRef()
    ].filter(Boolean).join('\n');
  }
  function target(isWA,model,amount,place) {
    const body=encodeURIComponent(message(model,amount,place));
    return isWA ? wa+'?text='+body : mail+'?subject='+encodeURIComponent(lang('Wholesale quote – ','طلب عرض سعر بالجملة – ')+(model||'QianLi'))+'&body='+body;
  }
  // Only send fixed placement names and public catalogue IDs to GA4.
  function track(event,channel,placement,id){
    if(typeof window.gtag==='function')window.gtag('event',event,{
      ...attribution,contact_channel:channel,placement,item_id:id,site_language:document.documentElement.lang
    });
  }
  function context(a){
    const card=a.closest('article.p');
    if(a.classList.contains('feature-price'))return ['spotlight',one('.feature-slide:not([hidden])').getAttribute('href')];
    if(a.dataset.plan)return ['stock_list','plan_'+a.dataset.plan];
    if(a.classList.contains('cert-action'))return ['factory','documentation'];
    return [card?'card':dock.contains(a)?'mobile_bar':a.closest('.hero-cta')?'hero':a.closest('.pd-cta')?'detail':'page',
      card?one('h3 a',card)?.getAttribute('href')?.split('#')[0]:current?location.pathname.split('/').pop():'catalog'];
  }
  let origin=['page','catalog'];
  [...links,dock.lastElementChild].forEach(a=>a.addEventListener('click',()=>{
    track('contact_click',a.href.startsWith(wa)?'whatsapp':'email',...context(a));
  }));
  function launch(isWA){
    const args=[product,qty,country].map(x=>x.value.trim());
    const url=origin[0]==='factory' ? (isWA?wa+'?text=':mail+'?subject=QianLi%20documentation&body=')+
      encodeURIComponent([lang('Please send the available CE / FCC documents for my models.','يرجى إرسال وثائق CE / FCC المتاحة للطرازات المطلوبة.'),...args,campaignRef()].filter(Boolean).join('\n')):target(isWA,...args);
    if(isWA)window.open(url,'_blank','noopener');
    else location.href=url;
    track('contact_click',isWA?'whatsapp':'email','dialog_'+origin[0],origin[1]);
  }
  one('.ql-wa',box).onclick=()=>launch(true);
  one('.ql-email',box).onclick=()=>launch(false);
  one('.ql-close',box).onclick=()=>box.close();
  // Keep the draft outside the third-party form and out of analytics.
  let bridge,summary,copy,help,result,guide;
  if(qlFrame){
    bridge=document.createElement('details');
    bridge.className='ql-handoff';
    bridge.style.cssText='background:#eff9f8;color:#123d3b;padding:16px;margin-bottom:22px;border-radius:14px;scroll-margin-top:110px;text-align:start;font-size:15px;line-height:1.55';
    bridge.innerHTML='<summary style="cursor:pointer;font-weight:700"></summary><p style="margin:10px 0"></p><textarea dir="auto" rows="5" style="display:block;width:100%;background:white;color:#123d3b;padding:10px;border:1px solid #99beba;border-radius:8px;font:inherit;font-size:16px"></textarea><button type="button" style="background:#075c59;color:white;border:none;border-radius:9px;margin:10px 0;padding:12px 17px;font:inherit;cursor:pointer"></button> <output aria-live="polite"></output><div dir="rtl" style="text-align:right">املأ النموذج الإنجليزي أدناه باسمك واسم المتجر، ثم البريد الإلكتروني أو رقم واتساب. اختر نوع النشاط وفئات المنتجات. سؤال كيف عرفت بنا اختياري. الصق طلبك في خانة الكمية وبلد الشحن، ثم اضغط على Submit لإرساله.</div>';
    qlFrame.before(bridge);
    summary=one('textarea',bridge);copy=one('button',bridge);result=one('output',bridge);guide=one('div',bridge);help=one('p',bridge);
    summary.value=current?message(current):'';
    summary.oninput=()=>{result.textContent=''};
    copy.onclick=async()=>{
      if(!summary.value.trim()){summary.focus();return}
      try{
        await navigator.clipboard.writeText(summary.value);
        result.textContent=lang('Copied. Paste below before submitting.','تم النسخ. الصق النص أدناه قبل الإرسال.');
      }catch{
        summary.focus();summary.select();
        result.textContent=lang('Copy the selected text manually.','انسخ النص المحدد يدوياً.');
      }
    };
    try{
      const raw=sessionStorage.getItem('ql-inquiry');
      sessionStorage.removeItem('ql-inquiry');
      const draft=JSON.parse(raw);
      if(location.hash==='#quote'&&draft&&Date.now()-draft.time<120000&&typeof draft.body==='string'){
        if(['repair_kits','distributor'].includes(draft.placement))formOrigin=draft.placement;
        summary.value=draft.body;bridge.open=true;
        window.addEventListener('load',()=>requestAnimationFrame(()=>bridge.scrollIntoView()),{once:true});
      }
    }catch{}
  }
  one('.ql-form',box).onclick=()=>{
    if(bridge){
      formOrigin='onsite';
      const fields=[product,qty,country].map(f=>f.value.trim());
      summary.value=origin[0]==='factory'?[lang('Please send the available CE / FCC documents for my models.','يرجى إرسال وثائق CE / FCC المتاحة للطرازات المطلوبة.'),...fields,campaignRef()].filter(Boolean).join('\n'):message(...fields);
      result.textContent='';bridge.open=true;
    }
    box.close();
    track("contact_click","website_form",...origin);
    if(bridge)bridge.scrollIntoView();else if(form) form.scrollIntoView(); else location.href='index.html#quote';
  };
  function openQuote(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!box.showModal)return;
    e.preventDefault();
    const card=e.currentTarget.closest('article.p');
    const model=e.currentTarget.dataset.models||(card?title(card):current);
    if(product.value!==model)qty.value='';
    product.value=model;
    origin=context(e.currentTarget);
    if(origin[0]==='factory')product.value='';
    one('.ql-row label',box).hidden=origin[0]==='factory';
    one('.ql-row',box).style.gridTemplateColumns=origin[0]==='factory'?'1fr':'';
    if(origin[0]==='factory')qty.value='';
    product.placeholder=origin[0]==='factory'?'Gorilla 6558, Fire Eye Ultra':lang('e.g. Gorilla 6558 or thermal camera','مثلاً Gorilla 6558 أو كاميرا حرارية');
    one('h2',box).textContent=origin[0]==='factory'?lang('Request documents','اطلب الوثائق'):lang('Get a wholesale quote','اطلب عرض سعر بالجملة');
    box.showModal();
    track("quote_open","dialog",...origin);
    one('.ql-close',box).focus();
  }
  [...all('[data-models],.p-foot a[href$="#quote"],.hero-cta a[href="#quote"],.pd-cta a[href="#quote"]'),dock.firstElementChild]
    .forEach(a=>a.addEventListener('click',openQuote));
  const filters=one('.filters');
  const cards=all('.cat-block article.p');
  let search,refresh;
  if(filters && cards.length){
    const bar=document.createElement('div');
    bar.className='ql-search';
    bar.innerHTML='<input class="ql-field" type="search" maxlength="80"><output aria-live="polite"></output><button type="button" hidden></button>';
    filters.before(bar);
    search=one('input',bar);
    const clear=one('button',bar);
    const normalize=s=>s.toLowerCase().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16)).replace(/[أإآ]/g,'ا').replace(/[^a-z0-9\u0600-\u06ff]/g,'');
    const index=cards.map(c=>[c,normalize(c.textContent)]);
    refresh=()=>{
      const terms=search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
      let count=0;
      index.forEach(([c,t])=>{
        c.hidden=!terms.every(q=>t.includes(q));
        if(!c.hidden)count++;
      });
      const selected=one('.filters .on')?.dataset.filter||'all';
      all('.cat-block').forEach(b=>{
        b.hidden=terms.length?!one('article.p:not([hidden])',b):selected!=='all'&&selected!==b.dataset.cat;
        const label=one('.cat-block-head > span',b);
        if(label)label.hidden=!!terms.length;
      });
      clear.hidden=!search.value;
      clear.textContent=lang('Clear','مسح');
      one('output',bar).textContent=!terms.length?'':count?lang(count===1?'1 match':count+' matches','عدد النتائج '+count):lang('No matches. Try a shorter model name.','لا توجد نتائج. جرّب اسماً أقصر.');
    };
    search.oninput=()=>{if(search.value)all('.filters [data-filter]').forEach(b=>b.classList.toggle('on',b.dataset.filter==='all'));refresh()};
    clear.onclick=()=>{search.value='';refresh();search.focus()};
    all('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
      search.value='';refresh()
    }));
  }
  function localize(){
    all('a.socket11').forEach(a=>a.href=lang('isocket-18-pro.html','isocket-18-pro-ar.html')+a.hash);
    if(bridge){
      bridge.dir=lang('ltr','rtl');
      guide.hidden=lang(true,false);
      if(!guide.hidden)bridge.open=true;
      one('summary',bridge).textContent=lang('Review or copy your request','مراجعة طلبك وشرح النموذج الإنجليزي');
      help.textContent=lang('Copy your request and paste it into “Estimated Order Quantity & Target Country” below. Submit the form to send it.','انسخ طلبك والصقه في خانة Estimated Order Quantity & Target Country أدناه.');
      summary.setAttribute('aria-label',lang('Request details','تفاصيل الطلب'));
      summary.placeholder=lang('Model, quantity and destination','الطراز والكمية وبلد الشحن');
      copy.textContent=lang('Copy request','نسخ الطلب');
    }
    if(buyNote)buyNote.textContent=tip();
    function set(s,en,ar){const el=one(s,box);if(el)el.textContent=lang(en,ar)}
    set('h2','Get a wholesale quote','اطلب عرض سعر بالجملة');
    set('p','Add what you know — all fields are optional. Ask about samples, the wholesale price list, packing list and shipping options, then send via WhatsApp or email.','كل الحقول اختيارية. اسأل عن العينات وقائمة أسعار الجملة وقائمة التعبئة وخيارات الشحن، ثم أرسل عبر واتساب أو البريد.');
    set('label span','Model or tool','الطراز أو الأداة');
    set('.ql-row label span','Quantity','الكمية');
    set('.ql-row label:last-child span','Ship to','بلد الشحن');
    set('.ql-wa','Continue to WhatsApp','المتابعة عبر واتساب');
    set('.ql-email','Open email draft','فتح مسودة بريد إلكتروني');
    set('.ql-form','Use the website form instead','استخدام نموذج الموقع بالإنجليزية');
    one('.ql-close',box).ariaLabel=lang('Close','إغلاق');
    product.placeholder=lang('e.g. Gorilla 6558 or thermal camera','مثلاً Gorilla 6558 أو كاميرا حرارية');
    qty.placeholder=lang('e.g. 10','مثلاً 10');
    country.placeholder=lang('Country or region','البلد أو المنطقة');
    dock.firstElementChild.textContent=lang('Get a quote','اطلب عرض سعر');
    dock.lastElementChild.textContent=lang('WhatsApp','واتساب');
    [...links,dock.lastElementChild].forEach(a=>{
      const card=a.closest('article.p');
      const model=card?title(card):current;
      a.href=target(a.classList.contains('ql-wa')||a.href.startsWith(wa),model);
      if(card)a.setAttribute('aria-label',lang('WhatsApp about ','استفسر عبر واتساب عن ')+model);
    });
    document.querySelectorAll('a[href="https://wa.me/85252459362"]').forEach(a=>{
      a.href=target(true,current);
    });
    if(search){
      search.placeholder=lang('Search all tools by model or keyword','ابحث عن أداة بالاسم أو الطراز');
      search.setAttribute('aria-label',search.placeholder);
      refresh();
    }
  }
  if(home){
    all('.buyer-proof a,.home-paths a').forEach(a=>a.addEventListener('click',()=>{
      measure('buyer_navigation',{destination_page:a.getAttribute('href'),placement:a.closest('.buyer-proof')?'proof':'hero'});
    }));
    const slides=all('.feature-slide');
    const controls=one('.stepper');
    if(controls && slides.length>1){
      let index=0;
      controls.hidden=false;
      controls.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
        slides[index].hidden=true;
        index=(index+Number(b.dataset.step)+slides.length)%slides.length;
        const active=slides[index];
        one('img',active).loading='eager';
        active.hidden=false;
        const price=one('.feature-price');
        if(price)price.dataset.models=one('strong',active).textContent.trim();
        one('span[dir]',controls).textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
        measure('featured_select',{item_id:active.getAttribute('href')});
      }));
    }
  }

  // Single mobile dock (.ql-dock above); duplicate .mobile-cta removed 2027-01-01 narrow recheck.
  localize();
  new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();


// RFQ optional fields: trade term / expected delivery / configuration.
// Injected into the website inquiry form so every product page shares one
// implementation. All three fields are optional; values are submitted with
// the form (Web3Forms) and included in the email subject via the full
// product name in the models field.
(function () {
  var form = document.getElementById('inquiry-form');
  if (!form || form.querySelector('[name="trade_term"]')) return;
  // Pilot verified on Gorilla 2026-12-31; now site-wide.
  var L = {
    trade: { en: 'Trade term (optional)', ar: 'شرط التجارة (اختياري)', es: 'Incoterm (opcional)', zh: '贸易条款（选填）' },
    delivery: { en: 'Expected delivery (optional)', ar: 'موعد التسليم المتوقع (اختياري)', es: 'Entrega esperada (opcional)', zh: '期望交期（选填）' },
    config: { en: 'Configuration / set needed (optional)', ar: 'التجهيز / الطقم المطلوب (اختياري)', es: 'Configuración / kit necesario (opcional)', zh: '规格 / 配置需求（选填）' },
    select: { en: 'Select…', ar: 'اختر…', es: 'Seleccionar…', zh: '请选择…' },
    notSure: { en: 'Not sure yet', ar: 'غير متأكد بعد', es: 'Aún no estoy seguro', zh: '还不确定' },
    d15: { en: 'Within 15 working days', ar: 'خلال 15 يوم عمل', es: 'En 15 días laborables', zh: '15 个工作日内' },
    d2025: { en: '20–25 working days', ar: '20–25 يوم عمل', es: '20–25 días laborables', zh: '20–25 个工作日' },
    d30: { en: '30+ working days', ar: 'أكثر من 30 يوم عمل', es: 'Más de 30 días laborables', zh: '30 个工作日以上' },
    flexible: { en: 'Flexible', ar: 'مرن', es: 'Flexible', zh: '时间灵活' },
    configPh: { en: 'e.g. Set 2, with 0.5X CTV', ar: 'مثال: الطقم 2 مع CTV ‏0.5X', es: 'p. ej. Kit 2, con CTV 0.5X', zh: '例如：套装 2，配 0.5X CTV' }
  };
  function spans(key) {
    return ['en', 'ar', 'es', 'zh'].map(function (l) {
      return '<span class="t-' + l + '">' + L[key][l] + '</span>';
    }).join('');
  }
  function options(list) {
    return list.map(function (o) {
      return '<option value="' + o[0] + '" data-i18n="' + o[1] + '"></option>';
    }).join('');
  }
  var wrap = document.createElement('div');
  wrap.innerHTML =
    '<div class="row">' +
    '<label>' + spans('trade') + '<select name="trade_term">' +
    options([['', 'select'], ['EXW', ''], ['FOB Shenzhen', ''], ['CIF', ''], ['DDP', ''], ['Not sure yet', 'notSure']]) +
    '</select></label>' +
    '<label>' + spans('delivery') + '<select name="expected_delivery">' +
    options([['', 'select'], ['Within 15 working days', 'd15'], ['20-25 working days', 'd2025'], ['30+ working days', 'd30'], ['Flexible', 'flexible']]) +
    '</select></label></div>' +
    '<label>' + spans('config') + '<input name="configuration" maxlength="180"></label>';
  var fieldset = form.querySelector('fieldset');
  var message = form.querySelector('textarea[name="message"]');
  var anchor = fieldset || (message && message.closest('label'));
  while (wrap.firstChild) {
    if (anchor) form.insertBefore(wrap.firstChild, anchor);
    else form.appendChild(wrap.firstChild);
  }
  var configInput = form.querySelector('[name="configuration"]');
  function localize() {
    var lang = document.documentElement.lang || 'en';
    if (!L.select[lang]) lang = 'en';
    form.querySelectorAll('option[data-i18n]').forEach(function (o) {
      var key = o.getAttribute('data-i18n');
      o.textContent = key && L[key] ? L[key][lang] : o.value;
    });
    if (configInput) configInput.placeholder = L.configPh[lang];
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // Carry the full product name into the submission (subject + body).
  var h1 = document.querySelector('h1 .t-en') || document.querySelector('h1');
  var fullName = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '';
  var models = form.querySelector('#inq-models, [name="models"]');
  if (fullName && models && models.value && fullName.toLowerCase().indexOf(models.value.trim().toLowerCase()) !== -1) {
    models.value = fullName;
    var hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = 'product_full_name';
    hidden.value = fullName;
    form.appendChild(hidden);
  }
})();


// Measurement (card 17): UTM/source capture on the inquiry form,
// source codes on WhatsApp/email links, warranty line + catalog link.
(function () {
  var pageKey = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  function lang() { return document.documentElement.lang || 'en'; }
  function clean(v) { return String(v || '').slice(0, 80).replace(/[^\w\-./ ]/g, ''); }
  var params = new URLSearchParams(location.search);
  var utm = {};
  try { utm = JSON.parse(sessionStorage.getItem('ql-utm') || '{}'); } catch (e) {}
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
    if (params.get(k)) utm[k] = clean(params.get(k));
  });
  try { sessionStorage.setItem('ql-utm', JSON.stringify(utm)); } catch (e) {}
  var refHost = '';
  try { refHost = new URL(document.referrer).hostname; } catch (e) {}
  function sourceCode(channel) {
    return 'QL-' + channel + '-' + pageKey + '-' + lang() + (utm.utm_source ? '-' + utm.utm_source : '');
  }
  var form = document.getElementById('inquiry-form');
  if (form && !form.querySelector('[name="source_code"]')) {
    var hidden = {
      source_code: sourceCode('WEB'),
      utm_source: utm.utm_source || '', utm_medium: utm.utm_medium || '',
      utm_campaign: utm.utm_campaign || '', utm_content: utm.utm_content || '',
      utm_term: utm.utm_term || '', referrer_host: refHost,
      landing_page: location.pathname
    };
    Object.keys(hidden).forEach(function (k) {
      if (!hidden[k]) return;
      var i = document.createElement('input');
      i.type = 'hidden'; i.name = k; i.value = hidden[k];
      form.appendChild(i);
    });
    // Warranty sentence + catalog link under the submit button.
    var note = document.createElement('p');
    note.className = 'rfq-note';
    note.style.cssText = 'font-size:13.5px;color:#466363;line-height:1.55;margin:0';
    note.innerHTML =
      '<span class="t-en">Warranty: 1 year on electrical tools — terms confirmed with your quote.</span>' +
      '<span class="t-ar">الضمان: سنة واحدة على الأدوات الكهربائية — تُؤكَّد الشروط مع عرض السعر.</span>' +
      '<span class="t-es">Garantía: 1 año en herramientas eléctricas; condiciones confirmadas con su cotización.</span>' +
      '<span class="t-zh">质保：电器类工具 1 年质保，条款随报价确认。</span> ' +
      '<a href="catalog.html" style="text-decoration:underline;font-weight:700">' +
      '<span class="t-en">View / download the full catalog</span>' +
      '<span class="t-ar">عرض / تنزيل الكتالوج الكامل</span>' +
      '<span class="t-es">Ver / descargar el catálogo completo</span>' +
      '<span class="t-zh">查看 / 下载完整目录册</span></a>';
    var status = document.getElementById('inquiry-status');
    if (status) status.after(note); else form.appendChild(note);
    note.querySelector('a').addEventListener('click', function () {
      if (typeof gtag === 'function') gtag('event', 'catalog_click', { placement: pageKey, contact_channel: 'catalog' });
    });
  }
  // Append a source code to WhatsApp / email links at click time.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"],a[href^="mailto:"]');
    if (!a) return;
    try {
      var url = new URL(a.href);
      if (a.href.indexOf('https://wa.me/') === 0) {
        var text = url.searchParams.get('text') || '';
        if (text.indexOf('Ref: QL-WA-') === -1) {
          url.searchParams.set('text', (text ? text + '\n' : '') + 'Ref: ' + sourceCode('WA'));
          a.href = url.toString();
        }
      } else {
        var body = url.searchParams.get('body') || '';
        if (body.indexOf('Ref: QL-EM-') === -1) {
          url.searchParams.set('body', (body ? body + '\n' : '') + 'Ref: ' + sourceCode('EM'));
          a.href = url.toString();
        }
      }
    } catch (err) {}
  }, true);
})();

// Power Supply category nav entry (fix power-supply.html 404 orphan)
(function(){try{
  if(document.querySelector('a[href="power-supply.html"]'))return;
  var dd=document.querySelector('.nav .dd'); 
  if(dd){var a=document.createElement('a');a.className='dd-item';a.href='power-supply.html';a.innerHTML='<div><b><span class="t-en">Power Supply</span><span class="t-ar">مصدر الطاقة</span><span class="t-es">Alimentación</span><span class="t-zh">电源诊断</span></b><span><span class="t-en">DC diagnosis & charging</span><span class="t-zh">直流诊断与充电检测</span></span></div>';var cta=dd.querySelector('.dd-cta');cta?dd.insertBefore(a,cta):dd.appendChild(a);}
  var dr=document.getElementById('drawer');
  if(dr){var d=document.createElement('a');d.className='sub';d.href='power-supply.html';d.innerHTML='<span class="t-en">Power Supply</span><span class="t-ar">مصدر الطاقة</span><span class="t-es">Alimentación</span><span class="t-zh">电源诊断</span>';dr.appendChild(d);}
}catch(e){}})();

// P2 SEO/a11y: descriptive alt for category & thumbnail images shipped with empty alt.
(function(){var names={optical:'Optical inspection microscopes',thermal:'PCB thermal cameras',reball:'Reballing platforms and stencils',diagnostics:'Board diagnostics tools',testing:'Phone testing tools',disassembly:'Phone disassembly tools',rework:'Soldering and rework tools',laser:'Laser repair tools',workshop:'Phone repair workshop tools',display:'Display repair tools',factory:'QianLi Shenzhen factory',gorilla:'QianLi Gorilla 6558 trinocular microscope',fireeye:'QianLi Fire Eye Ultra thermal camera',typectest:'QianLi USB-C charging tester',ibridgea3:'QianLi iBridge A3 charging port tester',reball12:'QianLi iPhone 12 reballing platform',reball13:'QianLi iPhone 13 reballing platform',reball14:'QianLi iPhone 14 reballing platform','hero-omnistation':'QianLi Omnistation repair workstation'};
document.querySelectorAll('img[alt=""]').forEach(function(img){var src=img.getAttribute('src')||'';var key=src.split('/').pop().replace(/\.(webp|jpg|jpeg|png|svg)$/i,'');if(names[key])img.alt=names[key];});})();
