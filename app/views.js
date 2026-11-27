// HTML for the deal finder pages, built from the deal data.
// Every value is escaped before it goes into the page, so no deal
// text can break the markup.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const dollarsOff = (d) => Math.round((d.was - d.price) * 100) / 100;

const checkedOn = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

const signalBadge = (d) =>
  d.signal === "new-low"
    ? `<span class="badge badge-new">NEW LOW</span>`
    : `<span class="badge badge-strong">STRONG DEAL</span>`;

const alsoAt = (d) =>
  d.also && d.also.length
    ? `<p class="also">Also at: ${d.also
        .map((a) => `${escape(a.store)} ${usd(a.price)}`)
        .join(" · ")}</p>`
    : "";

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="category">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(dollarsOff(d))}</p>
  <p>${signalBadge(d)}</p>
  <p class="checked">Price checked ${checkedOn(d.checked)}</p>
  <p class="deal-links"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)}</a> <a class="btn btn-ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function dealList(deals) {
  if (deals.length === 0) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<div class="grid">${deals.map(dealCard).join("")}</div>`;
}

export function dealPage(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="category">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(dollarsOff(d))} off the usual price of ${usd(d.was)}.</p>
  <p>${signalBadge(d)} <span class="signal-note">${escape(d.signalNote)}</span></p>
  ${alsoAt(d)}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off (${usd(dollarsOff(d))} saved)</dd>
    <dt>Price checked</dt><dd>${checkedOn(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">Buy it at ${escape(d.store)}</a></p>
  <p class="fine">Prices can change during the sale. Check the live price at the store before you pay.</p>
</article>`;
}

export function notFound() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
