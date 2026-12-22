/* Milega · reseñas (los datos salen de la app Trusty, en el momento).
   1) Oculta las estrellas de las prendas con 0 reseñas, en listados y en la ficha.
   2) Ficha: bloque "Lo que dicen nuestras clientas", en este orden y cada una con su rótulo:
      reseñas de la prenda → mismo modelo en otro color → reseñas de la tienda (van rotando).
      Solo las de la prenda cuentan para su nota. Los datos que lee Google los sigue poniendo Trusty (solo los de la prenda).
   Si Trusty no responde, no se dibuja nada y queda a la vista el cuadro original de la app.
   Prefijo mrs-: cargar.js borra las reglas "mlg-" de otras hojas. */
(function(){
  if(window.__mlgResenas)return;window.__mlgResenas=1;

  /* ---------- 1) Estrellas en 0 ---------- */
  function ceros(){
    document.querySelectorAll('[id^="nube-sdk-slot-after_product_grid_item"],[id^="nube-sdk-slot-after_product_detail_name"]').forEach(function(s){
      var v=s.textContent.trim()==='(0)'?'none':'';
      if(s.style.display!==v)s.style.display=v;
    });
  }
  /* sin demora: el aviso llega antes de que el navegador dibuje, así el 0 no parpadea */
  new MutationObserver(ceros).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  ceros();

  /* ---------- 2) Bloque en la ficha ---------- */
  var TIENDA=95436,URL_R='https://www.opinionesnube.com/reviews/'+TIENDA+'?limit=1000',CACHE_MIN=30,VER=6;
  /* Reseñas de prendas que hablan de la atención, el envío o la presentación: sirven como reseña de la tienda.
     Se suman solas las que Trusty tiene marcadas como reseña de la tienda. */
  var DE_TIENDA=['6b18c82d096598bdff0993ec','6b1d7782096598bdff0c8ca1','6a7fcf3e6cdf4d6f9b38b25f','6aad74779154497b264b240d',
    '6a32e1e6507539e281585d01','6a32e1e6507539e281585d40','6a32e1e1507539e281585ba9','6a32e1e3507539e281585c33','6a32e1e0507539e281585b7e'];
  /* Para mostrar una reseña en OTRA prenda se usan solo las que dejó la clienta en la web (la fecha coincide con la de carga)
     y los mensajes de clientas transcriptos (tanda del 17/6/2026, de 6a32e1df a 6a32e1e6). El resto de la carga masiva
     de ese día queda solo en su propia prenda. */
  function propia(r){
    var t=parseInt(r.i.slice(0,8),16);
    return (t>=0x6a32e1df&&t<=0x6a32e1e6)||Math.abs(t*1000-Date.parse(r.d))<2*864e5;
  }

  var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var TIPOS='VESTIDO FALDA PANTALON TOP KIMONO MONO TUNICA BLUSA CHALECO CHAQUETA CAPA CAMPERA CAMISA MUSCULOSA TAPADO PONCHO'.split(' ');
  var RELLENO=('CON SIN DE EN Y LA EL MANGAS TAJO LARGO LARGA CORTO CORTA PALAZO BORDADO BORDADA BORADADO LISO LISA SEDA GOLD BRILLOS BRILLO '+
    'TRIBAL BATIK GEO BLOCK PRINT FLORES ESTAMPADO ESTAMPADA NEGRO NEGRA BLANCO BLANCA BEIGE NATURAL CRUDO MARFIL NUDE VISON VIZON TOSTADO MARRON CHOCOLATE CAMEL '+
    'BIZON ROJO ROJA BORDO ROSA VIEJO FUCSIA SALMON CORAL NARANJA LADRILLO TERRACOTA MOSTAZA AMARILLO DORADO PLATEADO OCRE VERDE MUSGO OLIVA AQUA AGUA '+
    'TURQUESA CELESTE AZUL MARINO LILA VIOLETA UVA GRIS PLATA MULTICOLOR').split(' ');
  function modelo(n){
    var p=String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().split(/[^A-Z]+/).filter(Boolean);
    if(TIPOS.indexOf(p[0])<0)return null;
    var m=p.slice(1).filter(function(x){return x.length>2&&RELLENO.indexOf(x)<0&&!/^I+$/.test(x);})[0];
    if(!m)return null;
    return {t:p[0]+(p.indexOf('MANGAS')>0?' MANGAS':''),m:m,l:/ LARG[OA]\b/.test(' '+p.join(' '))?'L':/ CORT[OA]\b/.test(' '+p.join(' '))?'C':''};
  }
  function mismo(a,b){return !!a&&!!b&&a.t===b.t&&a.m===b.m&&(!a.l||!b.l||a.l===b.l);}

  function traer(){
    try{var c=JSON.parse(sessionStorage.getItem('mrs1')||'null');if(c&&Date.now()-c.t<CACHE_MIN*60000)return Promise.resolve(c.r);}catch(e){}
    return fetch(URL_R).then(function(x){if(!x.ok)throw 0;return x.json();}).then(function(l){
      var r=l.filter(function(x){return x.approved!==false&&x.rating;}).map(function(x){
        return {i:x._id,p:x.productId||0,n:x.productName||'',d:x.date,e:+x.rating,s:x.isStoreReview?1:0,a:(x.authorName||'').trim(),
          h:(x.title||'').trim(),t:(x.text||'').trim(),f:(x.images||[]).map(function(m){return typeof m==='string'?m:(m&&(m.url||m.src))||'';}).filter(function(u){return /^https:/.test(u);})};});
      try{sessionStorage.setItem('mrs1',JSON.stringify({t:Date.now(),r:r}));}catch(e){}
      return r;
    });
  }

  function elegir(lista,pid,nombre){
    var mod=modelo(nombre),usadas={};
    var rec=function(a,b){return a.d<b.d?1:-1;};
    var prenda=lista.filter(function(r){return !r.s&&r.p===pid;}).sort(rec);
    prenda.forEach(function(r){usadas[r.i]=1;});
    var otras=lista.filter(function(r){return !r.s&&r.p!==pid&&(r.t||r.h)&&propia(r)&&mismo(mod,modelo(r.n));}).sort(rec).slice(0,3);
    otras.forEach(function(r){usadas[r.i]=1;});
    var pozo=lista.filter(function(r){return !usadas[r.i]&&(r.s||DE_TIENDA.indexOf(r.i)>-1);}).sort(function(a,b){return a.i<b.i?-1:1;});
    /* 2 a 4 de la tienda, para que la grilla de a 3 cierre pareja; el punto de partida cambia por prenda y por día */
    var cant=[3,2,4][(Math.min(prenda.length,VER)+otras.length)%3],ini=(pid+Math.floor(Date.now()/864e5))%(pozo.length||1),tienda=[];
    for(var k=0;k<Math.min(cant,pozo.length);k++)tienda.push(pozo[(ini+k*5)%pozo.length]);
    tienda=tienda.filter(function(r,k){return tienda.indexOf(r)===k;});
    return {prenda:prenda,otras:otras,tienda:tienda};
  }

  var CSS='.mrs{font-family:"Red Hat Display",sans-serif;color:#1b1717;max-width:1200px;margin:56px auto 40px;padding:0 20px;box-sizing:border-box;scroll-margin-top:90px}.mrs *{box-sizing:border-box}'+
    '.mrs h2{font-family:Lora,Georgia,serif;font-weight:400;font-size:clamp(26px,3.2vw,36px);line-height:1.2;margin:0 0 8px;text-align:center;color:#1b1717}'+
    '.mrs-sub{text-align:center;font-size:15px;line-height:1.5;color:#5f5551;margin:0 auto 26px;max-width:560px}'+
    '.mrs-sub b{color:#1b1717;font-weight:600}'+
    '.mrs-st{color:#eea500;letter-spacing:2px;font-size:17px;line-height:1;white-space:nowrap}.mrs-st i{font-style:normal;color:#e3d9cf}'+
    '.mrs-l{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;list-style:none;margin:0;padding:0}'+
    '.mrs-c{display:flex;flex-direction:column;gap:9px;background:#fff;border:1px solid #e9ded4;border-radius:8px;padding:20px;margin:0}'+
    '.mrs-c[hidden]{display:none}'+
    '.mrs-r{align-self:flex-start;font-size:12px;font-weight:600;line-height:1.3;padding:5px 10px;border-radius:99px;background:#F1DEE3;color:#73202F}'+
    '.mrs-r.o{background:#EBDDD2;color:#5b4331}.mrs-r.s{background:#f4f1ee;color:#5f5551}'+
    '.mrs-c h3{font:600 16px/1.35 "Red Hat Display",sans-serif;margin:0;color:#1b1717}'+
    '.mrs-c p{font-size:15px;line-height:1.55;margin:0;color:#3d3633;overflow-wrap:anywhere}'+
    '.mrs-f{display:flex;gap:8px}.mrs-f img{width:76px;height:76px;object-fit:cover;border-radius:6px;display:block}'+
    '.mrs-p{margin-top:auto;padding-top:4px;font-size:13px;line-height:1.45;color:#6f6460}.mrs-p b{font-weight:600;color:#1b1717}'+
    '.mrs-b{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:26px}'+
    '.mrs-b button{font:600 14px "Red Hat Display",sans-serif;padding:13px 24px;min-height:44px;border:1px solid #1b1717;border-radius:4px;background:#fff;color:#1b1717;cursor:pointer}'+
    '.mrs-b button:hover{background:#1b1717;color:#fff}'+
    '.mrs-t{max-width:640px;margin:18px auto 0}.mrs-t *:not(iframe):not(:has(iframe)){display:none!important}.mrs-t iframe{width:100%!important}'+
    '.mrs-app{text-align:center;font-size:12px;color:#7a6f6a;margin:16px 0 0}'+
    '@media(max-width:767px){.mrs{margin:40px 0 28px;padding:0}.mrs h2,.mrs-sub{padding:0 20px}'+
    '.mrs-l{display:flex;align-items:flex-start;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 20px 8px;scroll-padding-left:20px;-webkit-overflow-scrolling:touch}'+
    '.mrs-c{flex:0 0 82%;scroll-snap-align:start}.mrs-b{padding:0 20px}.mrs-t{padding:0 20px}}';

  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function estrellas(n){var s=el('span','mrs-st'),k=Math.round(n);s.setAttribute('role','img');s.setAttribute('aria-label',n+' de 5 estrellas');
    s.appendChild(document.createTextNode('★★★★★'.slice(0,k)));if(k<5)s.appendChild(el('i','','★★★★★'.slice(k)));return s;}
  function lindo(n){n=n.toLowerCase().replace(/\s+/g,' ').trim();return n.replace(/(^|[\s(/])([^\s(/])/g,function(_,a,b){return a+b.toUpperCase();}).replace(/ (Con|En|De) /g,function(x){return x.toLowerCase();}).replace(/\bI+\b/gi,function(x){return x.toUpperCase();});}
  function tarjeta(r,rotulo,clase,compro){
    var c=el('li','mrs-c'),f=new Date(r.d);
    c.appendChild(el('span','mrs-r '+clase,rotulo));c.appendChild(estrellas(r.e));
    if(r.h)c.appendChild(el('h3','',r.h));
    if(r.t)c.appendChild(el('p','',r.t));
    if(r.f.length){var fs=el('div','mrs-f');r.f.slice(0,3).forEach(function(u){var a=el('a');a.href=u;a.target='_blank';a.rel='noopener';var im=el('img');im.src=u;im.loading='lazy';im.alt='Foto de '+(r.a||'una clienta');a.appendChild(im);fs.appendChild(a);});c.appendChild(fs);}
    var p=el('div','mrs-p');p.appendChild(el('b','',r.a||'Clienta de Milega'));
    p.appendChild(document.createTextNode(' · '+MESES[f.getMonth()]+' '+f.getFullYear()));
    if(compro&&r.n){p.appendChild(el('br'));p.appendChild(document.createTextNode('Compró: '+lindo(r.n)));}
    c.appendChild(p);return c;
  }

  function dibujar(sec,g){
    if(!document.getElementById('mrsCss')){var s=el('style');s.id='mrsCss';s.textContent=CSS;document.head.appendChild(s);
      var l=el('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Lora:wght@400&display=swap';document.head.appendChild(l);}
    var n=g.prenda.length;sec.className='mrs';sec.setAttribute('aria-labelledby','mrsT');
    var h=el('h2','','Lo que dicen nuestras clientas');h.id='mrsT';sec.appendChild(h);
    var sub=el('p','mrs-sub');
    if(n){var pr=g.prenda.reduce(function(a,r){return a+r.e;},0)/n;
      sub.appendChild(estrellas(Math.round(pr*10)/10));sub.appendChild(el('b','',' '+pr.toFixed(1).replace('.',',')));
      sub.appendChild(document.createTextNode(' · '+(n===1?'1 opinión':n+' opiniones')+' de esta prenda'));
    }else sub.textContent=g.otras.length?'Esta prenda todavía no tiene opiniones. Te mostramos las del mismo modelo y las de la tienda.':'Esta prenda todavía no tiene opiniones. Te mostramos las de la tienda.';
    sec.appendChild(sub);
    var ul=el('ul','mrs-l');
    g.prenda.forEach(function(r,k){var c=tarjeta(r,'Esta prenda','',false);if(k>=VER)c.hidden=true;ul.appendChild(c);});
    g.otras.forEach(function(r){ul.appendChild(tarjeta(r,'Mismo modelo, otro color','o',true));});
    g.tienda.forEach(function(r){ul.appendChild(tarjeta(r,'Reseña de la tienda','s',true));});
    sec.appendChild(ul);
    var bs=el('div','mrs-b');
    if(n>VER){var mas=el('button','','Ver las '+n+' opiniones de esta prenda');mas.type='button';
      mas.addEventListener('click',function(){ul.querySelectorAll('[hidden]').forEach(function(c){c.hidden=false;});mas.remove();});bs.appendChild(mas);}
    sec.appendChild(bs);
    conTrusty(sec,bs);
  }

  /* El formulario para opinar sigue siendo el de Trusty: se trae su cuadro adentro del bloque y se muestra solo el formulario. */
  function conTrusty(sec,bs){
    var q=0;(function busca(){
      var slot=document.querySelector('[id^="nube-sdk-slot-after_product_description"]');
      if(!slot||!slot.querySelector('button')){if(q++<40)setTimeout(busca,300);return;}
      var caja=el('div','mrs-t');caja.appendChild(slot.closest('.js-nubesdk-slot')||slot);bs.parentNode.insertBefore(caja,bs.nextSibling);
      var b=el('button','','Dejar mi opinión');b.type='button';
      b.addEventListener('click',function(){
        var t=[].slice.call(slot.querySelectorAll('button')).filter(function(x){return /opini/i.test(x.textContent);})[0];if(t)t.click();});
      bs.appendChild(b);
      caja.parentNode.insertBefore(el('p','mrs-app','Opiniones recibidas con la app Trusty'),caja.nextSibling);
    })();
  }

  function ficha(){
    var main=document.getElementById('single-product'),P=window.LS&&window.LS.product;
    if(!main||!P||!P.id)return;
    var ancla=main.closest('.ns-section')||main,sec=document.createElement('section');sec.id='mlg-resenas';
    ancla.parentNode.insertBefore(sec,ancla.nextSibling);
    traer().then(function(l){
      var g=elegir(l,+P.id,P.name);
      if(g.prenda.length+g.otras.length+g.tienda.length)dibujar(sec,g);else sec.remove();
    }).catch(function(){sec.remove();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ficha);else ficha();
})();
