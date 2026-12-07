const shifts = [
  {id:"welcome",label:"Welcome desk · 09:00–10:30",start:540,end:630,capacity:2},
  {id:"lab",label:"Lab helper · 10:00–11:00",start:600,end:660,capacity:1},
  {id:"pack",label:"Pack down · 11:00–12:00",start:660,end:720,capacity:2},
];
const key="workshop-roster-v1";
let assignments=[];
const status=document.querySelector("#status");
try {assignments=JSON.parse(localStorage.getItem(key)||"[]");}
catch {status.textContent="Browser storage unavailable. Assignments last until refresh.";}
function persist() {
  try {localStorage.setItem(key,JSON.stringify(assignments));}
  catch {status.textContent+=" Browser storage unavailable.";}
}
for(const shift of shifts) document.querySelector("#shift").add(new Option(shift.label,shift.id));
function node(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}
function render() {
  const remaining = shifts.reduce((total, shift) => total + shift.capacity, 0) - assignments.length;
  document.querySelector("#capacity").textContent = assignments.length + " assigned · " + remaining + " openings";
  const roster = document.querySelector("#roster");
  roster.replaceChildren();
  for (const shift of shifts) {
    const [title, time] = shift.label.split(" · ");
    const assigned = assignments.filter(entry => entry.id === shift.id);
    const card = node("article", "", "surface shift-card");
    const progress = document.createElement("progress");
    progress.max = shift.capacity;
    progress.value = assigned.length;
    progress.setAttribute("aria-label", title + " coverage");
    card.append(node("p", time, "kicker"), node("h3", title), progress,
      node("p", assigned.length + " of " + shift.capacity + " filled"));
    if (!assigned.length) card.append(node("p", "No volunteers assigned."));
    const list = document.createElement("ul");
    for (const entry of assigned) {
      const item = node("li", entry.name);
      const remove = node("button", "Remove", "quiet");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove " + entry.name + " from " + title);
      remove.onclick = () => {
        assignments = assignments.filter(candidate => candidate !== entry);
        status.textContent = "Removed " + entry.name + " from " + title + ".";
        status.dataset.state = "success";
        persist();
        render();
        document.querySelector("#volunteer").focus();
      };
      item.append(remove);
      list.append(item);
    }
    card.append(list);
    roster.append(card);
  }
}
document.querySelector("#assign").addEventListener("submit",event=>{
  event.preventDefault();
  const name=document.querySelector("#volunteer").value;
  const shift=shifts.find(item=>item.id===document.querySelector("#shift").value);
  const clash=assignments.some(entry=>{
    const other=shifts.find(item=>item.id===entry.id);
    return entry.name===name && shift.start<other.end && other.start<shift.end;
  });
  if(clash) {status.dataset.state="error";status.textContent=name+" already has an overlapping assignment.";return;}
  if(assignments.filter(entry=>entry.id===shift.id).length>=shift.capacity) {
    status.dataset.state="error";status.textContent="This shift is full.";return;
  }
  assignments.push({name,id:shift.id});
  status.dataset.state="success";
  status.textContent="Assigned "+name+".";
  persist();
  render();
});
render();
