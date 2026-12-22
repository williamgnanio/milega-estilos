/* Milega: carga fuentes y estilos mlg- en las páginas que lo incluyen.
   Mientras la Edición avanzada de CSS tenga el bloque mlg- viejo (16/12), lo desactiva en estas páginas. */
(function(){
  function css(href){if(document.querySelector('link[href="'+href+'"]'))return;var l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l);}
  function limpiar(){
    for(var i=0;i<document.styleSheets.length;i++){
      var ss=document.styleSheets[i];if(ss.href&&ss.href.indexOf('milega-estilos')>-1)continue;
      var r;try{r=ss.cssRules}catch(e){continue}
      for(var j=r.length-1;j>=0;j--){var t=r[j].cssText||'';if(t.indexOf('mlg-')>-1){try{ss.deleteRule(j)}catch(e){}}}
    }
  }
  limpiar();
  css('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,700;1,400&family=Red+Hat+Display:wght@400;500;700&display=swap');
  css('https://cdn.jsdelivr.net/gh/williamgnanio/milega-estilos@1481e17/milega.css'); /* versión fija: el caché de @main tarda; al cambiar milega.css, actualizar este hash */
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',limpiar);
})();

/* Armá tu outfit: casillas, total y "Agregar el look al carrito" (agrega cada pieza y abre el carrito) */
(function(){
  function f(n){return '$'+n.toLocaleString('es-AR')}
  function init(){
    document.querySelectorAll('.mlg-lookarmado').forEach(function(L){
      if(L.dataset.ok)return;L.dataset.ok=1;
      var lis=[].slice.call(L.querySelectorAll('.mlg-piezas li[data-id]')),tt=L.querySelector('.tt'),cuo=L.querySelector('.cuo'),btn=L.querySelector('.agregar');
      function tot(){var s=0;lis.forEach(function(li){var c=li.querySelector('input');li.classList.toggle('off',!c.checked);if(c.checked)s+=+li.dataset.p});
        if(tt)tt.textContent=f(s);if(cuo)cuo.textContent=s>=180000?'6 cuotas sin interés de '+f(Math.round(s/6))+' · envío gratis':(s>=69000?'3 cuotas sin interés de '+f(Math.round(s/3)):'');
        if(btn)btn.textContent=s?'Agregar el look al carrito':'Elegí al menos una prenda'}
      lis.forEach(function(li){var c=li.querySelector('input');c.addEventListener('change',tot);
        li.addEventListener('click',function(e){if(e.target===c||e.target.closest('a'))return;c.checked=!c.checked;tot()})});
      if(btn)btn.addEventListener('click',function(e){e.preventDefault();
        var ids=lis.filter(function(li){return li.querySelector('input').checked}).map(function(li){return li.dataset.id});
        if(!ids.length)return;btn.classList.add('cargando');btn.textContent='Agregando…';
        (function sig(k){if(k>=ids.length){location.href='/comprar/';return}
          var fd=new FormData();fd.append('add_to_cart',ids[k]);fd.append('quantity','1');
          fetch('/comprar/',{method:'POST',body:fd,credentials:'same-origin'}).then(function(){sig(k+1)},function(){sig(k+1)})})(0)});
      tot();
    })}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
