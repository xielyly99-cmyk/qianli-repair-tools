(() => {
  const lang = document.documentElement.lang;
  const ar = lang === 'ar';
  const t = (en, arabic) => ar ? arabic : en;
  const panel = document.querySelector('#request');
  const el = id => document.getElementById(id);
  if(location.hash==='#partner')el('intent').value='partner';
  function track(event,channel){
    if(typeof window.gtag==='function')window.gtag('event',event,{
      placement:'distributor', contact_channel:channel,site_language:lang,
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
