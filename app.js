(function () {
  const KEY = 'almamnou-min-alsarf-v3-progress';
  const unit = document.body.dataset.unit || 'home';
  const total = Number(document.body.dataset.progressTotal || 0);

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') {
        saved.points = Number(saved.points || 0);
        saved.done = saved.done || {};
        return saved;
      }
    } catch (e) { /* التخزين المحلي قد لا يكون متاحًا */ }
    return { points: 0, done: {} };
  }

  let state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* تجاهل */ }
  }

  function render() {
    document.querySelectorAll('[data-points]').forEach(el => {
      el.textContent = state.points;
    });
    const doneHere = Object.keys(state.done).filter(k => k.startsWith(unit + ':')).length;
    const percent = total ? Math.min(100, Math.round(doneHere / total * 100)) : 0;
    document.querySelectorAll('[data-progress-fill]').forEach(el => {
      el.style.width = percent + '%';
    });
    document.querySelectorAll('[data-progress-text]').forEach(el => {
      el.textContent = total ? `${doneHere} من ${total} أنشطة (${percent}٪)` : '';
    });
  }

  window.awardActivity = function (activity, points) {
    const id = unit + ':' + activity;
    if (!state.done[id]) {
      state.done[id] = true;
      state.points += Number(points || 10);
      save();
    }
    render();
  };

  document.querySelectorAll('[data-cert-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.certScroll);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  render();
})();

(function(){
  function wrap(name, fn){
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function(){ const r = orig.apply(this, arguments); try{ fn.apply(this, arguments); }catch(e){} return r; };
  }
  function fbOk(id){ const el=document.getElementById(id); return el && el.classList.contains('ok'); }
  wrap('inspectCase', function(){ awardActivity('lab',10); });
  wrap('gradeUnit1', function(){ if(fbOk('quizFeedback')) awardActivity('quiz',20); });
  wrap('makeCert', function(){ awardActivity('certificate',10); });
  wrap('showTab', function(){ awardActivity('tabs',10); });
  wrap('checkUnit2', function(){ if(fbOk('u2fb')) awardActivity('training',20); });
  wrap('analyzeWord', function(){ if(fbOk('wordResult')) awardActivity('lab',10); });
  wrap('checkUnit3', function(){ if(fbOk('u3fb')) awardActivity('quiz',20); });
  wrap('gradeFinal', function(){ if(fbOk('finalFb')) awardActivity('final',20); });
  wrap('issueFinalCert', function(){ awardActivity('certificate',10); });
})();
