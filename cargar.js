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
  css('https://cdn.jsdelivr.net/gh/williamgnanio/milega-estilos@aa10418c33f843e2c90fce8a7152192dc4862a54/milega.css');
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',limpiar);
})();
