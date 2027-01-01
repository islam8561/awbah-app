/* (1.1.1) ساعة الصفحة = ساعة الهاتف. بيتحمّل من أول سطور index.html لما فرق التوقيت عند مكوّن العرض يطلع غير بتاع الهاتف بس (clkOff).
   مكوّن العرض (WebView) بياخد من الهاتف اسم المنطقة بس، وقواعد التوقيت الصيفي محزومة جوّاه من يوم ما اتبنى (Chromium: base/i18n/icu_util.cc).
   فلو ما اتحدّثش من قبل ٢٠٢٣ مش عارف إن مصر رجّعت التوقيت الصيفي: كل وقت مكتوب قبل ساعة الهاتف بساعة من آخر أبريل لآخر أكتوبر، وأي تذكير
   على ساعة ثابتة بيتأخر ساعة. (الأذان نفسه والودجت من أندرويد، فوقتهم صح.)
   الحل: دوال الوقت المحلي بتاخد الفرق من أندرويد (PageClock.java)، واللحظة نفسها ما بتتلمسش.
   وبيشتغل بس لو قواعد الهاتف أحدث من قواعد المكوّن. العكس (هاتف قديم ومكوّن محدّث) بيفضل زي ما هو: المكوّن هو اللي صح. التجربة: node tools/clock.js */
(function(T){
  var D=Date,P=D.prototype,M=6e4,DAY=864e5,F=Intl.DateTimeFormat;
  /* مين أحدث؟ تغييرات حقيقية بالترتيب: يوكون ٢٠٢٠، ساموا ٢٠٢١، الأردن ٢٠٢٢، مصر ٢٠٢٣، كازاخستان ٢٠٢٤، باراجواي ٢٠٢٥. بنعدّ كل واحد عارف كام */
  var K=[['America/Whitehorse',2020,12,-420],['Pacific/Apia',2021,12,780],['Asia/Amman',2022,12,180],['Africa/Cairo',2023,7,180],['Asia/Almaty',2024,6,300],['America/Asuncion',2025,6,-180]];
  function know(off){var n=0;K.forEach(function(k){try{if(off(k[0],D.UTC(k[1],k[2]-1,1))===k[3])n++}catch(e){}});return n}
  function inZone(z,t){var o={};new F('en-US-u-nu-latn',{timeZone:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(t).forEach(function(x){o[x.type]=+x.value});
    return(D.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute)-t)/M}
  if(know(function(z,t){return AwbahClock.at(z,t)})<=know(inZone))return;

  function off(t){var k=T.length-1;while(k&&t<T[k][0])k--;return T[k][1]*M}      /* فرق الهاتف عن UTC في اللحظة t */
  function wall(t){return new D(t+off(t))}                                        /* ساعة الحائط، بتتقري بدوال UTC */
  /* ساعة حائط ← لحظة، زي المتصفح (ECMA-262) وزي PrayerCalc.wall: الساعة اللي ما بتجيش أو بتيجي مرتين يوم التغيير بفرق ما قبله */
  function at(w){var a=w-off(w-DAY),b=w-off(w+DAY);return off(a)===w-a?a:off(b)===w-b?b:a}
  function bad(d){return isNaN(d.getTime())}
  function p2(n){return('0'+n).slice(-2)}

  ['FullYear','Month','Date','Day','Hours','Minutes','Seconds','Milliseconds'].forEach(function(k){
    P['get'+k]=function(){return wall(this.getTime())['getUTC'+k]()};
    if(k!=='Day')P['set'+k]=function(){var x=wall(this.getTime());x['setUTC'+k].apply(x,arguments);return this.setTime(at(x.getTime()))}});
  P.getTimezoneOffset=function(){return bad(this)?NaN:-off(this.getTime())/M};
  P.toString=function(){if(bad(this))return'Invalid Date';var o=off(this.getTime())/M,z=Math.abs(o),a=wall(this.getTime()).toUTCString().split(/,? /);
    return a[0]+' '+a[2]+' '+a[1]+' '+a[3]+' '+a[4]+' GMT'+(o<0?'-':'+')+p2(Math.floor(z/60))+p2(z%60)};
  P.toDateString=function(){return this.toString().slice(0,bad(this)?12:15)};
  P.toTimeString=function(){return bad(this)?'Invalid Date':this.toString().slice(16)};

  /* نص فيه منطقة صريحة أو يوم لوحده (ISO) = لحظة معروفة، وغير كده ساعة محلية: بتتقري كأنها UTC، فتطلع ساعة الحائط نفسها */
  function parse(s){s=String(s);var t=D.parse(s);return isNaN(t)||/^[+-]?\d{4,6}(-\d\d){0,2}$|Z\s*$|GMT|UTC|:\d\d(\.\d+)?\s*[+-]\d\d:?\d\d/i.test(s)?t:at(D.parse(s+(/\dT\d/.test(s)?'Z':' GMT')))}
  function N(v){var n=arguments.length,r;if(!new.target)return new N().toString();
    r=!n?new D():n>1?new D(at(D.UTC.apply(D,arguments))):new D(typeof v==='string'?parse(v):v);return new.target===N?r:Object.setPrototypeOf(r,new.target.prototype)}
  N.prototype=P;P.constructor=N;N.now=function(){return D.now()};N.UTC=D.UTC;N.parse=parse;

  /* الكتابة (Intl) بتطلع بقواعد المكوّن: بنديله اللحظة اللي ساعتها عنده = ساعتنا. منطقة تانية مطلوبة بالاسم (زي UTC) ما بتتلمسش */
  var home=new F().resolvedOptions().timeZone;
  function own(o){return!o||!o.timeZone||o.timeZone===home&&home!=='UTC'}
  function fake(v){var w=wall(v===undefined?D.now():+v);return bad(w)?v:new D(w.getUTCFullYear(),w.getUTCMonth(),w.getUTCDate(),w.getUTCHours(),w.getUTCMinutes(),w.getUTCSeconds(),w.getUTCMilliseconds())}
  function I(l,o){var f=new F(l,o);if(own(o)){var g=f.format,q=f.formatToParts;
      Object.defineProperty(f,'format',{value:function(d){return g(fake(d))}});Object.defineProperty(f,'formatToParts',{value:function(d){return q.call(f,fake(d))}})}return f}
  I.prototype=F.prototype;I.supportedLocalesOf=F.supportedLocalesOf;
  ['toLocaleString','toLocaleDateString','toLocaleTimeString'].forEach(function(k){var g=P[k];P[k]=function(l,o){return g.call(own(o)?fake(this):this,l,o)}});
  Intl.DateTimeFormat=I;window.Date=N;window.CLKON=1})(window.CLK);
