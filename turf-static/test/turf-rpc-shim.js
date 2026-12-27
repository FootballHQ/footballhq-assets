/* TURF static shim: google.script.run -> Worker RPC. Load BEFORE app scripts. */
(function(){
'use strict';
var RPC='https://turftest-api.turftrials.workers.dev/rpc';
function call(method,args,ok,fail){
  var ctrl=('AbortController' in window)?new AbortController():null;
  var t=setTimeout(function(){if(ctrl)ctrl.abort()},20000);
  fetch(RPC,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({method:method,args:args||[]}),
    signal:ctrl?ctrl.signal:undefined})
  .then(function(r){return r.json().then(function(b){if(!r.ok||(b&&b.ok===false))throw new Error((b&&b.error)||('HTTP '+r.status));return b&&('result' in b)?b.result:b})})
  .then(function(v){clearTimeout(t);if(ok)ok(v)})
  .catch(function(e){clearTimeout(t);if(fail)fail(e);else console.error('[TURF RPC]',method,e)});
}
function runner(ok,fail){
  return new Proxy({}, {get:function(_,prop){
    if(prop==='withSuccessHandler')return function(f){return runner(f,fail)};
    if(prop==='withFailureHandler')return function(f){return runner(ok,f)};
    if(prop==='withUserObject')return function(){return runner(ok,fail)};
    return function(){call(String(prop),Array.prototype.slice.call(arguments),ok,fail)};
  }});
}
window.google=window.google||{};
window.google.script=window.google.script||{};
window.google.script.run=runner(null,null);
window.TurfRpc={call:function(m){var a=Array.prototype.slice.call(arguments,1);return new Promise(function(res,rej){call(m,a,res,rej)})}};
})();
