export const styles = `
:root {
  color-scheme:light;
  --bg:#fff; --ink:#101014; --muted:#484850; --sheet:#f7f7f8; --line:#dedee2;
  --control:#76767e; --hover:#303036; --error:#901336; --dim:#e9e9ed; --hint:#515158;
  --pad:clamp(16px,3vw,32px);
  font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  -webkit-font-smoothing:antialiased;
}
@media(prefers-color-scheme:dark){
  :root:not([data-theme=light]){
    color-scheme:dark; --bg:#0c0c0f; --ink:#fafafa; --muted:#bdbdc6; --sheet:#17171b;
    --line:#323238; --control:#96969e; --hover:#dadadf; --error:#ffa9ba; --dim:#29292f; --hint:#b4b4bd;
  }
}
:root[data-theme=dark]{
  color-scheme:dark; --bg:#0c0c0f; --ink:#fafafa; --muted:#bdbdc6; --sheet:#17171b;
  --line:#323238; --control:#96969e; --hover:#dadadf; --error:#ffa9ba; --dim:#29292f; --hint:#b4b4bd;
}
*{box-sizing:border-box;min-width:0}
[hidden],:empty:is([role=status],[role=alert]){display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);overflow-wrap:anywhere}
.wrap{max-width:1160px;margin-inline:auto;padding-inline:max(var(--pad),env(safe-area-inset-left),env(safe-area-inset-right))}
header{border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top)}
.bar,.wordmark,.bar-actions,.account,.heading,.section-heading,.privacy,.controls{display:flex;align-items:center}
.bar,.heading,.section-heading,.privacy{justify-content:space-between;gap:8px}
.bar{min-height:68px}
.wordmark{font-size:1.125rem;letter-spacing:-.04em;font-weight:650;gap:6px}
.wordmark span{margin-left:8px;padding-left:14px;border-left:1px solid var(--line);font-size:.93rem;font-weight:500;color:var(--muted);letter-spacing:-.02em}
main{padding-block:clamp(20px,4vw,54px) max(36px,env(safe-area-inset-bottom))}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(1.7rem,3.1vw,2.25rem);line-height:1.14;letter-spacing:-.045em;text-wrap:balance;font-weight:650}
h2{font-size:1.25rem;letter-spacing:-.03em;line-height:1.24}
h3{font-size:1rem;letter-spacing:-.02em}
p,.muted,[role=status]{color:var(--muted)}
p,[role=status],[role=alert]{font-size:.9375rem;line-height:1.5;text-wrap:pretty}
[role=status]:not(:empty),[role=alert]:not(:empty){margin-top:12px}
.issue{color:var(--error);font-weight:500}
button,input,textarea{font:inherit;color:inherit}
label{display:block;font-size:.9rem;font-weight:550;cursor:pointer}
label .muted{font-weight:400}
input:not([type=checkbox],[type=range],[type=file]),textarea{
  display:block;width:100%;margin-top:6px;border:1px solid var(--control);border-radius:10px;
  background:var(--bg);min-height:46px;padding:10px 12px;font-size:1rem;font-weight:400
}
textarea{resize:vertical}
::placeholder{opacity:1;color:var(--hint)}
button,a,summary{cursor:pointer;font-size:.9rem;font-weight:550;line-height:1.35;display:inline-flex;align-items:center;min-height:44px;min-width:44px;gap:9px;color:inherit}
button{
  border-radius:999px;border:1px solid var(--control);padding:10px 18px;
  background:var(--bg);justify-content:center;letter-spacing:-.012em;
}
a{text-underline-offset:4px}
a svg{width:17px;transform:rotate(-45deg)}
a:hover{text-decoration-thickness:2px}
svg{flex:none;vertical-align:middle}
.primary{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.plain{border-color:transparent;padding:6px 12px;background:transparent}
.icon{width:44px;height:44px;padding:0}
[data-theme=dark] .moon,[data-theme=light] .sun{display:none}
@media(prefers-color-scheme:dark){:root:not([data-theme]) .moon{display:none}}
@media(prefers-color-scheme:light){:root:not([data-theme]) .sun{display:none}}
button:hover:enabled,summary:hover{background:var(--sheet);border-color:var(--ink)}
.plain:hover:enabled{background:var(--dim);border-color:transparent}
.primary:hover:enabled{background:var(--hover);border-color:var(--hover)}
button:disabled{background:var(--dim);border-color:var(--control);color:var(--muted);cursor:wait}
.choice{display:flex;align-items:center;gap:12px;min-height:44px;font-size:.9rem;font-weight:400;line-height:1.45}
input[type=checkbox]{margin:0;flex:0 0 20px;height:20px;width:20px;accent-color:var(--ink);cursor:pointer}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
[tabindex="-1"]{scroll-margin-top:24px}
@media(prefers-reduced-motion:no-preference){
 button,summary{transition:background-color .14s,border-color .14s,transform .12s}
 button:active:enabled{transform:translateY(1px)}
}
#authGateCard{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.95fr);max-width:980px;margin:clamp(0px,3vh,40px) auto 0;gap:clamp(40px,8vw,112px);align-items:center}
.access>p{margin-top:10px}
form{display:grid;gap:14px;margin-top:20px}
.choice span{text-wrap:pretty}
#loginForm button,#pitchForm button{width:100%;min-height:48px;font-size:.96rem}
.divider{display:flex;align-items:center;gap:14px;color:var(--muted);font-size:.85rem}
.divider:before,.divider:after{content:"";height:1px;background:var(--line);flex:1}
aside{display:grid;gap:24px;background:var(--sheet);border-radius:20px;padding:clamp(22px,3vw,36px)}
aside h2{font-size:clamp(1.55rem,2.5vw,2rem);text-wrap:balance;letter-spacing:-.04em}
aside a{justify-self:start}
.boundary{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px}
.boundary p{margin-top:5px}
.boundary+.boundary{border-top:1px solid var(--line);padding-top:24px}
.heading,.section-heading,.account,.privacy{flex-wrap:wrap}
.account{gap:10px;color:var(--muted);font-size:.93rem}
.badge{font-size:.82rem;font-weight:550;background:var(--sheet);border:1px solid var(--line);padding:4px 10px;border-radius:999px}
.editor{margin-top:26px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border:1px solid var(--line);border-radius:18px}
.preview,.compose{padding:var(--pad)}
.preview{background:var(--sheet);border-radius:0 17px 17px 0;border-left:1px solid var(--line)}
.preview .section-heading{min-height:44px;margin:-10px 0 10px}
#drop{border-radius:12px}
#drop.drag{outline:3px solid var(--ink);outline-offset:3px}
#pick{width:100%;min-height:280px;aspect-ratio: 16 / 11;border:1px dashed var(--control);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:20px;text-align:center}
#pick>svg{width:30px;height:30px;margin-bottom:8px}
#pick strong{font-size:1.1rem;letter-spacing:-.02em}
#pick button{margin-top:12px}
.note{display:flex;align-items:start;gap:10px;margin-top:18px;font-size:.9rem}
video{width:100%;aspect-ratio:16/10;background:#080808;display:block;object-fit:contain;border-radius:10px}
.controls{gap:8px;flex-wrap:wrap;margin-top:8px}
.controls input{margin:0;min-height:44px;min-width:80px;flex:1;accent-color:var(--ink)}
.controls span{font-size:.82rem;font-variant-numeric:tabular-nums}
#results,.connections,.privacy{margin-top:30px;padding-top:18px;border-top:1px solid var(--line)}
#pitchResult{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border:1px solid var(--line);border-radius:16px;margin-top:18px}
article{padding:var(--pad)}
article:nth-child(odd){border-right:1px solid var(--line)}
article:nth-child(n+3){border-top:1px solid var(--line)}
article h3{margin:6px 0 18px;font-size:1.125rem;line-height:1.28}
article p{color:var(--ink);white-space:pre-wrap;margin-top:4px}
article small{color:var(--muted);font-size:.85rem;font-weight:500}
article p+small{display:block;margin-top:14px}
article .section-heading{margin-top:14px;align-items:baseline}
#platformGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;margin-top:16px}
.channel{display:flex;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:12px;min-height:70px;padding:12px;gap:8px;flex-wrap:wrap}
.channel strong,.channel span{display:block;font-size:.95rem}
.channel span{color:var(--muted);font-size:.875rem}
details{margin-top:14px}
summary{list-style:none;gap:8px}
summary::-webkit-details-marker{display:none}
details[open] svg{transform:rotate(180deg)}
ul{padding:0;list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 18px;font-size:.92rem}
.privacy p{margin-top:6px}
@media(max-width:880px){
 #authGateCard{gap:32px}
 #platformGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .controls{gap:4px}.controls button{padding-inline:6px}
}
@media(max-width:740px){
 .bar{min-height:60px}
 #authGateCard,.editor,#pitchResult,#platformGrid{grid-template-columns:minmax(0,1fr)}
 #authGateCard{max-width:460px;margin-top:0}
 aside{gap:18px;padding:20px}
 .boundary+.boundary{padding-top:18px}
 .editor{margin-top:18px}
 .preview{border-radius:0 0 17px 17px;border:0;border-top:1px solid var(--line)}
 #pick{min-height:190px;aspect-ratio:auto}
 article:nth-child(odd){border-right:0}
 article+article{border-top:1px solid var(--line)}
 .channel{min-height:62px;padding:8px 12px}
 ul{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:410px){
 .wordmark{font-size:1rem;gap:3px}
 .wordmark span{font-size:.84rem;margin-left:5px;padding-left:8px}
 .wordmark svg{width:22px}
 .bar{gap:2px}.bar-actions .plain:not(.icon){padding-inline:6px;font-size:.84rem}
 #loginForm{gap:11px;margin-top:14px}
 .choice{font-size:.875rem;gap:10px}
 .controls{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto}
 .controls input{min-width:0;width:100%}
}
@media(max-height:620px) and (max-width:410px){
 .bar{min-height:48px}
 main{padding-top:12px}
 .compose{padding-block:12px}
 #pitchForm{gap:10px;margin-top:14px}
 .access>p{margin-top:6px;line-height:1.35}
 #loginForm{margin-top:10px;gap:8px}
 #loginForm .choice{line-height:1.35}
}
`;
