(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=new Intl.NumberFormat(`es-AR`,{style:`currency`,currency:`ARS`,minimumFractionDigits:2});function t(t){if(!Number.isInteger(t))throw Error(`El importe tiene que estar expresado en centavos enteros`);return e.format(t/100).replace(/\u00a0/g,` `)}var n=`La cantidad tiene que ser un número entero mayor que cero`,r={lineas:[],errorAlAgregar:null,erroresPorCodigo:{}};function i(e){if(!/^\d+$/.test(e))return null;let t=Number(e);return t>0&&Number.isSafeInteger(t)?t:null}function a(e,t){return Object.fromEntries(Object.entries(e).filter(([e])=>e!==t))}function o(e,t,r){let o=i(r);return o===null?{...e,erroresPorCodigo:{...e.erroresPorCodigo,[t]:n}}:{...e,lineas:e.lineas.map(e=>e.producto.codigo===t?{...e,cantidad:o}:e),erroresPorCodigo:a(e.erroresPorCodigo,t)}}function s(e,t){return{...e,lineas:e.lineas.filter(e=>e.producto.codigo!==t),erroresPorCodigo:a(e.erroresPorCodigo,t)}}function c(e){return e.producto.precioCentavos*e.cantidad}var l=[{codigo:`LAMP-10W`,nombre:`Lámpara LED 10 W`,precioCentavos:2e5},{codigo:`TIRA-5M`,nombre:`Tira LED 5 m`,precioCentavos:85e4},{codigo:`CABLE-25`,nombre:`Rollo de cable 2,5 mm, 100 m`,precioCentavos:45e5}];function u(e,t){let n=e.querySelector(t);if(!n)throw Error(`Falta el elemento ${t} en la página`);return n}function d({producto:e},n,r){let i=document.createElement(`tr`),a=`error-${e.codigo}`;i.innerHTML=`
    <td>${e.nombre}</td>
    <td class="importe">${t(e.precioCentavos)}</td>
    <td>
      <input class="cantidad" type="text" inputmode="numeric" autocomplete="off"
        aria-label="Cantidad de ${e.nombre}" aria-describedby="${a}" />
      <p class="error" id="${a}" role="alert"></p>
    </td>
    <td class="importe" data-importe></td>
    <td><button type="button" class="secundario" aria-label="Quitar ${e.nombre}">Quitar</button></td>`;let o=u(i,`input`),s=u(i,`.error`),l=u(i,`[data-importe]`);return o.addEventListener(`input`,()=>n(o.value)),u(i,`button`).addEventListener(`click`,r),{fila:i,actualizar(e,n){n===void 0&&Number(o.value)!==e.cantidad&&(o.value=String(e.cantidad)),o.setAttribute(`aria-invalid`,String(n!==void 0)),s.textContent=n??``,l.textContent=n===void 0?t(c(e)):`-`}}}var f=document.querySelector(`#app`);f&&(function(e){e.innerHTML=`
    <section class="tarjeta">
      <h2>Lista de precios</h2>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th class="importe">Precio unitario</th></tr></thead>
        <tbody>${l.map(e=>`
      <tr>
        <td>${e.codigo}</td>
        <td>${e.nombre}</td>
        <td class="importe">${t(e.precioCentavos)}</td>
      </tr>`).join(``)}</tbody>
      </table>
    </section>`}(f),function(e){let a=l.map(e=>`<option value="${e.codigo}">${e.nombre}</option>`).join(``),f=document.createElement(`section`);f.className=`tarjeta`,f.innerHTML=`
    <h2>Pedido</h2>
    <form class="agregar" novalidate>
      <label>Producto <select name="producto">${a}</select></label>
      <label>Cantidad
        <input class="cantidad" name="cantidad" type="text" inputmode="numeric" autocomplete="off"
          aria-describedby="error-agregar" />
      </label>
      <button type="submit">Agregar</button>
    </form>
    <p class="error" id="error-agregar" role="alert"></p>
    <p data-vacio>El pedido no tiene productos.</p>
    <table data-detalle>
      <thead>
        <tr>
          <th>Producto</th><th class="importe">Precio unitario</th><th>Cantidad</th>
          <th class="importe">Importe</th><th></th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
    <div data-resumen>
      <dl class="resumen">
        <dt>Subtotal</dt><dd class="importe" data-subtotal></dd>
        <dt>Descuento por cantidad</dt><dd class="importe" data-descuento></dd>
        <dt class="total">Total a cobrar</dt><dd class="importe total" data-total></dd>
      </dl>
    </div>`,e.append(f);let p=u(f,`form`),m=u(f,`select`),h=u(p,`input`),g=u(f,`#error-agregar`),_=u(f,`[data-vacio]`),v=u(f,`[data-detalle]`),y=u(v,`tbody`),b=u(f,`[data-resumen]`),x=u(f,`[data-subtotal]`),S=u(f,`[data-descuento]`),C=u(f,`[data-total]`),w=new Map,T=r;function E(e){T=e;let n=new Set(T.lineas.map(e=>e.producto.codigo));for(let[e,t]of w)n.has(e)||(t.fila.remove(),w.delete(e));for(let e of T.lineas){let{codigo:t}=e.producto,n=w.get(t);n||(n=d(e,e=>E(o(T,t,e)),()=>E(s(T,t))),w.set(t,n),y.append(n.fila)),n.actualizar(e,T.erroresPorCodigo[t])}_.hidden=T.lineas.length>0,v.hidden=T.lineas.length===0,g.textContent=T.errorAlAgregar??``,h.setAttribute(`aria-invalid`,String(T.errorAlAgregar!==null));let r=function(e){var n,r,i;if(e.errorAlAgregar!==null||Object.keys(e.erroresPorCodigo).length>0)return null;let a=(n=e.lineas,r=n.reduce((e,t)=>e+c(t),0),i=n.reduce((e,t)=>e+t.cantidad,0)>=10?Math.round(r*10/100):0,{subtotalCentavos:r,descuentoCentavos:i,totalCentavos:r-i});return{subtotal:t(a.subtotalCentavos),descuento:t(a.descuentoCentavos),total:t(a.totalCentavos)}}(T);b.hidden=r===null,x.textContent=r?.subtotal??``,S.textContent=r?.descuento??``,C.textContent=r?.total??``}p.addEventListener(`submit`,e=>{e.preventDefault();let t=function(e){return l.find(t=>t.codigo===e)}(m.value);t&&(E(function(e,t,r){let a=i(r);if(a===null)return{...e,errorAlAgregar:n};let o=e.lineas.some(e=>e.producto.codigo===t.codigo)?e.lineas.map(e=>e.producto.codigo===t.codigo?{...e,cantidad:e.cantidad+a}:e):[...e.lineas,{producto:t,cantidad:a}];return{...e,lineas:o,errorAlAgregar:null}}(T,t,h.value)),T.errorAlAgregar===null&&(h.value=``),h.focus())}),h.addEventListener(`input`,()=>{h.value===``&&T.errorAlAgregar!==null&&E({...T,errorAlAgregar:null})}),E(T)}(f));var p=document.querySelector(`#version`);p&&(p.textContent=`1.0.0+60fdc69`);