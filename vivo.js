/* Milega · looks con datos en vivo.
   Lee de cada ficha (misma tienda) el precio, el stock y los talles de las prendas de un look
   (.mlg-piezas li con un link a /productos/...). Sirve para la página Armá tu outfit y el bloque de la home.
   Si una prenda se agota, se marca y se saca del total. Si tiene talles, se elige el talle antes de sumar.
   El botón .agregar suma al carrito cada prenda tildada con su talle. */
(function(){
  if(window.__mlgVivo)return;window.__mlgVivo=1;
  var CACHE_MIN=10;
  function f(n){return '$'+Math.round(n).toLocaleString('es-AR');}
  function urlDe(li){
    var a=li.querySelector('a[href*="/productos/"]');if(a)return new URL(a.getAttribute('href'),location.origin).pathname;
    var m=(li.getAttribute('onclick')||'').match(/\/productos\/[^'"]+/);return m?new URL(m[0],location.origin).pathname.replace(/\/?$/,'/'):null;
  }
  function leer(path){
    var k='mlgP2:'+path;
    try{var c=JSON.parse(sessionStorage.getItem(k)||'null');if(c&&Date.now()-c.t<CACHE_MIN*60000)return Promise.resolve(c.d);}catch(e){}
    return fetch(path,{credentials:'same-origin'}).then(function(r){return r.text();}).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html');
      var s=d.querySelector('.js-product-detail[data-variants]')||d.querySelector('[data-variants]');
      var vs=[];try{vs=JSON.parse(s.getAttribute('data-variants'));}catch(e){}
      var sel=d.querySelector('.js-product-form [name^="variation"]');
      var og=(d.querySelector('meta[property="og:image"]')||{}).content||'';
      var out={img:og.replace(/^http:/,'https:').replace(/-\d+-0\.webp$/,'-240-0.webp'),id:(d.querySelector('.js-product-form [name="add_to_cart"]')||{}).value||(vs[0]&&vs[0].product_id),
        conVar:!!sel,
        v:vs.map(function(v){return {o:[v.option0,v.option1,v.option2].filter(function(x){return x!=null&&x!=='';}),p:+v.price_number,c:+(v.compare_at_price_number||0),
          ok:!!v.available&&(v.stock===null||v.stock===undefined||+v.stock>0)};})};
      try{sessionStorage.setItem(k,JSON.stringify({t:Date.now(),d:out}));}catch(e){}
      return out;
    });
  }
  function estilos(){
    var y=document.getElementById('mlgVivoCss');if(y&&y.sheet&&y.sheet.cssRules.length)return;if(y)y.remove();/* cargar.js borra reglas mlg- de las hojas que ya están: se vuelve a poner si quedó vacía */
    var s=document.createElement('style');s.id='mlgVivoCss';
    s.textContent='.mlg-lookarmado .mlg-btn.agregar,.mlg-lookarmado .mlg-btn.lleno.agregar{background:transparent!important;color:#1f1f1f!important;border:1px solid #1f1f1f!important}.mlg-lookarmado .mlg-btn.agregar:hover{background:#1f1f1f!important;color:#fff!important}'+
      '.mlg-piezas li.agotada{opacity:.55}.mlg-piezas li.agotada .pr{text-decoration:line-through}'+
      '.mlg-piezas .mlg-agot{display:inline-block;margin-top:3px;font:600 11px "Red Hat Display",sans-serif;color:#73202F;letter-spacing:.3px;text-transform:uppercase}'+
      '.mlg-talles{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.mlg-talles button{font:500 12px "Red Hat Display",sans-serif;padding:3px 9px;border:1px solid #d9cbbd;border-radius:14px;background:#fff;color:#3a3030;cursor:pointer;line-height:1.4}'+
      '.mlg-talles button[aria-pressed=true]{border-color:#B08D57;background:#F6EFE6;color:#1f1f1f;font-weight:600}.mlg-talles button:disabled{opacity:.4;text-decoration:line-through;cursor:default}'+
      '.mlg-piezas .pr s{display:block;font-size:.8em;color:#9a8f86;font-weight:400}';
    document.head.appendChild(s);
  }
  function total(box){
    var s=0;box.querySelectorAll('.mlg-piezas li[data-p]').forEach(function(li){var c=li.querySelector('input[type=checkbox]');if(li.classList.contains('agotada'))return;if(!c||c.checked)s+=+li.dataset.p;});
    var tt=box.querySelector('.tt')||box.querySelector('.mlg-total > span:last-child');if(tt)tt.textContent=f(s);
    var cuo=box.querySelector('.cuo')||box.querySelector('.mlg-total small');
    if(cuo)cuo.textContent=s>=180000?'6 cuotas sin interés de '+f(s/6)+' · envío gratis':(s>=69000?'3 cuotas sin interés de '+f(s/3):'');
    var b=box.querySelector('.agregar');if(b&&!b.classList.contains('cargando'))b.textContent=s?'Agregar el look al carrito':'Elegí al menos una prenda';
  }
  function pintar(li,d,box){
    estilos();
    var disp=d.v.filter(function(v){return v.ok;});
    li.dataset.id=d.id;
    var im=li.querySelector('img');if(im&&!im.getAttribute('src')&&d.img)im.src=d.img;
    var nom=li.querySelector('.nom')||li.querySelector('div');
    var cb=li.querySelector('input[type=checkbox]');
    var old=li.querySelector('.mlg-agot');if(old)old.remove();
    if(!disp.length){
      li.classList.add('agotada');if(cb){cb.checked=false;cb.disabled=true;}
      if(nom){var a=document.createElement('span');a.className='mlg-agot';a.textContent='Sin stock por ahora';nom.appendChild(a);}
      return;
    }
    li.classList.remove('agotada');if(cb)cb.disabled=false;
    var elegido=disp[0];
    if(d.conVar&&d.v.length>1&&nom&&!li.querySelector('.mlg-talles')){
      var w=document.createElement('div');w.className='mlg-talles';w.setAttribute('role','group');w.setAttribute('aria-label','Talle');
      d.v.forEach(function(v){var b=document.createElement('button');b.type='button';b.textContent=v.o.join(' / ');b.disabled=!v.ok;
        b.setAttribute('aria-pressed',v===elegido?'true':'false');
        b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();w.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');
          li.dataset.var=JSON.stringify(v.o);li.dataset.p=v.p;precio(li,v);if(cb&&!cb.checked){cb.checked=true;}total(box);});
        w.appendChild(b);});
      nom.appendChild(w);
      var sm=nom.querySelector('small');if(sm&&/talle/i.test(sm.textContent))sm.textContent='Elegí tu talle';
    }
    li.dataset.var=JSON.stringify(elegido.o);
    li.dataset.p=elegido.p;precio(li,elegido);
  }
  function precio(li,v){var pr=li.querySelector('.pr');if(!pr)return;pr.innerHTML=(v.c>v.p?'<s>'+f(v.c)+'</s>':'')+f(v.p);}
  function agregar(box,btn){
    var lis=[].slice.call(box.querySelectorAll('.mlg-piezas li[data-id]')).filter(function(li){var c=li.querySelector('input[type=checkbox]');return !li.classList.contains('agotada')&&(!c||c.checked);});
    if(!lis.length)return;var txt=btn.textContent;btn.classList.add('cargando');btn.textContent='Agregando…';
    (function sig(k){
      if(k>=lis.length){location.href='/comprar/';return;}
      var li=lis[k],fd=new FormData();fd.append('add_to_cart',li.dataset.id);fd.append('quantity','1');
      var o=[];try{o=JSON.parse(li.dataset.var||'[]');}catch(e){}
      var conVar=li.dataset.conVar==='1';
      if(conVar)o.forEach(function(x,i){fd.append('variation['+i+']',x);});
      fetch('/comprar/',{method:'POST',body:fd,credentials:'same-origin'}).then(function(){sig(k+1);},function(){sig(k+1);});
    })(0);
  }
  function iniciar(){
    document.querySelectorAll('.mlg-lookarmado, .mlg-outfit').forEach(function(box){
      if(box.dataset.vivo)return;box.dataset.vivo=1;
      box.querySelectorAll('.mlg-piezas li').forEach(function(li){
        var u=urlDe(li);if(!u)return;
        leer(u).then(function(d){if(!d||!d.v.length)return;li.dataset.conVar=d.conVar?'1':'';pintar(li,d,box);total(box);}).catch(function(){});
      });
      box.addEventListener('change',function(e){if(e.target.matches('input[type=checkbox]'))setTimeout(function(){total(box);},0);});
    });
  }
  /* El botón del look lo maneja este archivo (con talles); se adelanta al código viejo. */
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.mlg-lookarmado .agregar');if(!b)return;
    e.preventDefault();e.stopImmediatePropagation();agregar(b.closest('.mlg-lookarmado'),b);
  },true);
  function reEst(){if(document.querySelector('.mlg-lookarmado'))estilos();}
  document.addEventListener('DOMContentLoaded',function(){setTimeout(reEst,0);});window.addEventListener('load',reEst);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
  new MutationObserver(function(){iniciar();}).observe(document.documentElement,{childList:true,subtree:true});
})();
