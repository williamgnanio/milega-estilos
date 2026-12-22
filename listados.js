/* Milega · listados (categorías, colecciones y búsqueda). Cargado desde el pie del tema.
   1) Botones arriba en todas las categorías: Todo, Vestidos, Pantalones & faldas, Tops & kimonos, Looks.
      - En una colección (/colecciones/...): filtran las prendas de esa colección (carga todas y filtra por nombre).
      - En el resto: llevan a Ver todo y a cada tipo de prenda.
   2) Panel "Filtrar por": suma arriba Tipo de prenda y Colección; deja Talle (con aviso de talle único) y Precio.
   3) Surrender: tarjeta Chandra y tarjeta del look Alma dentro de la grilla.
   Para cambiar links o tipos: editar TIPOS y COLECCIONES. */
(function(){
  if(window.__mlgListados)return;window.__mlgListados=1;
  var TIPOS=[
    {n:'Todo',u:'/ver-todo/',re:null},
    {n:'Vestidos',u:'/ver-todo/vestidos-monos/',re:/^(VESTIDO|MONO)S?$/},
    {n:'Pantalones & faldas',u:'/ver-todo/pantalones-faldas/',re:/^(PANTAL[OÓ]N|PANTALONES|FALDA|FALDAS|SHORT|SHORTS)$/},
    {n:'Tops & kimonos',u:'/ver-todo/blusas-y-musculosas/',re:/^(TOP|TOPS|KIMONO|KIMONOS|PONCHO|PONCHOS|MUSCULOSA|BLUSA|CAMISA|CHALECO|T[UÚ]NICA)$/}
  ];
  var LOOKS={n:'Looks armados',u:'/arma-tu-outfit/'};
  var COLECCIONES=[['Surrender SS27','/colecciones/surrender-ss2027/'],['Celebro mi Diosa','/colecciones/celebro-mi-diosa/'],['Eterna','/colecciones/eterna-otono-invierno-new-in/'],['Chamanic Soul','/colecciones/chamanic-soul/']];
  var NOTA='Muchas prendas son talle único (S a L) y no aparecen en este filtro.';
  function ruta(p){return (p||'').replace(/^\/(cl|co|uy)\//,'/').replace(/\/page\/\d+\/?$/,'/');}
  var aqui=ruta(location.pathname);
  var enColeccion=/^\/colecciones\/[^\/]+\/$/.test(aqui);
  var esSurrender=aqui.indexOf('/colecciones/surrender')===0;
  var tipoActivo=null;

  function css(){
    if(document.getElementById('mlgListCss'))return;var s=document.createElement('style');s.id='mlgListCss';
    s.textContent='.mlgf-g{margin-bottom:6px}.mlgf-g ul{list-style:none;padding:0;margin:0 0 14px}.mlgf-g li{margin:0 0 9px}'+
      '.mlgf-g a.mlgf-l{font-size:13px;color:inherit;text-decoration:none}.mlgf-g a.mlgf-l:hover{text-decoration:underline}.mlgf-g a.mlgf-l.on{font-weight:700;color:#73202F}'+
      '.mlgf-acc .mlgf-t{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;padding:16px 0;font:inherit;font-size:14px;color:inherit;cursor:pointer;text-align:left}'+
      '.mlgf-acc .mlgf-t:after{content:"";width:7px;height:7px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin-right:4px;transition:transform .2s}'+
      '.mlgf-acc .mlgf-t[aria-expanded=true]:after{transform:rotate(-135deg)}.mlgf-acc ul{display:none}.mlgf-acc.abierto ul{display:block}.mlgf-acc{border-bottom:1px solid rgba(0,0,0,.1)}'+
      '.mlgf-nota{font-size:11.5px;line-height:1.4;color:#7a6f6a;margin:-4px 0 14px}.filters-categories-container.mlgf-oculto{display:none!important}'+
      '.mlgl-cargando{text-align:center;font-size:13px;color:#7a6f6a;padding:18px 0}.mlgl-vacio{text-align:center;font-size:14px;color:#7a6f6a;padding:30px 0;grid-column:1/-1}';
    document.head.appendChild(s);
  }

  /* 1) Botones */
  function botones(){
    var cab=document.getElementById('mlgColCab');if(!cab)return;
    var box=cab.querySelector('.mlg-chips');if(!box||box.dataset.mlgl)return;box.dataset.mlgl=1;
    var h=TIPOS.map(function(t,i){
      var on=enColeccion?(i===0):(ruta(t.u)===aqui);
      return '<a href="'+t.u+'"'+(on?' class="on"':'')+' data-i="'+i+'">'+t.n+'</a>';
    }).join('')+'<a href="'+LOOKS.u+'">'+LOOKS.n+'</a>';
    box.innerHTML=h;
    if(enColeccion){
      box.addEventListener('click',function(e){var a=e.target.closest('a[data-i]');if(!a)return;e.preventDefault();elegir(+a.dataset.i);});
    }
  }
  function marcar(i){
    document.querySelectorAll('#mlgColCab .mlg-chips a[data-i]').forEach(function(a){a.classList.toggle('on',+a.dataset.i===i);});
    document.querySelectorAll('.mlgf a[data-i]').forEach(function(a){a.classList.toggle('on',+a.dataset.i===i);});
  }
  function primeraPalabra(e){var n=e.querySelector('.js-item-name');return ((n?n.textContent:e.textContent)||'').trim().toUpperCase().split(/\s+/)[0]||'';}
  function tabla(){return document.querySelector('.js-product-table');}
  var cargado=false,cargando=false,esperan=[];
  function cargarTodo(listo){
    /* Trae las páginas siguientes de la colección (?page=2, 3, …) y suma a la grilla las prendas que faltan. */
    if(cargado){listo();return;}esperan.push(listo);if(cargando)return;cargando=true;
    var T=tabla();if(!T){cargado=true;esperan.forEach(function(f){f();});return;}
    var msg=document.createElement('div');msg.className='mlgl-cargando';msg.textContent='Cargando todas las prendas de la colección…';T.parentNode.insertBefore(msg,T.nextSibling);
    var base=location.pathname,qs=new URLSearchParams(location.search);
    function url(p){qs.set('page',p);return base+'?'+qs.toString();}
    function pagina(p){return fetch(url(p),{credentials:'same-origin'}).then(function(r){return r.text();}).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html');return [].slice.call(d.querySelectorAll('.js-product-table .js-item-product'));});}
    var p=2,lote=4;
    (function siguiente(){
      var ps=[];for(var k=0;k<lote;k++)ps.push(pagina(p+k));p+=lote;
      Promise.all(ps).then(function(res){
        var fin=false;res.forEach(function(items){if(!items.length){fin=true;return;}
          items.forEach(function(e){var id=e.getAttribute('data-product-id');if(id&&T.querySelector('.js-item-product[data-product-id="'+id+'"]'))return;T.appendChild(document.importNode(e,true));});});
        if(fin||p>60){msg.remove();cargado=true;cargando=false;var l=esperan;esperan=[];l.forEach(function(f){f();});}else siguiente();
      }).catch(function(){msg.remove();cargado=true;cargando=false;var l=esperan;esperan=[];l.forEach(function(f){f();});});
    })();
  }
  function sinRepetidos(){
    var T=tabla();if(!T)return;var vistos={};
    T.querySelectorAll('.js-item-product').forEach(function(e){var id=e.getAttribute('data-product-id');if(!id)return;if(vistos[id])e.remove();else vistos[id]=1;});
  }
  function aplicar(){
    var T=tabla();if(!T)return;if(cargado)sinRepetidos();var t=tipoActivo!=null?TIPOS[tipoActivo]:null;var re=t&&t.re;var n=0;
    T.querySelectorAll('.js-item-product').forEach(function(e){var ok=!re||re.test(primeraPalabra(e));e.style.display=ok?'':'none';if(ok)n++;});
    var h=T.querySelector('.mlg-historia'),lk=T.querySelector('.mlg-lookcard');
    if(h)h.style.display=(!re||re.test('VESTIDO'))&&T.querySelector('.js-item-product')?'':'none';
    if(lk)lk.style.display=re?'none':'';
    var v=T.querySelector('.mlgl-vacio');
    if(re&&!n){if(!v){v=document.createElement('div');v.className='mlgl-vacio';T.appendChild(v);}v.textContent='No hay '+t.n.toLowerCase()+' en esta colección por ahora.';v.style.display='';}
    else if(v)v.style.display='none';
  }
  function elegir(i){
    tipoActivo=i===0?null:i;marcar(i);
    if(tipoActivo==null){aplicar();return;}
    cargarTodo(aplicar);aplicar();
  }

  /* 2) Panel Filtrar por */
  function bloque(acordeon){
    var w=document.createElement('div');w.className='mlgf';
    var grupos=[
      {t:'Tipo de prenda',l:TIPOS.slice(1).map(function(t,k){return [t.n==='Vestidos'?'Vestidos & monos':t.n,t.u,k+1];}).concat([[LOOKS.n,LOOKS.u,null]])},
      {t:'Colección',l:COLECCIONES.map(function(c){return [c[0],c[1],null];})}
    ];
    w.innerHTML=grupos.map(function(g,gi){
      var lis=g.l.map(function(x){var on=enColeccion&&x[2]!=null?tipoActivo===x[2]:ruta(x[1])===aqui;
        return '<li><a class="mlgf-l'+(on?' on':'')+'" href="'+x[1]+'"'+(x[2]!=null?' data-i="'+x[2]+'"':'')+'>'+x[0]+'</a></li>';}).join('');
      if(acordeon)return '<div class="mlgf-g mlgf-acc'+(gi===0?' abierto':'')+'"><button type="button" class="mlgf-t" aria-expanded="'+(gi===0)+'">'+g.t+'</button><ul>'+lis+'</ul></div>';
      return '<div class="mlgf-g"><h6 class="filters-title">'+g.t+'</h6><ul class="bottom-line">'+lis+'</ul></div>';
    }).join('');
    w.addEventListener('click',function(e){
      var b=e.target.closest('.mlgf-t');if(b){var g=b.parentNode;var ab=!g.classList.contains('abierto');g.classList.toggle('abierto',ab);b.setAttribute('aria-expanded',ab);return;}
      var a=e.target.closest('a[data-i]');if(a&&enColeccion){e.preventDefault();var i=+a.dataset.i;elegir(tipoActivo===i?0:i);
        var m=a.closest('.js-modal-private');if(m){var c=m.querySelector('.js-modal-close-private, .modal-close, [data-dismiss]');if(c)c.click();}
        var cab=document.getElementById('mlgColCab');if(cab)cab.scrollIntoView({behavior:'smooth'});}
    });
    return w;
  }
  function nota(cont){
    cont.querySelectorAll('.js-filter-container').forEach(function(f){
      if(f.dataset.mlgf)return;var k=(f.getAttribute('data-component-value')||'')+' '+((f.querySelector('.filters-title,.accordion-toggle-label')||{}).textContent||'');
      if(!/talle/i.test(k))return;f.dataset.mlgf=1;
      var p=document.createElement('p');p.className='mlgf-nota';p.textContent=NOTA;
      var opts=f.querySelector('.filters-options,.filters-options-accordion');(opts||f).appendChild(p);
    });
  }
  function panel(){
    document.querySelectorAll('.filters-desktop-content, .js-modal-private .modal-body').forEach(function(cont){
      if(!cont.querySelector('.filters-properties-container, .filters-categories-container'))return;
      nota(cont);if(cont.querySelector(':scope > .mlgf'))return;
      var acordeon=!!cont.closest('.js-modal-private')||!!cont.querySelector('.filter-accordion');
      var ref=cont.querySelector(':scope > .filters-categories-container, :scope > .filters-properties-container');
      cont.insertBefore(bloque(acordeon),ref||cont.firstChild);
      cont.querySelectorAll('.filters-categories-container').forEach(function(c){c.classList.add('mlgf-oculto');});
    });
  }

  /* 3) Surrender: Chandra y look Alma */
  function surrender(){
    if(!esSurrender)return;var T=tabla();if(!T)return;
    var it=[].slice.call(T.querySelectorAll('.js-item-product'));
    var ch=it.filter(function(e){return /CHANDRA/.test((e.querySelector('.js-item-name')||e).textContent.toUpperCase());});
    if(!T.querySelector('.mlg-historia')&&ch.length){var h=document.createElement('div');h.className='mlg-pag mlg-gcard mlg-historia';
      h.innerHTML='<span class="scr">Chandra</span><h3>Cuatro colores, cuatro fases de la luna</h3><ul><li>Negro · Luna nueva · la intuición</li><li>Natural · Luna creciente · los comienzos</li><li>Rojo · Luna llena · la fuerza creadora</li><li>Azul · Luna menguante · saber soltar</li></ul><a href="#">Elegí tu luna</a>';
      h.querySelector('a').onclick=function(e){e.preventDefault();var f=h.nextElementSibling;if(f)f.scrollIntoView({behavior:'smooth',block:'center'});};T.insertBefore(h,ch[0]);}
    if(!T.querySelector('.mlg-lookcard')&&it.length>=6){var lk=document.createElement('a');lk.className='mlg-pag mlg-gcard mlg-lookcard';lk.href='/arma-tu-outfit/';
      lk.innerHTML='<img src="https://cdn.jsdelivr.net/gh/williamgnanio/milega-estilos@main/img/look-alma-lateral.jpg" alt="Look Alma"><div><span class="scr">Armá tu outfit</span><b>13 looks: kimonos, tops, pantalones y faldas</b><small>Elegí el look completo o las piezas que quieras →</small></div>';
      var ref=ch.length?ch[ch.length-1].nextElementSibling:it[Math.min(7,it.length-1)];T.insertBefore(lk,ref||null);}
  }

  function todo(){css();botones();panel();surrender();if(tipoActivo!=null)aplicar();}
  if(!document.querySelector('.section-main-products-grid')&&!document.getElementById('mlgColCab'))return;
  var pend=0;
  new MutationObserver(function(){if(pend)return;pend=1;setTimeout(function(){pend=0;todo();},120);}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',todo);else todo();
})();
