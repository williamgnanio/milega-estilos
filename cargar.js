/* Milega: carga fuentes y estilos mlg- en las páginas que lo incluyen */
(function(){
  function css(href){if(document.querySelector('link[href="'+href+'"]'))return;var l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l);}
  css('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,700;1,400&family=Red+Hat+Display:wght@400;500;700&display=swap');
  css('https://cdn.jsdelivr.net/gh/williamgnanio/milega-estilos@aa10418c33f843e2c90fce8a7152192dc4862a54/milega.css');
})();
