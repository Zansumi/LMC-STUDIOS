function avFallback(img, ini){
  var next = (img.dataset.try || '').split(',').filter(Boolean);
  if (next.length){ img.src = next.shift(); img.dataset.try = next.join(','); return; }
  var sp = document.createElement('span'); sp.className = 'av-ini'; sp.textContent = ini; img.replaceWith(sp);
}
