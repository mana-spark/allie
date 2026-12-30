"use strict";
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const replies = [
  "Can you let me know by the end of today if we’re on track to launch on Friday?",
  "Please confirm by the end of today whether we can launch on Friday.",
  "Could you let me know by the end of today whether a Friday launch still looks doable?",
  "Could you please confirm by the end of today whether Friday’s launch can proceed?"
];
const select = (group, n) => group.forEach((button,index) => button.setAttribute("aria-pressed",String(n===index)));
const toneButtons = $$(".tones button");
function switchTone(n) {
  select(toneButtons, n);
  $(".stage").dataset.tone = n;
  $$(".orb img").forEach((image,index) => image.classList.toggle("chosen", index === n));
  const target = $("#english");
  target.textContent = replies[n];
  target.classList.remove("change");
  void target.offsetWidth;
  target.classList.add("change");
}
toneButtons.forEach((button,n) => button.addEventListener("click", () => switchTone(n)));

const examples = [
  {
    incoming:"Could we add a dashboard to this release?",
    draft:"这版加不了，我们可以下个版本再评估。",
    result:"We can’t fit the dashboard into this release, but we can revisit it for the next one."
  },
  {
    incoming:"Can we still ship on Friday?",
    draft:"测试还没结束，周五可能延期。我明早再同步。",
    result:"We’re still testing, so Friday may be a bit tight. I’ll update you tomorrow morning."
  }
];
const modes = $$(".mode");
const draft = $("#draft");
const action = $("#try-action");
const hint = $("#edit-hint");
const suggestion = $(".suggestion");
let mode=0, state="draft";
function resetDemo(index) {
  state="draft";
  mode=index;
  select(modes, mode);
  $("#incoming").textContent=examples[mode].incoming;
  draft.value=examples[mode].draft;
  draft.readOnly=true;
  hint.textContent=mode===0?"点一下，试试原地翻译":"先看看 Allie 拟的英文";
  action.textContent=mode===0?"翻译草稿":"生成回复";
  suggestion.hidden=true;
  draft.scrollTop=0;
}
modes.forEach((button,i) => button.addEventListener("click",()=>resetDemo(i)));
action.addEventListener("click",()=>{
  if(state==="filled") {
    resetDemo(mode);
  } else if (state==="draft" && mode===1) {
    state="preview";
    suggestion.hidden=false;
    $(".suggestion span").textContent=examples[mode].result;
    action.textContent="填入输入框";
    hint.textContent="确认上面的预览后再填入";
  } else {
    state="filled";
    suggestion.hidden=true;
    draft.value=examples[mode].result;
    draft.readOnly=false;
    draft.focus({preventScroll:true});
    draft.setSelectionRange(draft.value.length,draft.value.length);
    hint.textContent="现在可以改了，不会发送";
    action.textContent=mode===0?"恢复中文":"重新体验";
  }
});
const download=$("#download"),film=$("#film"),video=$("#film video");
const notice=$("#download .notice"),toast=$(".toast");
let toastTimer;
function status(message) {
  if(download.open) {
    notice.textContent=message;
    notice.hidden=false;
    return;
  }
  clearTimeout(toastTimer);
  toast.hidden=false;
  toast.textContent=message;
  toastTimer=setTimeout(()=>{toast.hidden=true},2500);
}
async function copy(text,ok) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field=document.createElement("textarea");
    const focus=document.activeElement;
    field.value=text;
    field.className="visually-hidden";
    (download.open?download:document.body).append(field);
    field.select();
    let copied=false;
    try {copied=document.execCommand("copy")} catch {}
    field.remove();
    focus?.focus({preventScroll:true});
    if(!copied){status("请手动复制　"+text);return}
  }
  status(ok);
}
$("#copy").addEventListener("click",()=>copy($("#english").textContent,"已复制英文示例"));
$$("[data-share]").forEach(b=>b.addEventListener("click",()=>{
  if (location.protocol!=="https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    status("这是本地预览，请在正式网页中复制分享链接。");return;
  }
  copy(new URL(".",location.href).href,"网页链接已复制，可以发给同事了");
}));
$$("[data-download]").forEach(button => button.addEventListener("click",()=>{
  notice.hidden=true;
  download.showModal();
}));
$("#go-setup").addEventListener("click",()=>download.close());
$("#get-app").addEventListener("click",()=>status("如果下载未开始，请在 Mac 浏览器中打开本页重试。"));
$("#play-demo").addEventListener("click",()=>{
  film.showModal();
  video.currentTime=0;
  video.play().catch(()=>{});
});
film.addEventListener("close",()=>video.pause());
$$("[data-close]").forEach(btn=>btn.addEventListener("click",()=>btn.closest("dialog").close()));
$$("dialog").forEach(d=>d.addEventListener("click",e=>{
  if(e.target!==d)return;
  const box=d.getBoundingClientRect();
  if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)d.close();
}));
