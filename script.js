// ========== أدوات مساعدة ==========
function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
function loadData(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function showSection(id) {
  document.querySelectorAll("section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "reports") renderReports();
}

// ========== إدارة المعلمين ==========
let teachers = loadData("teachers");
function renderTeachers() {
  const tbody = document.querySelector("#teachersTable tbody");
  tbody.innerHTML = "";
  teachers.forEach((t, i) => {
    tbody.innerHTML += `<tr>
      <td>${t.name}</td><td>${t.subject}</td><td>${t.id}</td>
      <td>${t.email}</td><td>${t.phone}</td>
      <td class="actions">
        <button onclick="editTeacher(${i})">✏️</button>
        <button onclick="deleteTeacher(${i})">🗑️</button>
      </td></tr>`;
  });
  saveData("teachers", teachers);
  updateTeacherOptions();
}
document.getElementById("teacherForm").onsubmit = e => {
  e.preventDefault();
  teachers.push({
    name: tName.value, subject: tSubject.value, id: tId.value,
    email: tEmail.value, phone: tPhone.value
  });
  e.target.reset(); renderTeachers();
};
function deleteTeacher(i){ teachers.splice(i,1); renderTeachers();}
function editTeacher(i){
  const t = teachers[i];
  tName.value=t.name; tSubject.value=t.subject; tId.value=t.id;
  tEmail.value=t.email; tPhone.value=t.phone;
  teachers.splice(i,1); renderTeachers();
}

// ========== إدارة عناصر التقييم ==========
let criteria = loadData("criteria");
function renderCriteria(){
  const tbody=document.querySelector("#criteriaTable tbody");
  tbody.innerHTML="";
  criteria.forEach((c,i)=>{
    tbody.innerHTML+=`<tr>
      <td>${c.name}</td><td>${c.desc}</td><td>${c.max}</td>
      <td class="actions">
        <button onclick="editCriteria(${i})">✏️</button>
        <button onclick="deleteCriteria(${i})">🗑️</button>
      </td></tr>`;
  });
  saveData("criteria", criteria);
  updateCriteriaOptions();
}
document.getElementById("criteriaForm").onsubmit=e=>{
  e.preventDefault();
  criteria.push({name:cName.value,desc:cDesc.value,max:+cMax.value});
  e.target.reset(); renderCriteria();
};
function deleteCriteria(i){criteria.splice(i,1);renderCriteria();}
function editCriteria(i){
  const c=criteria[i];
  cName.value=c.name; cDesc.value=c.desc; cMax.value=c.max;
  criteria.splice(i,1);renderCriteria();
}

// ========== إدارة التقييمات ==========
let evaluations = loadData("evaluations");
function renderEvaluations(){
  const tbody=document.querySelector("#evaluationsTable tbody");
  tbody.innerHTML="";
  evaluations.forEach((e,i)=>{
    tbody.innerHTML+=`<tr>
      <td>${e.teacher}</td><td>${e.criteria}</td><td>${e.score}</td><td>${e.date}</td>
      <td><button onclick="deleteEvaluation(${i})">🗑️</button></td></tr>`;
  });
  saveData("evaluations", evaluations);
  renderSummary();
}
document.getElementById("evaluationForm").onsubmit=e=>{
  e.preventDefault();
  const teacher=eTeacher.value, crit=eCriteria.value;
  const score=+eScore.value;
  const critObj=criteria.find(c=>c.name===crit);
  if(score>critObj.max){alert("الدرجة أكبر من الحد الأقصى!");return;}
  evaluations.push({teacher,criteria:crit,score,date:new Date().toLocaleDateString()});
  e.target.reset(); renderEvaluations();
};
function deleteEvaluation(i){evaluations.splice(i,1);renderEvaluations();}
function renderSummary(){
  const tbody=document.querySelector("#summaryTable tbody");
  tbody.innerHTML="";
  teachers.forEach(t=>{
    const evs=evaluations.filter(e=>e.teacher===t.name);
    if(evs.length){
      //const avg=(evs.reduce((a,b)=>a+b.score,0)/evs.length).toFixed(2);
      const avg=(evs.reduce((a,b)=>a+b.score,0)/1).toFixed(2);
      tbody.innerHTML+=`<tr><td>${t.name}</td><td>${avg}</td></tr>`;
    }
  });
}

// ========== إدارة المستخدمين ==========
let users = loadData("users");
function renderUsers(){
  const tbody=document.querySelector("#usersTable tbody");
  tbody.innerHTML="";
  users.forEach((u,i)=>{
    tbody.innerHTML+=`<tr>
      <td>${u.name}</td><td>${u.email}</td><td>${u.role}</td>
      <td>••••••</td>
      <td><button onclick="deleteUser(${i})">🗑️</button></td></tr>`;
  });
  saveData("users", users);
}
document.getElementById("userForm").onsubmit=e=>{
  e.preventDefault();
  users.push({name:uName.value,email:uEmail.value,role:uRole.value,password:uPassword.value});
  e.target.reset(); renderUsers();
};
function deleteUser(i){users.splice(i,1);renderUsers();}
function togglePassword(){
  uPassword.type = uPassword.type==="password"?"text":"password";
}

// ========== التقارير ==========
let barChart, pieChart;
function renderReports(){
  reportDate.textContent=new Date().toLocaleDateString();
  const ft=filterTeacher.value, fc=filterCriteria.value;
  const filtered = evaluations.filter(e=>
    (ft===""||e.teacher===ft) && (fc===""||e.criteria===fc)
  );

  const teacherNames=[...new Set(filtered.map(e=>e.teacher))];
  const avgScores=teacherNames.map(t=>{
    const evs=filtered.filter(e=>e.teacher===t);
    //return evs.reduce((a,b)=>a+b.score,0)/evs.length;
    return evs.reduce((a,b)=>a+b.score,0)/1;
  });

  if(barChart) barChart.destroy();
  barChart=new Chart(document.getElementById("barChart"),{
    type:"bar",
    data:{labels:teacherNames,datasets:[{label:"مجموع درجات التقييم",data:avgScores}]}
  });

  const critNames=[...new Set(filtered.map(e=>e.criteria))];
  const critTotals=critNames.map(c=>{
    return filtered.filter(e=>e.criteria===c).reduce((a,b)=>a+b.score,0);
  });
  if(pieChart) pieChart.destroy();
  pieChart=new Chart(document.getElementById("pieChart"),{
    type:"pie",
    data:{labels:critNames,datasets:[{data:critTotals}]}
  });
}
function updateTeacherOptions(){
  eTeacher.innerHTML=teachers.map(t=>`<option>${t.name}</option>`).join("");
  filterTeacher.innerHTML=`<option value="">جميع المعلمين</option>`+teachers.map(t=>`<option>${t.name}</option>`).join("");
}
function updateCriteriaOptions(){
  eCriteria.innerHTML=criteria.map(c=>`<option>${c.name}</option>`).join("");
  filterCriteria.innerHTML=`<option value="">جميع العناصر</option>`+criteria.map(c=>`<option>${c.name}</option>`).join("");
}
function printReport(){ window.print(); }

renderTeachers(); renderCriteria(); renderEvaluations(); renderUsers();
updateTeacherOptions(); updateCriteriaOptions();
document.getElementById("filterTeacher").onchange=renderReports;
document.getElementById("filterCriteria").onchange=renderReports;


function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}
