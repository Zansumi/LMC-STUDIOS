(function(){
  var hoy = new Date().toISOString().slice(0,10);
  document.querySelectorAll('.tag-new[data-until]').forEach(function(t){ if (hoy > t.dataset.until) t.remove(); });

  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-copy]'); if (!b) return;
    var txt = b.dataset.copy, small = b.querySelector('small'), old = small ? small.textContent : '';
    var ok = function(){ if (small){ small.textContent = '· ¡copiado!'; setTimeout(function(){ small.textContent = old; }, 1800); } };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, function(){ if (small) small.textContent = '· ' + txt; });
    else if (small) small.textContent = '· ' + txt;
  });
})();
