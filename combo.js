/* Milega · "Completá el look" en la ficha de producto.
   Lee en el momento los links de "Ideal para combinar con" de la descripción de la ficha
   (cualquier link a /productos/... dentro de un párrafo o lista que diga "combina", o en la lista que sigue a ese párrafo).
   De cada prenda sugerida trae nombre, foto, precio, talles y stock desde su propia ficha.
   Se saltean las prendas ocultas, borradas o sin stock, los links repetidos y el link a la misma prenda.
   El botón suma al carrito la prenda de la ficha (con el talle elegido arriba) y las sugeridas tildadas. */
(function(){
  if(window.__mlgCombo)return;window.__mlgCombo=1;
  var MAX=4,CACHE_MIN=10;
  function f(n){return '$'+Math.round(n).toLocaleString('es-AR');}
  function ruta(href){try{var u=new URL(href,location.origin);if(u.hostname.replace(/^www\./,'')!==location.hostname.replace(/^www\./,''))return null;
    var p=u.pathname.replace(/^\/(cl|co|uy)\//,'/');if(!/^\/productos\/[^/]+/.test(p))return null;return p.replace(/\/?$/,'/');}catch(e){return null;}}
  function sugeridas(desc,actual){
    var out=[],vistos={};vistos[actual]=1;
    var bloques=[].slice.call(desc.querySelectorAll('p,li,div,h2,h3,h4,strong')).filter(function(e){return /combin/i.test(e.textContent)&&e.textContent.length<400;});
    bloques.forEach(function(b){
      var cont=b.closest('p,li,div')||b;var links=[].slice.call(cont.querySelectorAll('a[href]'));
      if(!links.length){var sib=cont.nextElementSibling;var k=0;while(sib&&k<2&&!links.length){links=[].slice.call(sib.querySelectorAll('a[href]'));sib=sib.nextElementSibling;k++;}}
      links.forEach(function(a){var p=ruta(a.getAttribute('href'));if(p&&!vistos[p]){vistos[p]=1;out.push(p);}});
    });
    return out.slice(0,MAX+2);
  }
  function leer(path){
    var k='mlgF:'+path;
    try{var c=JSON.parse(sessionStorage.getItem(k)||'null');if(c&&Date.now()-c.t<CACHE_MIN*60000)return Promise.resolve(c.d);}catch(e){}
    return fetch(path,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html');
      var s=d.querySelector('.js-product-detail[data-variants]');if(!s)return null;
      var vs=[];try{vs=JSON.parse(s.getAttribute('data-variants'));}catch(e){}
      var img=(d.querySelector('meta[property="og:image"]')||{}).content||'';
      var out={path:path,id:(d.querySelector('.js-product-form [name="add_to_cart"]')||{}).value||(vs[0]&&vs[0].product_id),
        n:((d.querySelector('.js-product-detail .js-product-name')||{}).textContent||'').trim(),
        img:img.replace(/^http:/,'https:').replace(/-\d+-0\.webp$/,'-240-0.webp'),
        conVar:!!d.querySelector('.js-product-form [name^="variation"]'),
        v:vs.map(function(v){return {o:[v.option0,v.option1,v.option2].filter(function(x){return x!=null&&x!=='';}),p:+v.price_number,c:+(v.compare_at_price_number||0),
          ok:!!v.available&&(v.stock===null||v.stock===undefined||+v.stock>0)};})};
      if(!out.id||!out.n)return null;
      try{sessionStorage.setItem(k,JSON.stringify({t:Date.now(),d:out}));}catch(e){}
      return out;
    }).catch(function(){return null;});
  }
  function nombre(n){n=n.toLowerCase();return n.charAt(0).toUpperCase()+n.slice(1);}
  function css(){
    if(document.getElementById('mlgComboCss'))return;var s=document.createElement('style');s.id='mlgComboCss';
    s.textContent='.mlg-cl{margin:18px 0 6px;padding:16px 16px 14px;background:#FBF7F2;border:1px solid #EADFCE;border-radius:10px;font-family:"Red Hat Display",sans-serif;color:#2a2424}'+
    '.mlg-cl h3{font-family:Lora,Georgia,serif;font-weight:400;font-size:21px;margin:0 0 2px;color:#1f1f1f}.mlg-cl .sub{font-size:13px;color:#7a6f68;margin:0 0 10px}'+
    '.mlg-cl ul{list-style:none;margin:0;padding:0}.mlg-cl li{display:grid;grid-template-columns:22px 64px 1fr auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #EFE5D8}'+
    '.mlg-cl li.base{grid-template-columns:22px 64px 1fr auto}.mlg-cl li img{width:64px;height:80px;object-fit:cover;border-radius:6px;background:#f3ece3;display:block}'+
    '.mlg-cl input[type=checkbox]{width:18px;height:18px;accent-color:#73202F;margin:0}.mlg-cl .nm{font-size:14px;line-height:1.3}.mlg-cl .nm a{color:inherit;text-decoration:none}.mlg-cl .nm small{display:block;color:#7a6f68;font-size:12px;margin-top:2px}'+
    '.mlg-cl .pr{font-size:14px;font-weight:600;white-space:nowrap;text-align:right}.mlg-cl .pr s{display:block;font-weight:400;font-size:12px;color:#9a8f86}'+
    '.mlg-cl .tl{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.mlg-cl .tl button{font:500 12px "Red Hat Display",sans-serif;padding:3px 9px;border:1px solid #d9cbbd;border-radius:14px;background:#fff;color:#3a3030;cursor:pointer;line-height:1.4}'+
    '.mlg-cl .tl button[aria-pressed=true]{border-color:#B08D57;background:#F6EFE6;font-weight:600}.mlg-cl .tl button:disabled{opacity:.4;text-decoration:line-through;cursor:default}'+
    '.mlg-cl li.off{opacity:.55}.mlg-cl .tot{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;padding-top:12px;border-top:1px solid #E2D3BF}'+
    '.mlg-cl .tot small{display:block;font-size:12px;color:#7a6f68;margin-top:2px}.mlg-cl .tot b{font-family:Lora,Georgia,serif;font-weight:500;font-size:22px;white-space:nowrap}'+
    '.mlg-cl .btn{display:block;width:100%;margin-top:12px;padding:13px 16px;border:1px solid #1f1f1f;border-radius:4px;background:#fff;color:#1f1f1f;font:500 15px "Red Hat Display",sans-serif;cursor:pointer}'+
    '.mlg-cl .btn:hover{background:#1f1f1f;color:#fff}.mlg-cl .btn:disabled{opacity:.5;cursor:default}.mlg-cl .msg{font-size:12px;color:#73202F;margin-top:6px;min-height:0}';
    document.head.appendChild(s);
  }
  function precioBase(det){
    var e=det.querySelector('.js-price-display');if(!e)return 0;var n=(e.getAttribute('content')||'').replace(/[^\d.]/g,'');
    if(n)return +n;return +((e.textContent||'').replace(/[^\d,]/g,'').replace(',','.'))||0;
  }
  function baseDisponible(form){var b=form.querySelector('.js-addtocart:not(.js-addtocart-placeholder)');return !!b&&!b.disabled&&!/sin stock/i.test(b.value||b.textContent||'');}
  function iniciar(){
    var det=document.querySelector('.js-product-detail[data-variants]');if(!det||det.dataset.mlgCl)return;
    var form=det.querySelector('.js-product-form');var desc=det.querySelector('.js-product-description')||document.querySelector('.js-product-description');
    if(!form||!desc)return;det.dataset.mlgCl=1;
    var actual=ruta(location.pathname);var paths=sugeridas(desc,actual);if(!paths.length)return;
    Promise.all(paths.map(leer)).then(function(rs){
      var items=rs.filter(function(d){return d&&d.v.some(function(v){return v.ok;});}).slice(0,MAX);
      if(!items.length)return;css();pintar(det,form,items);
    });
  }
  function pintar(det,form,items){
    var box=document.createElement('section');box.className='mlg-cl';box.setAttribute('aria-label','Completá el look');
    var img0=(det.querySelector('.js-product-slide-img, .js-product-detail img, img')||{});
    var nom0=((det.querySelector('.js-product-name')||{}).textContent||'Esta prenda').trim();
    var h='<h3>Completá el look</h3><p class="sub">Prendas pensadas para combinar con esta. Destildá las que no quieras.</p><ul>';
    h+='<li class="base"><input type="checkbox" checked disabled aria-label="Esta prenda"><img alt="" src="'+(img0.currentSrc||img0.src||'')+'"><div class="nm">'+nombre(nom0)+'<small>Esta prenda, con el talle que elegiste arriba</small></div><span class="pr" data-base></span></li>';
    items.forEach(function(d,i){
      var disp=d.v.filter(function(v){return v.ok;});var el=disp[0];
      h+='<li data-i="'+i+'"><input type="checkbox" checked aria-label="Sumar '+nombre(d.n).replace(/"/g,'')+'"><a href="'+d.path+'"><img alt="" loading="lazy" src="'+d.img+'"></a><div class="nm"><a href="'+d.path+'">'+nombre(d.n)+'</a>';
      if(d.conVar&&d.v.length>1){h+='<div class="tl" role="group" aria-label="Talle">'+d.v.map(function(v,j){return '<button type="button" data-j="'+j+'" aria-pressed="'+(v===el)+'"'+(v.ok?'':' disabled')+'>'+v.o.join(' / ')+'</button>';}).join('')+'</div>';}
      else if(d.v[0]&&d.v[0].o.length){h+='<small>'+d.v[0].o.join(' / ')+'</small>';}
      h+='</div><span class="pr">'+(el.c>el.p?'<s>'+f(el.c)+'</s>':'')+f(el.p)+'</span></li>';
      d.sel=d.v.indexOf(el);
    });
    h+='</ul><div class="tot"><span>Total del look<small class="cu"></small></span><b class="tt"></b></div><button type="button" class="btn">Agregar el look al carrito</button><div class="msg" aria-live="polite"></div>';
    box.innerHTML=h;
    var ancla=form.querySelector('.product-actions')||form.querySelector('.js-addtocart')&&form.querySelector('.js-addtocart').parentNode;
    if(ancla&&ancla.parentNode)ancla.parentNode.insertBefore(box,ancla.nextSibling);else form.appendChild(box);
    function total(){
      var base=baseDisponible(form)?precioBase(det):0;var pb=box.querySelector('[data-base]');pb.textContent=base?f(base):'Sin stock';
      box.querySelector('li.base').classList.toggle('off',!base);
      var s=base;box.querySelectorAll('li[data-i]').forEach(function(li){var d=items[+li.dataset.i],c=li.querySelector('input');li.classList.toggle('off',!c.checked);if(c.checked)s+=d.v[d.sel].p;});
      box.querySelector('.tt').textContent=f(s);
      box.querySelector('.cu').textContent=s>=180000?'6 cuotas sin interés de '+f(s/6)+' · envío gratis':(s>=69000?'3 cuotas sin interés de '+f(s/3):'');
      var n=(base?1:0)+box.querySelectorAll('li[data-i] input:checked').length;var b=box.querySelector('.btn');
      b.disabled=!n;b.textContent=n>1?'Agregar el look al carrito ('+n+' prendas)':(n?'Agregar al carrito':'Elegí al menos una prenda');
    }
    box.addEventListener('click',function(e){
      var t=e.target.closest('.tl button');
      if(t){var li=t.closest('li'),d=items[+li.dataset.i];d.sel=+t.dataset.j;li.querySelectorAll('.tl button').forEach(function(x){x.setAttribute('aria-pressed',x===t?'true':'false');});
        var v=d.v[d.sel];li.querySelector('.pr').innerHTML=(v.c>v.p?'<s>'+f(v.c)+'</s>':'')+f(v.p);li.querySelector('input').checked=true;total();return;}
      if(e.target.closest('.btn'))agregar();
    });
    box.addEventListener('change',total);
    form.addEventListener('change',function(){setTimeout(total,250);});
    form.addEventListener('click',function(){setTimeout(total,250);});
    total();
    function agregar(){
      var b=box.querySelector('.btn'),msg=box.querySelector('.msg');if(b.disabled)return;b.disabled=true;var txt=b.textContent;b.textContent='Agregando…';msg.textContent='';
      var envios=[];
      if(baseDisponible(form)){var fb=new FormData(form);fb.set('quantity','1');envios.push(fb);}
      box.querySelectorAll('li[data-i]').forEach(function(li){if(!li.querySelector('input').checked)return;var d=items[+li.dataset.i],fd=new FormData();
        fd.append('add_to_cart',d.id);fd.append('quantity','1');if(d.conVar)d.v[d.sel].o.forEach(function(x,i){fd.append('variation['+i+']',x);});envios.push(fd);});
      var ok=0;
      (function sig(k){
        if(k>=envios.length){if(ok){try{window.dataLayer=window.dataLayer||[];dataLayer.push({event:'look_al_carrito',look_items:ok});}catch(_){}location.href='/comprar/';}
          else{b.disabled=false;b.textContent=txt;msg.textContent='No pudimos agregarlo. Probá de nuevo o escribinos por WhatsApp.';}return;}
        fetch('/comprar/',{method:'POST',body:envios[k],credentials:'same-origin'}).then(function(r){if(r.ok)ok++;sig(k+1);},function(){sig(k+1);});
      })(0);
    }
  }
  if(!/^\/((cl|co|uy)\/)?productos\//.test(location.pathname))return;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
  setTimeout(iniciar,1500);
})();
