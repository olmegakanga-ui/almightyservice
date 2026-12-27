/**
 * Fonctions absentes des anciens iPhone (iOS 12 à 15), utilisées par Next.js,
 * React ou les bibliothèques. Inclus tel quel dans le HTML : écrire en ES5.
 */
export const LEGACY_POLYFILLS_SCRIPT = `(function(){
  if(typeof globalThis==='undefined')window.globalThis=window;
  function add(o,k,f){if(!o[k])Object.defineProperty(o,k,{value:f,writable:true,configurable:true})}
  add(Object,'hasOwn',function(o,k){return Object.prototype.hasOwnProperty.call(o,k)});
  add(Object,'fromEntries',function(e){var o={};Array.from(e).forEach(function(p){o[p[0]]=p[1]});return o});
  function at(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return n<0||n>=this.length?undefined:this[n]}
  add(Array.prototype,'at',at);add(String.prototype,'at',at);
  add(String.prototype,'replaceAll',function(a,b){return a instanceof RegExp?this.replace(a,b):this.split(a).join(typeof b==='function'?b(a):b)});
  add(Promise,'allSettled',function(l){return Promise.all(Array.from(l).map(function(p){return Promise.resolve(p).then(function(v){return{status:'fulfilled',value:v}},function(r){return{status:'rejected',reason:r}})}))});
  if(!window.queueMicrotask)window.queueMicrotask=function(f){Promise.resolve().then(f)};
})()`
