/* الدخول على صفحة التطبيق وهي شغالة على الهاتف الوهمي، من غير أي تعديل في الـAPK: صور google_apis نوعها userdebug، فأندرويد بيفتح أدوات فحص الـWebView لأي تطبيق.
   كود الصفحة كله جوّه بلوك if، فمتغيراته مش على window: بنقف لحظة جوّه دالة من دواله وناخد منها eval بنفس السكوب (window.__dv). */
const { sleep } = { sleep: ms => new Promise(r => setTimeout(r, ms)) };
async function page(port) {
  const T = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), t = T.find(x => x.type === 'page' && /localhost|index\.html|127\.0\.0\.1/.test(x.url)); if (!t) throw Error('مفيش صفحة: ' + JSON.stringify(T.map(x => x.url)));
  const ws = new WebSocket(t.webSocketDebuggerUrl), Q = new Map(), ev = {}, errs = []; let n = 0;
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = e => j(Error('ws ' + (e.message || ''))) });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const q = Q.get(d.id); Q.delete(d.id); if (q) d.error ? q[1](Error(d.error.message)) : q[0](d.result) } else { if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; errs.push(((x.exception && x.exception.description) || x.text || '').split('\n').slice(0, 2).join(' | ')) } (ev[d.method] || []).splice(0).forEach(f => f(d.params)) } };
  ws.onclose = () => { for (const q of Q.values()) q[1](Error('الصفحة اتقفلت')); Q.clear() };
  const send = (method, params = {}, ms = 60000) => new Promise((r, j) => { const id = ++n, k = setTimeout(() => { Q.delete(id); j(Error('وقت ' + method + ' ← ' + String(params.expression || '').slice(0, 90))) }, ms); Q.set(id, [x => { clearTimeout(k); r(x) }, x => { clearTimeout(k); j(x) }]); ws.send(JSON.stringify({ id, method, params })) });
  const once = m => new Promise(r => (ev[m] = ev[m] || []).push(r));
  const js = async (e, w) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: !!w, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text).split('\n')[0] + ' ← ' + e.slice(0, 90)); return r.result.value };
  await send('Runtime.enable');
  const hook = async () => { if (await js('typeof window.__dv') === 'function') return;
    await send('Debugger.enable'); const f = await send('Runtime.evaluate', { expression: 'window.lsLogLine' }); if (!f.result.objectId) throw Error('الصفحة لسه ما حمّلتش');
    const b = await send('Debugger.setBreakpointOnFunctionCall', { objectId: f.result.objectId }), hit = once('Debugger.paused'), run = send('Runtime.evaluate', { expression: 'window.lsLogLine()' }), P = await hit;
    const e = await send('Debugger.evaluateOnCallFrame', { callFrameId: P.callFrames[0].callFrameId, expression: 'window.__dv=s=>eval(s),1' }); await send('Debugger.removeBreakpoint', { breakpointId: b.breakpointId }); await send('Debugger.resume'); await run; await send('Debugger.disable'); if (e.exceptionDetails) throw Error(e.exceptionDetails.text) };
  return { js, hook, errs, send, ev: (s, w) => js(`window.__dv(${JSON.stringify(s)})`, w), close: () => { try { ws.close() } catch (e) { } } };
}
module.exports = { page, sleep };
