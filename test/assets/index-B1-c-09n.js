(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=new Intl.NumberFormat(`es-AR`,{style:`currency`,currency:`ARS`,minimumFractionDigits:2});function t(t){if(!Number.isInteger(t))throw Error(`El importe tiene que estar expresado en centavos enteros`);return e.format(t/100).replace(/\u00a0/g,` `)}var n=`La cantidad debe ser un número entero mayor que cero`,r=10,i=10;function a(e){return Number.isInteger(e)&&e>0}var o=[{codigo:`LAMP-10W`,nombre:`Lámpara LED 10 W`,precioCentavos:2e5},{codigo:`TIRA-5M`,nombre:`Tira LED 5 m`,precioCentavos:85e4},{codigo:`CABLE-25`,nombre:`Rollo de cable 2,5 mm, 100 m`,precioCentavos:45e5}],s=`-`;function c(e){return/^-?\d+$/.test(e)?Number(e):NaN}function l(e,t,n){let r=e.querySelector(`#${t}`);r&&(r.textContent=n)}function u(e){let u=[],d=!1;for(let t of o){let r=e.querySelector(`#cantidad-${t.codigo}`),i=r?.value.trim()??``,o=c(i),s=i!==``&&!a(o);r?.setAttribute(`aria-invalid`,String(s)),l(e,`error-${t.codigo}`,s?n:``),s?d=!0:i!==``&&u.push({producto:t,cantidad:o})}let f=d?void 0:function(e){let t=0,o=0;for(let{producto:r,cantidad:i}of e){if(!a(i))throw Error(n);t+=i,o+=r.precioCentavos*i}let s=function(e,t){return e>=r?Math.round(t*i/100):0}(t,o);return{subtotalCentavos:o,descuentoCentavos:s,totalCentavos:o-s}}(u),p=e=>e===void 0?s:t(e);l(e,`subtotal`,p(f?.subtotalCentavos)),l(e,`descuento`,p(f?.descuentoCentavos)),l(e,`total`,p(f?.totalCentavos))}var d=document.querySelector(`#app`);d&&(function(e){e.innerHTML=`
    <section class="tarjeta">
      <h2>Lista de precios</h2>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th class="importe">Precio unitario</th><th>Cantidad</th></tr></thead>
        <tbody>${o.map(e=>`
      <tr>
        <td>${e.codigo}</td>
        <td>${e.nombre}</td>
        <td class="importe">${t(e.precioCentavos)}</td>
        <td>
          <input class="cantidad" id="cantidad-${e.codigo}" type="text" inputmode="numeric"
            autocomplete="off" aria-label="Cantidad de ${e.nombre}"
            aria-describedby="error-${e.codigo}" />
          <p class="error" id="error-${e.codigo}" role="alert"></p>
        </td>
      </tr>`).join(``)}</tbody>
      </table>
    </section>
    <section class="tarjeta">
      <h2>Resumen del pedido</h2>
      <dl class="resumen" aria-live="polite">
        <dt>Subtotal</dt><dd class="importe" id="subtotal"></dd>
        <dt>Descuento por cantidad</dt><dd class="importe" id="descuento"></dd>
        <dt>Total</dt><dd class="importe" id="total"></dd>
      </dl>
    </section>`}(d),u(d),d.addEventListener(`input`,()=>u(d)));var f=document.querySelector(`#version`);f&&(f.textContent=`1.0.0+d3efe1e`);