/* Milega · panel "Filtrar por" de los listados (categorías y búsqueda).
   Suma arriba de los filtros del tema: Tipo de prenda y Colección (links a sus categorías).
   Después quedan los del tema: Talle y Precio. Las prendas de talle único no tienen variante de talle,
   así que se aclara debajo del filtro de talle. Para cambiar los links: editar GRUPOS. */
(function(){
  if(window.__mlgFiltros)return;window.__mlgFiltros=1;
  var GRUPOS=[
    {t:'Tipo de prenda',l:[['Vestidos & monos','/ver-todo/vestidos-monos/'],['Pantalones & faldas','/ver-todo/pantalones-faldas/'],['Tops & kimonos','/ver-todo/blusas-y-musculosas/'],['Looks armados','/arma-tu-outfit/']]},
    {t:'Colección',l:[['Surrender SS27','/colecciones/surrender-ss2027/'],['Celebro mi Diosa','/colecciones/celebro-mi-diosa/'],['Eterna','/colecciones/eterna-otono-invierno-new-in/'],['Chamanic Soul','/colecciones/chamanic-soul/']]}
  ];
  var NOTA='Muchas prendas son talle único (S a L) y no aparecen en este filtro.';
  function ruta(p){return p.replace(/^\/(cl|co|uy)\//,'/');}
  var aqui=ruta(location.pathname);
  function css(){
    if(document.getElementById('mlgFiltrosCss'))return;var s=document.createElement('style');s.id='mlgFiltrosCss';
    s.textContent='.mlgf-g{margin-bottom:6px}.mlgf-g ul{list-style:none;padding:0;margin:0 0 14px}.mlgf-g li{margin:0 0 9px}'+
      '.mlgf-g a.mlgf-l{font-size:13px;color:inherit;text-decoration:none}.mlgf-g a.mlgf-l:hover{text-decoration:underline}'+
      '.mlgf-g a.mlgf-l.on{font-weight:700;color:#73202F}'+
      '.mlgf-acc .mlgf-t{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;padding:16px 0;font:inherit;font-size:14px;color:inherit;cursor:pointer;text-align:left}'+
      '.mlgf-acc .mlgf-t:after{content:"";width:7px;height:7px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin-right:4px;transition:transform .2s}'+
      '.mlgf-acc .mlgf-t[aria-expanded=true]:after{transform:rotate(-135deg)}.mlgf-acc ul{display:none}.mlgf-acc.abierto ul{display:block}'+
      '.mlgf-acc{border-bottom:1px solid rgba(0,0,0,.1)}'+
      '.mlgf-nota{font-size:11.5px;line-height:1.4;color:#7a6f6a;margin:-4px 0 14px}'+
      '.filters-categories-container.mlgf-oculto{display:none!important}';
    document.head.appendChild(s);
  }
  function bloque(acordeon){
    var w=document.createElement('div');w.className='mlgf';
    w.innerHTML=GRUPOS.map(function(g,i){
      var lis=g.l.map(function(x){return '<li><a class="mlgf-l'+(ruta(x[1])===aqui?' on':'')+'" href="'+x[1]+'">'+x[0]+'</a></li>';}).join('');
      if(acordeon)return '<div class="mlgf-g mlgf-acc'+(i===0?' abierto':'')+'"><button type="button" class="mlgf-t" aria-expanded="'+(i===0)+'">'+g.t+'</button><ul>'+lis+'</ul></div>';
      return '<div class="mlgf-g"><h6 class="filters-title">'+g.t+'</h6><ul class="bottom-line">'+lis+'</ul></div>';
    }).join('');
    if(acordeon)w.addEventListener('click',function(e){var b=e.target.closest('.mlgf-t');if(!b)return;var g=b.parentNode;var ab=!g.classList.contains('abierto');g.classList.toggle('abierto',ab);b.setAttribute('aria-expanded',ab);});
    return w;
  }
  function nota(cont){
    cont.querySelectorAll('.js-filter-container').forEach(function(f){
      if(f.dataset.mlgf)return;var k=(f.getAttribute('data-component-value')||'')+' '+((f.querySelector('.filters-title,.accordion-toggle-label')||{}).textContent||'');
      if(!/talle/i.test(k))return;f.dataset.mlgf=1;
      var p=document.createElement('p');p.className='mlgf-nota';p.textContent=NOTA;
      var opts=f.querySelector('.filters-options,.filters-options-accordion');if(opts)opts.appendChild(p);else f.appendChild(p);
    });
  }
  function poner(){
    var hubo=false;
    document.querySelectorAll('.filters-desktop-content, .js-modal-private .modal-body').forEach(function(cont){
      if(!cont.querySelector('.filters-properties-container, .filters-categories-container'))return;
      hubo=true;nota(cont);
      if(cont.querySelector(':scope > .mlgf'))return;
      var acordeon=!!cont.closest('.js-modal-private')||!!cont.querySelector('.filter-accordion');
      var ref=cont.querySelector(':scope > .filters-categories-container, :scope > .filters-properties-container');
      cont.insertBefore(bloque(acordeon),ref||cont.firstChild);
      cont.querySelectorAll('.filters-categories-container').forEach(function(c){c.classList.add('mlgf-oculto');});
    });
    if(hubo)css();
  }
  if(!/^\/((cl|co|uy)\/)?(search|colecciones|ver-todo|productos\/?$|milega-sale|esencias|accesorios|fiesta|hogar)/.test(location.pathname)&&!document.querySelector('.section-main-products-grid'))return;
  var pend=0;
  new MutationObserver(function(){if(pend)return;pend=1;setTimeout(function(){pend=0;poner();},150);}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',poner);else poner();
})();
