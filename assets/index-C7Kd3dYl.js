(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=new Intl.NumberFormat(`es-AR`,{style:`currency`,currency:`ARS`,minimumFractionDigits:2});function t(t){if(!Number.isInteger(t))throw Error(`El importe tiene que estar expresado en centavos enteros`);return e.format(t/100).replace(/\u00a0/g,` `)}var n=[{codigo:`LAMP-10W`,nombre:`Lámpara LED 10 W`,precioCentavos:2e5},{codigo:`TIRA-5M`,nombre:`Tira LED 5 m`,precioCentavos:85e4},{codigo:`CABLE-25`,nombre:`Rollo de cable 2,5 mm, 100 m`,precioCentavos:45e5}];function r(e,t){let n=e.querySelector(t);if(!n)throw Error(`Falta el elemento ${t} en la pantalla`);return n}var i=document.querySelector(`#app`);i&&(function(e){e.innerHTML=`
    <section class="tarjeta">
      <h2>Lista de precios</h2>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th class="importe">Precio unitario</th></tr></thead>
        <tbody>${n.map(e=>`
      <tr>
        <td>${e.codigo}</td>
        <td>${e.nombre}</td>
        <td class="importe">${t(e.precioCentavos)}</td>
      </tr>`).join(``)}</tbody>
      </table>
    </section>`}(i),function(e){let i=n.map(({codigo:e,nombre:n,precioCentavos:r})=>`
      <tr>
        <td><label for="cantidad-${e}">${n}</label></td>
        <td class="importe">${t(r)}</td>
        <td>
          <input id="cantidad-${e}" class="cantidad" type="text" maxlength="6"
            autocomplete="off" aria-describedby="error-${e}" />
          <p id="error-${e}" class="error" aria-live="polite"></p>
        </td>
      </tr>`).join(``),a=document.createElement(`section`);a.className=`tarjeta`,a.innerHTML=`
    <h2>Pedido</h2>
    <table>
      <thead><tr><th>Producto</th><th class="importe">Precio unitario</th><th>Cantidad</th></tr></thead>
      <tbody>${i}</tbody>
    </table>
    <table id="importes" class="importes" hidden>
      <tbody>
        <tr><th scope="row">Subtotal</th><td id="subtotal" class="importe"></td></tr>
        <tr><th scope="row">Descuento por cantidad</th><td id="descuento" class="importe"></td></tr>
        <tr class="total"><th scope="row">Total a cobrar</th><td id="total" class="importe"></td></tr>
      </tbody>
    </table>`,e.append(a);let o=n.map(e=>({producto:e,entrada:r(a,`#cantidad-${e.codigo}`),mensaje:r(a,`#error-${e.codigo}`)})),s=r(a,`#importes`),c=r(a,`#subtotal`),l=r(a,`#descuento`),u=r(a,`#total`);function d(){let e=o.filter(({entrada:e})=>e.value.trim()!==``),n=e.map(({producto:e,entrada:t})=>{var n;return{producto:e,cantidad:(n=t.value.trim(),/^-?\d+$/.test(n)?Number(n):NaN)}}),r=function(e){let t=e.flatMap(({cantidad:e},t)=>{let n=function(e){if(!Number.isInteger(e))return`La cantidad tiene que ser un número entero`;if(e<=0)return`La cantidad tiene que ser mayor que cero`}(e);return n===void 0?[]:[{indiceLinea:t,motivo:n}]});if(t.length>0)return{valido:!1,errores:t};let n=e.reduce((e,{cantidad:t})=>e+t,0),r=e.reduce((e,{producto:t,cantidad:n})=>e+t.precioCentavos*n,0),i=n>=10?function(e){return Math.floor((e*10+50)/100)}(r):0;return{valido:!0,subtotalCentavos:r,descuentoCentavos:i,totalCentavos:r-i}}(n),i=new Map(r.valido?[]:r.errores.map(({indiceLinea:t,motivo:n})=>[e[t],n]));for(let e of o){let t=i.get(e)??``;e.mensaje.textContent=t,e.entrada.setAttribute(`aria-invalid`,String(t!==``))}s.hidden=!r.valido||n.length===0,r.valido&&(c.textContent=t(r.subtotalCentavos),l.textContent=t(r.descuentoCentavos),u.textContent=t(r.totalCentavos))}for(let{entrada:e}of o)e.addEventListener(`input`,d);d()}(i));var a=document.querySelector(`#version`);a&&(a.textContent=`1.0.0+ff1a97c`);