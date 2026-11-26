/** Shared visual shell for marketplace ads and camel booking cards. */
export function contentCard({kind='ad',href,title,image,body,save,meta,footer,badges=''}){
 return `<article class="content-card ${kind==='stud'?'stud-card':'ad-card'}"><div class="content-card-top"><a class="content-card-photo" href="${href}" aria-label="تفاصيل ${title}"><img src="${image}" alt="${title}" loading="lazy"></a><div class="content-card-body">${badges}<a class="content-card-title" data-i18n-ignore href="${href}">${title}</a>${body}</div><div class="content-card-save">${save}</div></div><div class="content-card-meta">${meta}</div><div class="content-card-footer">${footer}</div></article>`;
}
