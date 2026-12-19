/* KNPL busy helper - shows clearly that something is working. No dependencies.
   - thin gold bar at the top for ANY request that takes more than 0.25 s
   - small "Working…" pill for actions (POST) that take more than 0.4 s
   - full-screen "Saving…" card (blocks taps, prevents double submit) when fetch(url,{block:true})
   - fetch(url,{quiet:true}) = background refresh, shows nothing */
(function () {
  if (window.KBusy) return;
  var css = document.createElement("style");
  css.textContent = "#kb-bar{position:fixed;left:0;top:0;height:3px;width:100%;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .25s;background:linear-gradient(90deg,transparent,#f2c46b,transparent);background-size:40% 100%;background-repeat:no-repeat;animation:kbs 1.1s ease-in-out infinite}#kb-bar.on{opacity:1}@keyframes kbs{from{background-position:-40% 0}to{background-position:140% 0}}" +
    "#kb-pill{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translate(-50%,20px);z-index:2147483000;display:flex;gap:9px;align-items:center;max-width:92vw;padding:9px 16px;border-radius:999px;background:#101c38;color:#fff;border:1px solid rgba(242,196,107,.5);box-shadow:0 8px 24px rgba(0,0,0,.45);font:600 13px/1.3 Poppins,system-ui,sans-serif;opacity:0;pointer-events:none;transition:.25s}#kb-pill.on{opacity:1;transform:translate(-50%,0)}" +
    "#kb-ov{position:fixed;inset:0;z-index:2147483001;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,9,22,.72);backdrop-filter:blur(3px)}#kb-ov.on{display:flex}" +
    "#kb-ov .c{max-width:340px;width:100%;text-align:center;padding:22px 20px;border-radius:18px;background:#0e1a36;color:#fff;border:1px solid rgba(242,196,107,.45);box-shadow:0 18px 50px rgba(0,0,0,.55);font:500 14px/1.5 Poppins,system-ui,sans-serif}#kb-ov b{display:block;font-size:16px;margin:10px 0 4px;color:#f2c46b}#kb-ov small{display:block;color:#b9c4dc;margin-top:6px}" +
    ".kb-s{width:30px;height:30px;border-radius:50%;border:3px solid rgba(255,255,255,.18);border-top-color:#f2c46b;animation:kbr .9s linear infinite;display:inline-block;flex:none}#kb-pill .kb-s{width:16px;height:16px;border-width:2px}@keyframes kbr{to{transform:rotate(360deg)}}";
  document.head.appendChild(css);
  var bar = document.createElement("div"); bar.id = "kb-bar";
  var pill = document.createElement("div"); pill.id = "kb-pill"; pill.setAttribute("role", "status");
  pill.innerHTML = '<i class="kb-s"></i><span>Working… please wait <span style="opacity:.75">/ കാത്തിരിക്കൂ</span></span>';
  var ov = document.createElement("div"); ov.id = "kb-ov"; ov.setAttribute("role", "alertdialog");
  ov.innerHTML = '<div class="c"><i class="kb-s"></i><b id="kb-t">Saving… please wait</b><span id="kb-m">Please don’t close or refresh this page.<br>ദയവായി ഈ പേജ് അടയ്ക്കുകയോ refresh ചെയ്യുകയോ വേണ്ട.</span><small id="kb-slow"></small></div>';
  function mount() { document.body.appendChild(bar); document.body.appendChild(pill); document.body.appendChild(ov); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  var any = 0, act = 0, blk = 0, tBar, tPill, tSlow;
  function upd() {
    clearTimeout(tBar); clearTimeout(tPill);
    if (any > 0) tBar = setTimeout(function () { if (any > 0) bar.classList.add("on"); }, 250); else bar.classList.remove("on");
    if (act > 0 && !blk) tPill = setTimeout(function () { if (act > 0 && !blk) pill.classList.add("on"); }, 400); else pill.classList.remove("on");
    if (blk > 0) { ov.classList.add("on"); clearTimeout(tSlow); tSlow = setTimeout(function () { var s = document.getElementById("kb-slow"); if (s && blk > 0) s.textContent = "Still working – the network is a little slow. Almost there. / കുറച്ചു കൂടി സമയം എടുക്കും."; }, 8000); }
    else { ov.classList.remove("on"); clearTimeout(tSlow); var s2 = document.getElementById("kb-slow"); if (s2) s2.textContent = ""; }
  }
  var of = window.fetch.bind(window);
  window.fetch = function (u, o) {
    o = o || {}; var quiet = !!o.quiet, block = !!o.block, post = /post/i.test(o.method || ""), url = String(u && u.url || u);
    if (quiet || /fonts\.g|\.(png|jpe?g|webp|svg|gif|woff2?)(\?|$)/i.test(url)) return of(u, o);
    any++; if (post) act++; if (block) blk++; upd();
    var done = function () { any--; if (post) act--; if (block) blk--; upd(); };
    var p; try { p = of(u, o); } catch (e) { done(); throw e; }
    return p.then(function (r) { done(); return r; }, function (e) { done(); throw e; });
  };
  window.KBusy = { show: function (t, m) { if (t) document.getElementById("kb-t").textContent = t; if (m) document.getElementById("kb-m").innerHTML = m; blk++; upd(); }, hide: function () { blk = Math.max(0, blk - 1); upd(); } };
})();
