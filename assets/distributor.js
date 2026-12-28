(() => {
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
  const qlFrame=document.querySelector('iframe.tally-frame');
  if(qlFrame){
    let lastSubmit=0;
    function submitted(){
      const now=Date.now();
      if(now-lastSubmit<5000)return;
      lastSubmit=now;
      measure('generate_lead',{contact_channel:'website_form'});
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
  if(el('outlet'))fields.push('outlet');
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
      fields.forEach(k=>{if(typeof previous[k]==='string')el(k).value=previous[k]});
      topics.forEach((input,i)=>input.checked=previous.checks[i]);
    }
    function handoff(link,partner){
      if(!link)return;
      link.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
        const draft={path:link.pathname,time:Date.now(),checks:topics.map(x=>x.checked)};
        fields.forEach(k=>draft[k]=el(k).value);
        if(partner)draft.intent='partner';
        try{sessionStorage.setItem(key,JSON.stringify(draft))}catch(e){}
      });
    }
    handoff(switcher,false);
    handoff(document.querySelector('.resell a[href$="#partner"]'),true);
    handoff(document.querySelector('.intro a[href^="repair-kits"]'),false);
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
  if(el('reseller')){
    const toggle=()=>el('reseller').hidden=el('intent').value!=='partner';
    toggle();
    el('intent').addEventListener('change',toggle);
    el('join-trade').addEventListener('click',()=>{
      el('intent').value='partner';
      toggle();
      el('intent').dispatchEvent(new Event('input',{bubbles:true}));
      measure('partner_select',{placement});
    });
  }
  const pairs=[...document.querySelectorAll('.pair[data-kit]')];
  if(pairs.length){
    const field=el('models');
    const list=()=>field.value.split(/[,،]/).map(v=>v.trim()).filter(Boolean);
    const key=v=>v.toLowerCase();
    function syncPairs(){
      const items=list().map(key);
      pairs.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.list.split('|').every(v=>items.includes(key(v)))));
      el('total').textContent=items.length?'('+items.length+')':'';
    }
    field.addEventListener('input',syncPairs);
    syncPairs();
    for(const btn of pairs)btn.addEventListener('click',()=>{
      const items=list(), models=btn.dataset.list.split('|');
      const remove=models.every(m=>items.map(key).includes(key(m)));
      const updated=remove?items.filter(v=>!models.map(key).includes(key(v))):items.concat(models.filter(m=>!items.map(key).includes(key(m))));
      field.value=updated.join(', ');
      field.dispatchEvent(new Event('input',{bubbles:true}));
      measure(remove?'kit_remove':'kit_select',{placement,kit_id:btn.dataset.kit,model_count:updated.length});
    });
  }
  const stockButton=document.querySelector('.market-shortlist');
  if(stockButton){
    stockButton.addEventListener('click',()=>{
      const field=el('models');
      const selected=field.value.split(/[,،]/).map(s=>s.trim()).filter(Boolean);
      for(const item of stockButton.dataset.list.split('|')){
        if(!selected.some(s=>s.toLowerCase()===item.toLowerCase()))selected.push(item);
      }
      field.value=selected.join(', ');
      field.dispatchEvent(new Event('input',{bubbles:true}));
      measure('shortlist_add',{placement,model_count:selected.length});
      field.focus({preventScroll:true});
      field.scrollIntoView({block:'center'});
    });
  }
  const formLink=panel.querySelector('a[href*="#quote"]');
  if(formLink)formLink.addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      try{sessionStorage.setItem('ql-inquiry',JSON.stringify({time:Date.now(),body:prepare(),placement}))}catch{}
    }
    track('contact_click','website_form');
  });
  function track(event,channel){
    if(typeof window.gtag==='function')window.gtag('event',event,{
      ...attribution,placement, contact_channel:channel,site_language:lang,
      request_type:el('intent').value,
      quote_detail:['models','qty','country'].every(k=>el(k).value.trim())?'model_qty_destination':'partial'
    });
  }
  panel.addEventListener('input',()=>track('quote_open','distributor'),{once:true});
  function prepare(){
    const topics = Array.from(panel.querySelectorAll('input:checked'),x=>x.value);
    const value = id => el(id).value.trim();
    const request = el('intent').selectedOptions[0].textContent;
    return [t('Hi Lyly, I’m interested in QianLi repair tools.','مرحباً ليلى، أنا مهتم بأدوات صيانة الهواتف من QianLi.'),
      request,
      el('intent').value==='partner' && t('Please include reseller terms, sample pricing and any requirements for my market.','يرجى توضيح شروط التوزيع وسعر العينات وأي متطلبات خاصة بسوقي.'),
      el('intent').value==='partner' && el('outlet')?.value && t('Sales channel: ','قناة البيع: ')+el('outlet').selectedOptions[0].textContent,
      el('intent').value==='packing' && t('Please include carton dimensions, gross weight and packing photos if available.','يرجى إرفاق أبعاد الكرتون والوزن الإجمالي وصور التعبئة إن توفرت.'),
      topics.length ? t('Categories: ','الفئات: ')+topics.join(t(', ','، ')) : '',
      value('models') && t('Models: ','الطرازات: ')+value('models'),
      value('qty') && t('Quantity: ','الكمية: ')+value('qty'),
      value('country') && t('Destination: ','الوجهة: ')+value('country'),
      t('Please include price breaks, minimum order by model and lead time.','يرجى توضيح أسعار الكميات والحد الأدنى للطلب لكل طراز ومدة التجهيز.'),
      value('country') && t('Please also estimate shipping.','يرجى تقدير تكلفة الشحن أيضاً.'),
      [campaignRef(),placement==='repair_kits'?'QL-MIX':placement==='distributor'?'QL-TRADE':''].filter(Boolean).join(' / ')
    ].filter(Boolean).join('\n');
  }
  const review=el('review');
  if(review){
    const draft=el('draftText'), status=el('copyStatus');
    const refresh=()=>{
      status.textContent='';
      if(review.open)draft.value=prepare();
    };
    review.hidden=false;
    review.addEventListener('toggle',()=>{
      refresh();
      if(review.open)measure('quote_preview',{placement});
    });
    panel.addEventListener('input',refresh);
    panel.addEventListener('change',refresh);
    document.querySelectorAll('a[href="#packing"]').forEach(a=>a.addEventListener('click',refresh));
    window.addEventListener('pageshow',refresh);
    el('copyDraft').onclick=async()=>{
      refresh();
      const message=draft.value;
      try{
        await navigator.clipboard.writeText(message);
        measure('quote_copy',{placement});
        if(draft.value===message)status.textContent=t('Copied. Paste into your chat or email to send.','تم النسخ. الصق الطلب في المحادثة أو البريد لإرساله.');
      }catch{
        draft.focus();
        draft.select();
        status.textContent=t('Use Copy on the selected text, then paste it into your chat.','انسخ النص المحدد ثم الصقه في المحادثة.');
      }
    };
  }
  // Keep personal details out of static outbound links and analytics.
  document.querySelectorAll('footer a[href^="mailto:"],footer a[href^="https://wa.me/"]').forEach(a=>{
    a.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      el(a.protocol==='mailto:'?'email':'wa').click();
    });
  });
  el('wa').onclick=()=>{
    window.open('https://wa.me/85252459362?text='+encodeURIComponent(prepare()),'_blank','noopener');
    track('contact_click','whatsapp');
  };
  el('email').onclick=()=>{
    location.href='mailto:sales@qianlirepairtools.com?subject='+encodeURIComponent('QianLi | '+el('intent').selectedOptions[0].textContent)+'&body='+encodeURIComponent(prepare());
    track('contact_click','email');
  };
  document.querySelectorAll('a[href$=".html"],a[href*=".html#"]').forEach(a=>{
    a.addEventListener('click',()=>{try{localStorage.setItem('qianli-lang',a.hreflang||lang)}catch(e){}});
  });
})();
