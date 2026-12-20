(function(){
  var DATA = window.SKILLS || [];
  var app = document.getElementById('app');
  var state = { q:'', verdict:'', bucket:'', platform:'', install:'', gh:'', sort:'default' };
  var advOpen = false;
  var firstHome = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var GH_ICON = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
  var SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  function count(fn){ return DATA.filter(fn).length; }
  function sourceHtml(s){
    if(s.sourceUrl) return '<a href="'+esc(s.sourceUrl)+'" target="_blank" rel="noopener">'+esc(s.sourceUrl)+'</a>';
    return esc(s.source);
  }
  function ghRow(s){
    if(s.github.status==='verified') return '<a class="gh ok" href="'+esc(s.github.url)+'" target="_blank" rel="noopener">'+GH_ICON+'GitHub</a>';
    return '<span class="gh no">'+GH_ICON+'GitHub 链接未核实</span>';
  }
  function verdictTag(v){
    var cls = v==='建议收录'?'rec':(v==='不收录'?'no':'');
    return '<span class="tag '+cls+'">'+esc(v)+'</span>';
  }
  function plainStats(t){
    return String(t==null?'':t)
      .replace(/生财\s*SkillHub\s*/g,'')
      .replace(/腾讯\s*SkillHub\s*/g,'')
      .replace(/skills\.sh\s*/g,'')
      .replace(/ClawHub\s*/g,'')
      .replace(/SkillsMP\s*上?/g,'')
      .replace(/有人反馈安装时提示没有生财 MCP；?/g,'').replace(/有来源的/g,'带依据的').replace(/给来源、/g,'给依据、').replace(/引用来源/g,'引用出处').replace(/生财\s*/g,'')
      .replace(/（\s*页面未见评论）/g,'')
      .replace(/，?作者亦仁，来源清楚/g,'')
      .replace(/、来源是知名开源仓库/g,'')
      .replace(/，稳定性和来源要核实/g,'')
      .replace(/，来源要核实/g,'')
      .replace(/来自\s*的转载，?/g,'')
      .replace(/；与\s*重复的条目以\s*为准/g,'')
      .replace(/（\s*）/g,'')
      .replace(/^[；;，,\s]+/,'')
      .replace(/[，,；;]\s*$/,'')
      .trim();
  }
  function installText(s){
    if(s.installState==='已安装') return '<span class="inst">本机已装</span>';
    if(s.installState==='记录装过，本机未找到') return '<span class="inst off">装过记录，本机未找到</span>';
    return '<span class="inst off">未安装</span>';
  }

  function matches(s){
    if(state.verdict && s.verdict!==state.verdict) return false;
    if(state.bucket && s.buckets.indexOf(state.bucket)<0) return false;
    if(state.platform && s.platform!==state.platform) return false;
    if(state.install==='yes' && s.installState!=='已安装') return false;
    if(state.install==='no' && s.installState==='已安装') return false;
    if(state.gh==='yes' && s.github.status!=='verified') return false;
    if(state.gh==='no' && s.github.status==='verified') return false;
    if(state.q){
      var hay = [s.name,s.what,s.role,s.platform,s.source,s.reason,s.github.url||''].join(' ').toLowerCase();
      var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for(var i=0;i<terms.length;i++){ if(hay.indexOf(terms[i])<0) return false; }
    }
    return true;
  }
  function installNum(s){
    var m = s.stats.match(/(安装|下载)\s*([\d.]+)\s*(K)?/);
    if(!m) return -1;
    var n = parseFloat(m[2]); if(m[3]) n*=1000; return n;
  }

  function opt(label, key, val, n){
    var on = state[key]===val;
    return '<button type="button" class="opt'+(on?' on':'')+'" data-key="'+key+'" data-val="'+esc(val)+'" aria-pressed="'+on+'">'+esc(label)+(n!=null?'<small>'+n+'</small>':'')+'</button>';
  }
  function advActive(){
    var n = 0;
    ['verdict','platform','install','gh'].forEach(function(k){ if(state[k]) n++; });
    if(state.sort!=='default') n++;
    return n;
  }

  function chars(text){
    return text.split('').map(function(c,i){ return '<span class="ch" style="--i:'+i+'">'+esc(c)+'</span>'; }).join('');
  }

  function rowHtml(s, i){
    return '<article class="row" data-i="'+i+'">'
      + '<div class="row-n">'+String(i+1).padStart(2,'0')+'</div>'
      + '<div class="row-main">'
      + '<h3 class="row-name"><a href="#/skill/'+esc(s.id)+'">'+esc(plainStats(s.name))+'</a></h3>'
      + '<p class="row-what">'+esc(plainStats(s.what))+'</p>'
      + '<div class="row-meta">'
      + '<span><b>适合</b><span class="v">'+esc(s.role)+'</span></span>'
      + '<span><b>安装量 / 评分</b><span class="v">'+esc(plainStats(s.stats))+'</span></span>'
      + '<span><b>核实</b><span class="v">'+esc(s.checked)+'</span></span>'
      + '</div></div>'
      + '<div class="row-side">'+verdictTag(s.verdict)+installText(s)+ghRow(s)+'</div>'
      + '</article>';
  }

  function listHtml(){
    var list = DATA.filter(matches);
    if(state.sort==='install') list = list.slice().sort(function(a,b){ return installNum(b)-installNum(a); });
    if(!list.length) return '<div class="empty">没有找到匹配的技能。<button type="button" class="reset" id="resetEmpty" style="margin-left:8px">清除条件</button></div>';
    return list.map(rowHtml).join('');
  }

  function resultText(){
    var n = DATA.filter(matches).length;
    var extra = [];
    if(state.q) extra.push('搜索「'+esc(state.q)+'」');
    if(state.bucket) extra.push(esc(state.bucket));
    return '共 <b>'+n+'</b> 条'+(extra.length?' · '+extra.join(' · '):'');
  }

  function renderHome(){
    var platforms = [];
    DATA.forEach(function(s){ if(platforms.indexOf(s.platform)<0) platforms.push(s.platform); });
    var buckets = ['内容','GEO','模荐','出海找词','其他'];
    var installed = count(function(s){return s.installState==='已安装';});
    var ghv = count(function(s){return s.github.status==='verified';});
    var h = '';
    h += '<section class="hero wrap hero-simple">'
      + '<form class="search reveal" id="searchForm" role="search" style="--d:.3s">'+SEARCH_ICON
      + '<input id="q" type="search" placeholder="搜索名称、用途或岗位" value="'+esc(state.q)+'" autocomplete="off" aria-label="搜索技能">'
      + '<button type="button" class="clear" id="clearQ" aria-label="清除搜索"'+(state.q?'':' hidden')+'>×</button></form>'
      + '<div class="hero-meta reveal" style="--d:2.1s"><span><b>'+DATA.length+'</b>条技能</span><span><b>'+installed+'</b>本机已装</span><span><b>'+ghv+'</b>GitHub 已核实</span></div>'
      + '</section>';

    h += '<section class="catalog wrap">';
    h += '<div class="roles reveal" style="--d:2.3s" role="group" aria-label="按岗位筛选">'
      + '<button type="button" class="role-tab'+(state.bucket===''?' on':'')+'" data-bucket="">全部<span>'+DATA.length+'</span></button>'
      + buckets.map(function(b){ return '<button type="button" class="role-tab'+(state.bucket===b?' on':'')+'" data-bucket="'+esc(b)+'">'+esc(b)+'<span>'+count(function(s){return s.buckets.indexOf(b)>=0;})+'</span></button>'; }).join('')
      + '</div>';
    var act = advActive();
    h += '<div class="bar"><span id="resultText">'+resultText()+'</span>'
      + '<button type="button" class="more" id="moreBtn" aria-expanded="'+advOpen+'" aria-controls="advanced"><i></i>筛选'+(act?'<span class="dot" title="已启用 '+act+' 项"></span>':'')+'</button></div>';
    h += '<div class="advanced'+(advOpen?' open':'')+'" id="advanced"><div><div class="adv-in">'
      + '<div class="frow"><span class="flabel">收录判断</span>'+opt('全部','verdict','')+opt('建议收录','verdict','建议收录')+opt('待核实','verdict','待核实')+opt('不收录','verdict','不收录')+'</div>'
      + '<div class="frow"><span class="flabel">安装状态</span>'+opt('全部','install','')+opt('本机已装','install','yes')+opt('本机未装','install','no')+'</div>'
      + '<div class="frow"><span class="flabel">GitHub</span>'+opt('全部','gh','')+opt('已核实链接','gh','yes',ghv)+opt('未核实','gh','no',DATA.length-ghv)+'</div>'
      + '<div class="frow"><span class="flabel">排序</span><select class="sel" id="sort" aria-label="排序"><option value="default"'+(state.sort==='default'?' selected':'')+'>目录顺序</option><option value="install"'+(state.sort==='install'?' selected':'')+'>安装 / 下载量（仅同口径内可比）</option></select>'
      + (act||state.q||state.bucket?'<button type="button" class="reset" id="resetAll">清除全部条件</button>':'')+'</div>'
      + '</div></div></div>';
    h += '<div class="rows" id="rows">'+listHtml()+'</div>';
    h += '</section>';
    app.innerHTML = h;
    if(!firstHome){
      app.querySelectorAll('.reveal').forEach(function(el){ el.style.animation='none'; el.style.opacity='1'; el.style.transform='none'; });
      app.querySelectorAll('.ch').forEach(function(el){ el.style.animation='none'; el.style.opacity='1'; el.style.transform='none'; el.style.filter='none'; });
    }
    firstHome = false;
    bindHome();
    setupRowReveal(true);
  }

  function refreshList(){
    var rows = document.getElementById('rows');
    if(!rows){ renderHome(); return; }
    rows.innerHTML = listHtml();
    document.getElementById('resultText').innerHTML = resultText();
    var clr = document.getElementById('clearQ'); if(clr) clr.hidden = !state.q;
    var re = document.getElementById('resetEmpty');
    if(re) re.addEventListener('click', resetAll);
    setupRowReveal(false);
  }

  function resetAll(){
    state = { q:'', verdict:'', bucket:'', platform:'', install:'', gh:'', sort:'default' };
    var y = window.scrollY; renderHome(); window.scrollTo(0,y);
  }

  function bindHome(){
    var q = document.getElementById('q');
    document.getElementById('searchForm').addEventListener('submit', function(e){ e.preventDefault(); });
    q.addEventListener('input', function(){ state.q = q.value.trim(); refreshList(); });
    document.getElementById('clearQ').addEventListener('click', function(){ state.q=''; q.value=''; q.focus(); refreshList(); });
    app.querySelectorAll('.role-tab').forEach(function(b){
      b.addEventListener('click', function(){
        state.bucket = b.dataset.bucket;
        app.querySelectorAll('.role-tab').forEach(function(x){ x.classList.toggle('on', x===b); });
        refreshList();
      });
    });
    var more = document.getElementById('moreBtn'), adv = document.getElementById('advanced');
    more.addEventListener('click', function(){
      advOpen = !advOpen;
      more.setAttribute('aria-expanded', advOpen);
      adv.classList.toggle('open', advOpen);
    });
    app.querySelectorAll('.opt').forEach(function(b){
      b.addEventListener('click', function(){
        state[b.dataset.key] = b.dataset.val;
        var y = window.scrollY; renderHome(); window.scrollTo(0,y);
      });
    });
    document.getElementById('sort').addEventListener('change', function(e){
      state.sort = e.target.value;
      var y = window.scrollY; renderHome(); window.scrollTo(0,y);
    });
    var ra = document.getElementById('resetAll'); if(ra) ra.addEventListener('click', resetAll);
    var re = document.getElementById('resetEmpty'); if(re) re.addEventListener('click', resetAll);
  }

  var rowObserver = null;
  function setupRowReveal(animateTop){
    var rows = Array.prototype.slice.call(app.querySelectorAll('.row'));
    if(reduce || !('IntersectionObserver' in window)) return;
    if(rowObserver) rowObserver.disconnect();
    rowObserver = new IntersectionObserver(function(entries){
      var batch = 0;
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        var el = en.target;
        el.style.setProperty('--d', (batch*0.08)+'s');
        batch++;
        el.classList.remove('pre');
        el.classList.add('in');
        rowObserver.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rows.forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.top < window.innerHeight && r.bottom > 0 && !animateTop){ return; }
      el.classList.add('pre');
      rowObserver.observe(el);
    });
  }

  function ghBox(s){
    var g = s.github;
    if(g.status==='verified'){
      var h = '<div class="ghbox"><div class="u"><a href="'+esc(g.url)+'" target="_blank" rel="noopener">'+esc(g.url)+'</a></div>';
      if(g.repo) h += '<div class="u" style="margin-top:8px">仓库：<a href="'+esc(g.repo)+'" target="_blank" rel="noopener">'+esc(g.repo)+'</a></div>';
      h += '<small>已核实。核实日期 '+esc(s.checked)+'（北京时间）。</small></div>';
      return h;
    }
    return '<div class="ghbox no"><b>GitHub 链接未核实</b></div>';
  }

  function renderDetail(id){
    var s = DATA.filter(function(x){return x.id===id;})[0];
    if(!s){ app.innerHTML = '<div class="detail"><a class="back" href="#/">← 返回目录</a><div class="empty">没有找到这个技能。</div></div>'; return; }
    var h = '<div class="detail fade-page"><a class="back" href="#/">← 返回目录</a>';
    h += '<div class="d-eyebrow"><span class="'+(s.verdict==='建议收录'?'rec':'')+'">'+esc(s.verdict)+'</span>'
      + (s.verdictRaw!==s.verdict?'<span>目录原文：'+esc(s.verdictRaw)+'</span>':'')
      + '<span>'+(s.installState==='已安装'?'本机已装':esc(s.installState))+'</span></div>';
    h += '<h1>'+esc(plainStats(s.name))+'</h1>';
    h += '<p class="d-lead">'+esc(plainStats(s.what))+'</p>';
    h += '<div class="d-grid"><div>'
      + '<div class="block"><h2>适合岗位</h2><p>'+esc(s.role)+'</p></div>'
      + '<div class="block"><h2>收录判断</h2><p>'+esc(plainStats(s.reason))+'</p></div>'
      + '<div class="block"><h2>评论里提到的问题</h2><p>'+esc(plainStats(s.comments))+'</p></div>'
      + '<div class="block"><h2>GitHub 对应技能链接</h2>'+ghBox(s)+'</div>'
      + '</div><aside class="side"><h2>基本信息</h2><dl class="kv">'
      + '<dt>名称</dt><dd>'+esc(plainStats(s.name))+'</dd>'
      + '<dt>干什么</dt><dd>'+esc(plainStats(s.what))+'</dd>'
      + '<dt>适合岗位</dt><dd>'+esc(s.role)+'</dd>'
      + '<dt>安装量 / 评分</dt><dd>'+esc(plainStats(s.stats))+'<div class="note">各市场口径不同，只作参考</div></dd>'
      + '<dt>是否已安装</dt><dd>'+esc(plainStats(s.installed))+'</dd>'
      + '<dt>收录判断</dt><dd>'+esc(s.verdictRaw)+'</dd>'
      + '<dt>核实日期</dt><dd>'+esc(s.checked)+'（北京时间）</dd>'
      + '</dl></aside></div></div>';
    app.innerHTML = h;
    window.scrollTo(0,0);
  }

  function renderRank(){
    var groups = [
      ['生财 SkillHub','安装人数', function(s){ return s.platform.indexOf('生财')===0; }],
      ['skills.sh','安装量', function(s){ return s.platform==='skills.sh'; }],
      ['腾讯 SkillHub','下载量', function(s){ return s.platform==='腾讯 SkillHub'; }],
      ['ClawHub','下载量', function(s){ return s.platform==='ClawHub'; }]
    ];
    var h = '<div class="page fade-page"><h1 class="page-title">排行</h1>';
    groups.forEach(function(g){
      var rows = DATA.filter(g[2]).filter(function(s){return installNum(s)>=0;}).sort(function(a,b){return installNum(b)-installNum(a);});
      h += '<div class="rankblock"><div class="sub">按'+esc(g[1])+'从高到低，共 '+rows.length+' 条</div><table><thead><tr><th class="n">#</th><th>名称</th><th>适合岗位</th><th>安装量 / 评分</th><th>收录判断</th><th>GitHub</th></tr></thead><tbody>';
      rows.forEach(function(s,i){
        h += '<tr><td class="n">'+(i+1)+'</td><td><a href="#/skill/'+s.id+'">'+esc(plainStats(s.name))+'</a></td><td>'+esc(s.role)+'</td><td>'+esc(plainStats(s.stats))+'</td><td>'+verdictTag(s.verdict)+'</td><td>'+(s.github.status==='verified'?'<a class="gh ok" href="'+esc(s.github.url)+'" target="_blank" rel="noopener">GitHub</a>':'<span class="gh no">GitHub 链接未核实</span>')+'</td></tr>';
      });
      h += '</tbody></table></div>';
    });
    app.innerHTML = h + '</div>';
    window.scrollTo(0,0);
  }

  function renderAbout(){
    var v = count(function(s){return s.github.status==='verified';});
    app.innerHTML = '<div class="page fade-page"><h1 class="page-title">说明</h1>'
      + '<p class="lead">这是给团队用的内部 skillhub2037，第一版只做目录，不安装、不发布、不上传技能。</p>'
      + '<ul class="about-list"><li>共 '+DATA.length+' 条：本机已装 22 条，外部候选建议收录 3 条，待核实 31 条，不收录 5 条（其中 2 条是按类别合并的）。</li>'
      + '<li>GitHub 链接：已核实 '+v+' 条，未核实 '+(DATA.length-v)+' 条。只写页面或已保存数据里确实出现过的 GitHub 地址。</li>'
      + '<li>安装量、下载量、评分、评论的统计口径不同，只作参考。没看到的写未核实。</li>'
      + '<li>核实日期：2026-12-19（北京时间）。</li></ul></div>';
    window.scrollTo(0,0);
  }

  function route(){
    var hash = location.hash || '#/';
    var nav = 'home';
    if(hash.indexOf('#/skill/')===0){ renderDetail(decodeURIComponent(hash.slice(8))); }
    else if(hash==='#/rank'){ renderRank(); nav='rank'; }
    else if(hash==='#/about'){ renderAbout(); nav='about'; }
    else {
      var m = hash.match(/^#\/\?(.*)$/);
      if(m){
        var p = new URLSearchParams(m[1]);
        ['q','verdict','bucket','platform','install','gh','sort'].forEach(function(k){ if(p.has(k)) state[k]=p.get(k); });
        if(['verdict','platform','install','gh','sort'].some(function(k){return p.has(k) && p.get(k) && p.get(k)!=='default';})) advOpen = true;
      }
      renderHome();
    }
    document.querySelectorAll('.nav a').forEach(function(a){ a.classList.toggle('active', a.dataset.nav===nav); });
  }
  if('scrollRestoration' in history) history.scrollRestoration='manual';
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', function(){ document.getElementById('topbar').classList.toggle('scrolled', window.scrollY>8); }, {passive:true});
  route();

  /* background: slow champagne orbit lines and drifting dust */
  (function(){
    var c = document.getElementById('bg');
    if(!c || !c.getContext) return;
    var ctx = c.getContext('2d');
    var W=0,H=0,dpr=1;
    function size(){
      dpr = Math.min(window.devicePixelRatio||1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W*dpr; c.height = H*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    size();
    window.addEventListener('resize', function(){ size(); if(reduce) draw(0); });
    var dust = [];
    for(var i=0;i<46;i++){
      dust.push({ a: Math.random()*Math.PI*2, r: 0.55+Math.random()*0.75, sp: (0.012+Math.random()*0.02)*(Math.random()<.5?-1:1), s: 0.6+Math.random()*1.3, o: 0.18+Math.random()*0.35, tilt: Math.random() });
    }
    function draw(t){
      ctx.clearRect(0,0,W,H);
      var cx = W*0.72, cy = H*0.34;
      var R = Math.max(W,H)*0.42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32);
      for(var k=0;k<4;k++){
        var rx = R*(0.62+k*0.2), ry = rx*0.36;
        ctx.beginPath();
        ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);
        ctx.strokeStyle = 'rgba(180,140,78,'+(0.16-k*0.025)+')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // moving light arc along outer orbit
      var a0 = t*0.00006;
      for(var k2=0;k2<3;k2++){
        var rx2 = R*(0.82+k2*0.2), ry2 = rx2*0.36;
        var st = a0*(k2%2?-0.8:1) + k2*2.1;
        var grad = ctx.createLinearGradient(Math.cos(st)*rx2, Math.sin(st)*ry2, Math.cos(st+0.9)*rx2, Math.sin(st+0.9)*ry2);
        grad.addColorStop(0,'rgba(203,159,88,0)');
        grad.addColorStop(0.5,'rgba(203,159,88,.55)');
        grad.addColorStop(1,'rgba(203,159,88,0)');
        ctx.beginPath();
        ctx.ellipse(0,0,rx2,ry2,0,st,st+0.9);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      dust.forEach(function(p){
        var ang = p.a + t*0.001*p.sp*6;
        var rx3 = R*p.r*1.25, ry3 = rx3*0.36;
        var x = Math.cos(ang)*rx3, y = Math.sin(ang)*ry3;
        ctx.beginPath();
        ctx.arc(x,y,p.s,0,Math.PI*2);
        ctx.fillStyle = 'rgba(176,136,72,'+p.o+')';
        ctx.fill();
      });
      ctx.restore();
      // soft warm glow that breathes
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R*0.9);
      var pulse = 0.10 + 0.03*Math.sin(t*0.0004);
      g.addColorStop(0,'rgba(214,176,110,'+pulse+')');
      g.addColorStop(1,'rgba(214,176,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0,0,W,H);
    }
    if(reduce){ draw(0); return; }
    var start = performance.now();
    (function loop(now){
      if(!document.hidden) draw(now-start);
      requestAnimationFrame(loop);
    })(start);
  })();
})();
