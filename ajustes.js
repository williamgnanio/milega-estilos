/* Milega · ajustes de la tienda (Ipanema), cargado desde el pie del tema.
   1) Ficha: aviso de stock solo cuando quedan 3, 2 o 1 del talle elegido.
   2) Banner de colección en celular: foto más alta, centrada, con buena resolución. */
(function(){
  if(window.__mlgAjustes)return;window.__mlgAjustes=1;

  /* 1) Stock en la ficha */
  var MAX=3;
  function variantes(det){try{return JSON.parse(det.getAttribute('data-variants')||'[]');}catch(e){return [];}}
  function elegida(det,form){
    var vs=variantes(det);if(!vs.length)return null;
    var sel=[].slice.call(form.querySelectorAll('[name^="variation["]')).map(function(e){return e.value;});
    if(!sel.length)return vs[0];
    for(var i=0;i<vs.length;i++){var v=vs[i],ok=true;
      for(var j=0;j<sel.length;j++){if(sel[j]!==undefined&&v['option'+j]!=null&&String(v['option'+j])!==String(sel[j])){ok=false;break;}}
      if(ok)return v;}
    return null;
  }
  function texto(n){return n===1?'¡No te lo pierdas, es el último!':'¡Quedan solo '+n+'!';}
  function stock(){
    document.querySelectorAll('.js-product-detail[data-variants]').forEach(function(det){
      var form=det.querySelector('.js-product-form');if(!form)return;
      var av=form.querySelector('.mlg-stock');
      if(!av){av=document.createElement('div');av.className='mlg-stock product-stock-alert text-stock';av.setAttribute('aria-live','polite');
        var ref=form.querySelector('.js-last-product');if(ref)ref.parentNode.insertBefore(av,ref.nextSibling);else{var b=form.querySelector('.js-addtocart');if(b&&b.parentNode)b.parentNode.parentNode.insertBefore(av,b.parentNode);else form.appendChild(av);}
        form.addEventListener('change',function(){setTimeout(stock,60);});
        form.addEventListener('click',function(){setTimeout(stock,120);});}
      var v=elegida(det,form),n=v&&v.stock!=null&&v.stock!==''?+v.stock:null;
      var t=(n&&n>0&&n<=MAX&&v.available!==false)?texto(n):'';
      if(av.textContent!==t)av.textContent=t;av.style.display=t?'':'none';
    });
  }

  /* 2) Banner de colección en celular */
  function banner(){
    if(!window.matchMedia||!matchMedia('(max-width:767px)').matches)return;
    document.querySelectorAll('.category-hero .category-banner img').forEach(function(im){
      if(im.dataset.mlg)return;im.dataset.mlg=1;if(im.getAttribute('srcset')||im.getAttribute('data-srcset'))im.setAttribute('sizes','400vw');
      else if(/-\d+-\d+\.webp/.test(im.src))im.src=im.src.replace(/-\d+-\d+\.webp/,'-1024-1024.webp');
    });
  }

  function todo(){stock();banner();}
  var pend=0;
  new MutationObserver(function(){if(pend)return;pend=1;setTimeout(function(){pend=0;todo();},200);})
    .observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',todo);else todo();
})();
