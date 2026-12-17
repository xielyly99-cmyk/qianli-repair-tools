(() => {
  // Campaign attribution is limited to a short allowlist. No form values in events.
  const qlParams = new URLSearchParams(location.search);
  const knownSource = {facebook:'facebook',fb:'facebook',instagram:'instagram',ig:'instagram',google:'google',whatsapp:'whatsapp'};
  const src = (qlParams.get('utm_source')||'').toLowerCase();
  const originSite = /(^|\.)facebook\.com$/.test((document.referrer.split('/')[2]||''))?'facebook':'';
  let channelCode = Object.hasOwn(knownSource,src)?knownSource[src]:originSite;
  let marketCode = document.body.dataset.market||'';
  try{
    if(channelCode)sessionStorage.setItem('ql-source',channelCode);
    else channelCode=sessionStorage.getItem('ql-source')||'';
    if(marketCode)sessionStorage.setItem('ql-market',marketCode);
    else marketCode=sessionStorage.getItem('ql-market')||'';
  }catch(e){}
  if(!['sa','ae','eg'].includes(marketCode))marketCode='general';
  if(!['facebook','instagram','google','whatsapp'].includes(channelCode))channelCode='other';
  const attribution={entry_channel:channelCode,market_code:marketCode};
  function measure(event,props={}){
    if(typeof window.gtag==='function')window.gtag('event',event,{...attribution,site_language:document.documentElement.lang,...props});
  }
  document.querySelectorAll('.ql-markets a,.trade-links a').forEach(a=>a.addEventListener('click',()=>measure('market_select',{destination_page:a.pathname.split('/').pop()})));
  if(document.querySelector('iframe.tally-frame')) {
    window.addEventListener('Tally.FormSubmitted',()=>measure('generate_lead',{contact_channel:'website_form'}));
  }
  const lang = document.documentElement.lang;
  const ar = lang === 'ar';
  const t = (en, arabic) => ar ? arabic : en;
  const panel = document.querySelector('#request');
  const el = id => document.getElementById(id);
  if(location.hash==='#sample')el('intent').value='sample';
  if(location.hash==='#partner')el('intent').value='partner';
  if(location.hash==='#packing')el('intent').value='packing';
  const placement=document.body.dataset.page||'distributor';
  measure('wholesale_view',{placement});
  const fields=['intent','models','qty','country'];
  const topics=Array.from(panel.querySelectorAll('input[type=checkbox]'));
  const switcher=document.querySelector('nav a[hreflang]');
  const buttons=Array.from(document.querySelectorAll('.ql-add'));
  function syncButtons(){
    const items=el('models').value.split(/[,،]/).map(s=>s.trim().toLowerCase());
    buttons.forEach(button=>{
      const on=items.includes(button.dataset.model.toLowerCase());
      button.setAttribute('aria-pressed',String(on));
      button.textContent=on?t('Remove','إزالة'):t('+ Add','+ أضف');
      button.setAttribute('aria-label',button.textContent+' '+button.dataset.model);
    });
  }
  // Hand off an unfinished draft only for an explicit language switch in this tab.
  try{
    const pack=JSON.parse(sessionStorage.getItem('ql-pack')||'null');
    sessionStorage.removeItem('ql-pack');
    if(pack && location.hash==='#packing' && Date.now()-pack.time<60000)el('models').value=pack.model.slice(0,140);
    const key='ql-draft';
    const previous=JSON.parse(sessionStorage.getItem(key)||'null');
    sessionStorage.removeItem(key);
    if(previous && previous.path===location.pathname && Date.now()-previous.time<60000){
      fields.forEach(k=>el(k).value=previous[k]);
      topics.forEach((input,i)=>input.checked=previous.checks[i]);
    }
    switcher.addEventListener('click',()=>{
      const draft={path:switcher.pathname,time:Date.now(),checks:topics.map(x=>x.checked)};
      fields.forEach(k=>draft[k]=el(k).value);
      try{sessionStorage.setItem(key,JSON.stringify(draft))}catch(e){}
    });
  }catch(e){}
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const field=el('models');
    const items=field.value.split(/[,،]/).map(x=>x.trim()).filter(Boolean);
    const pos=items.findIndex(v=>v.toLowerCase()===button.dataset.model.toLowerCase());
    if(pos<0)items.push(button.dataset.model);else items.splice(pos,1);
    field.value=items.join(', ');
    field.dispatchEvent(new Event('input',{bubbles:true}));
    if(pos<0)measure('model_select',{item_id:button.dataset.model,placement});
  }));
  el('models').addEventListener('input',syncButtons);
  syncButtons();
  const formLink=panel.querySelector('a[href*="#quote"]');
  if(formLink)formLink.addEventListener('click',()=>track('contact_click','website_form'));
  document.querySelectorAll('footer a[href^="mailto:"], footer a[href^="https://wa.me/"]').forEach(a=>a.addEventListener('click',()=>track('contact_click',a.protocol==='mailto:'?'email':'whatsapp')));
  function track(event,channel){
    if(typeof window.gtag==='function')window.gtag('event',event,{
      ...attribution,placement, contact_channel:channel,site_language:lang,
      request_type:el('intent').value
    });
  }
  panel.addEventListener('input',()=>track('quote_open','distributor'),{once:true});
  function prepare(){
    const topics = Array.from(panel.querySelectorAll('input:checked'),x=>x.value);
    const value = id => el(id).value.trim();
    const request = el('intent').selectedOptions[0].textContent;
    return [t('Hi Lyly, I’m interested in QianLi repair tools.','مرحباً ليلى، أنا مهتم بأدوات صيانة الهواتف من QianLi.'),
      request,
      el('intent').value==='packing' && t('Please include carton dimensions, gross weight and packing photos if available.','يرجى إرفاق أبعاد الكرتون والوزن الإجمالي وصور التعبئة إن توفرت.'),
      topics.length ? t('Categories: ','الفئات: ')+topics.join(t(', ','، ')) : '',
      value('models') && t('Models: ','الطرازات: ')+value('models'),
      value('qty') && t('Quantity: ','الكمية: ')+value('qty'),
      value('country') && t('Destination: ','الوجهة: ')+value('country'),
      t('Please include price breaks, minimum order by model and lead time.','يرجى توضيح أسعار الكميات والحد الأدنى للطلب لكل طراز ومدة التجهيز.'),
      value('country') && t('Please also estimate shipping.','يرجى تقدير تكلفة الشحن أيضاً.')
    ].filter(Boolean).join('\n');
  }
  el('wa').onclick=()=>{
    window.open('https://wa.me/85252459362?text='+encodeURIComponent(prepare()),'_blank','noopener');
    track('contact_click','whatsapp');
  };
  el('email').onclick=()=>{
    location.href='mailto:xielyly99@gmail.com?subject='+encodeURIComponent('QianLi | '+el('intent').selectedOptions[0].textContent)+'&body='+encodeURIComponent(prepare());
    track('contact_click','email');
  };
  document.querySelectorAll('a[href$=".html"],a[href*=".html#"]').forEach(a=>{
    a.addEventListener('click',()=>{try{localStorage.setItem('qianli-lang',a.hreflang||lang)}catch(e){}});
  });
})();
