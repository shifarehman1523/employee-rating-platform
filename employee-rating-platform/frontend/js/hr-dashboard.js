let loggedInUser=null;
let companyId=null;
let employees=[];
let allEmployees=[];
let users=[];
let jobs=[];
let requests=[];
let ratings=[];
let allRatings=[];
document.addEventListener("DOMContentLoaded",initializeDashboard);

async function initializeDashboard(){
    loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));
    if(!loggedInUser){
        window.location.href="../index.html";
        return;
    }
    if(String(loggedInUser.role).toUpperCase()!=="HR"){
        window.location.href="../index.html";
        return;
    }
    companyId=loggedInUser.company?loggedInUser.company.id:loggedInUser.companyId;
    setupHRProfile();
    setupNavigation();
    setupButtons();
    setupEmployeeSearch();
    setupCompanyEmployeeSearch();
    setupRatingControls();
    await loadDashboardData();
    const sectionFromUrl=window.location.hash.substring(1);
    if(sectionFromUrl==="jobsSection"){
        showSection("jobsSection");
    }else if(sectionFromUrl==="employeesSection"){
        showSection("employeesSection");
    }else if(sectionFromUrl==="ratingsSection"){
        showSection("ratingsSection");
    }else if(sectionFromUrl==="requestsSection"){
        showSection("requestsSection");
    }else{
        showSection("dashboardSection");
    }
}

function setupHRProfile(){
    const name=loggedInUser.name||"HR MANAGER";
    const welcome=document.getElementById("welcomeMessage");
    const hrName=document.getElementById("hrName");
    const avatar=document.getElementById("profileAvatar");
    if(welcome)welcome.textContent="Welcome back, "+name;
    if(hrName)hrName.textContent=name;
    if(avatar)avatar.textContent=name.charAt(0).toUpperCase();
}

function setupNavigation(){
    document.querySelectorAll(".nav-item[data-section]").forEach(item=>{
        item.addEventListener("click",function(e){
            e.preventDefault();
            showSection(this.getAttribute("data-section"));
        });
    });
    const logout=document.getElementById("logoutBtn");
    if(logout){
        logout.addEventListener("click",function(){
            localStorage.removeItem("loggedInUser");
            window.location.href="../index.html";
        });
    }
}

function showSection(sectionId){
    document.querySelectorAll(".dashboard-section").forEach(section=>{
        section.classList.remove("active-section");
    });
    const section=document.getElementById(sectionId);
    if(section)section.classList.add("active-section");
    document.querySelectorAll(".nav-item[data-section]").forEach(item=>{
        item.classList.remove("active");
    });
    const activeItem=document.querySelector('.nav-item[data-section="'+sectionId+'"]');
    if(activeItem)activeItem.classList.add("active");
    window.location.hash=sectionId;
}

function setupButtons(){
    const postJobBtn=document.getElementById("postJobBtn");
    const postJobBtnSection=document.getElementById("postJobBtnSection");
    if(postJobBtn)postJobBtn.addEventListener("click",openJobModal);
    if(postJobBtnSection)postJobBtnSection.addEventListener("click",openJobModal);
    const viewJobsBtn=document.getElementById("viewJobsBtn");
    if(viewJobsBtn)viewJobsBtn.addEventListener("click",()=>showSection("jobsSection"));
    const viewRequestsBtn=document.getElementById("viewRequestsBtn");
    if(viewRequestsBtn)viewRequestsBtn.addEventListener("click",()=>showSection("requestsSection"));
    const viewAllEmployeesBtn=document.getElementById("viewAllEmployeesBtn");
    if(viewAllEmployeesBtn)viewAllEmployeesBtn.addEventListener("click",()=>showSection("employeesSection"));
    const viewAllRatingsBtn=document.getElementById("viewAllRatingsBtn");
    if(viewAllRatingsBtn)viewAllRatingsBtn.addEventListener("click",()=>showSection("ratingsSection"));
    const viewAllRequestsBtn=document.getElementById("viewAllRequestsBtn");
    if(viewAllRequestsBtn)viewAllRequestsBtn.addEventListener("click",()=>showSection("requestsSection"));
    const closeJobModal=document.getElementById("closeJobModal");
    const cancelJobBtn=document.getElementById("cancelJobBtn");
    if(closeJobModal)closeJobModal.addEventListener("click",closeJobModalWindow);
    if(cancelJobBtn)cancelJobBtn.addEventListener("click",closeJobModalWindow);
    const closeEmployeeModal=document.getElementById("closeEmployeeModal");
    if(closeEmployeeModal)closeEmployeeModal.addEventListener("click",closeEmployeeModalWindow);
    const closeApplicantsModal=document.getElementById("closeApplicantsModal");
    if(closeApplicantsModal)closeApplicantsModal.addEventListener("click",closeApplicantsModalWindow);
    const jobForm=document.getElementById("jobForm");
    if(jobForm)jobForm.addEventListener("submit",saveJob);
    window.addEventListener("click",function(e){
        if(e.target===document.getElementById("jobModal"))closeJobModalWindow();
        if(e.target===document.getElementById("employeeModal"))closeEmployeeModalWindow();
        if(e.target===document.getElementById("applicantsModal"))closeApplicantsModalWindow();
        if(e.target===document.getElementById("ratingModal"))closeRatingModalWindow();
    });
}

function setupRatingControls(){
    const addRatingBtn=document.getElementById("addRatingBtn");
    const closeRatingModal=document.getElementById("closeRatingModal");
    const cancelRatingBtn=document.getElementById("cancelRatingBtn");
    const ratingForm=document.getElementById("ratingForm");
    if(addRatingBtn)addRatingBtn.addEventListener("click",openRatingModal);
    if(closeRatingModal)closeRatingModal.addEventListener("click",closeRatingModalWindow);
    if(cancelRatingBtn)cancelRatingBtn.addEventListener("click",closeRatingModalWindow);
    if(ratingForm)ratingForm.addEventListener("submit",saveRating);
}

async function loadDashboardData(){
    try{
        if(!companyId){
            console.error("HR company ID not found.");
            alert("Your company information could not be found. Please login again.");
            return;
        }
        const results=await Promise.all([
            apiGet("/employees/company/"+companyId),
            apiGet("/users"),
            apiGet("/jobs"),
            apiGet("/requests"),
            apiGet("/ratings"),
            apiGet("/employees")
        ]);
        employees=Array.isArray(results[0])?results[0]:[];
        users=Array.isArray(results[1])?results[1]:[];
        jobs=Array.isArray(results[2])?results[2]:[];
        requests=Array.isArray(results[3])?results[3]:[];
        ratings=Array.isArray(results[4])?results[4]:[];
        allRatings=Array.isArray(results[4])?results[4]:[];
        allEmployees=Array.isArray(results[5])?results[5]:[];
        filterCompanyData();
        updateKPIs();
        renderRatingOverview();
        renderTopRatedEmployees();
        renderEmployeePerformance();
        renderCompanyEmployees();
        renderRecentRatings();
        renderRecentJobs();
        renderRecentRequests();
        renderHiringOverview();
        renderAllEmployees();
        renderAllRatings();
        renderAllJobs();
        renderAllRequests();
    }catch(error){
        console.error("Dashboard loading error:",error);
        alert("Unable to load HR dashboard data. Please check your backend.");
    }
}

function filterCompanyData(){
    if(!companyId)return;
    employees=employees.filter(employee=>{
        const employeeCompanyId=employee.company?employee.company.id:employee.companyId;
        if(employeeCompanyId==null)return true;
        return Number(employeeCompanyId)===Number(companyId);
    });
    const employeeIds=employees.map(employee=>Number(employee.id));
    ratings=ratings.filter(rating=>employeeIds.includes(Number(rating.employeeId)));
    jobs=jobs.filter(job=>job.companyId==null||Number(job.companyId)===Number(companyId));
    requests=requests.filter(request=>request.companyId==null||Number(request.companyId)===Number(companyId));
}

function updateKPIs(){
    setText("totalEmployees",employees.length);
    const average=ratings.length?ratings.reduce((sum,r)=>sum+Number(r.rating||0),0)/ratings.length:0;
    setText("averageRating",average.toFixed(1));
    const openJobs=jobs.filter(job=>String(job.status||"OPEN").toUpperCase()==="OPEN").length;
    setText("openJobs",openJobs);
    const pendingApplications=requests.filter(request=>request.jobId!=null&&String(request.status||"PENDING").toUpperCase()==="PENDING").length;
    setText("pendingRequests",pendingApplications);
    setText("pendingApplications",pendingApplications);
    setText("totalApplications",requests.filter(request=>request.jobId!=null).length);
}

function setText(id,value){
    const element=document.getElementById(id);
    if(element)element.textContent=value;
}

function renderStars(rating){
    const value=Number(rating||0);
    let stars="";
    for(let i=1;i<=5;i++){
        if(value>=i)stars+="★";
        else if(value>=i-0.5)stars+="★";
        else stars+="☆";
    }
    return stars;
}

function getEmployeeRating(employeeId){
    const employeeRatings=ratings.filter(r=>Number(r.employeeId)===Number(employeeId));
    if(!employeeRatings.length)return 0;
    return employeeRatings.reduce((sum,r)=>sum+Number(r.rating||0),0)/employeeRatings.length;
}

function getAnyEmployeeRating(employeeId){
    const employeeRatings=allRatings.filter(r=>Number(r.employeeId)===Number(employeeId));
    if(!employeeRatings.length)return 0;
    return employeeRatings.reduce((sum,r)=>sum+Number(r.rating||0),0)/employeeRatings.length;
}

function getEmployeeById(employeeId){
    return employees.find(employee=>Number(employee.id)===Number(employeeId));
}

function getAnyEmployeeById(employeeId){
    return allEmployees.find(employee=>Number(employee.id)===Number(employeeId));
}

function renderRatingOverview(){
    const average=ratings.length?ratings.reduce((sum,r)=>sum+Number(r.rating||0),0)/ratings.length:0;
    setText("dashboardAverageRating",average.toFixed(1));
    const stars=document.getElementById("dashboardRatingStars");
    if(stars)stars.textContent=renderStars(average);
    for(let i=1;i<=5;i++){
        const count=ratings.filter(r=>Math.round(Number(r.rating||0))===i).length;
        setText("rating"+i+"Count",count);
        const bar=document.getElementById("rating"+i+"Bar");
        if(bar)bar.style.width=(ratings.length?(count/ratings.length)*100:0)+"%";
    }
}

function renderTopRatedEmployees(){
    const container=document.getElementById("topRatedEmployees");
    if(!container)return;
    const ranked=employees.map(employee=>({employee:employee,rating:getEmployeeRating(employee.id)})).filter(item=>item.rating>0).sort((a,b)=>b.rating-a.rating).slice(0,5);
    if(!ranked.length){
        container.innerHTML='<div class="empty-state">No rated employees yet.</div>';
        return;
    }
    container.innerHTML=ranked.map((item,index)=>`
<div class="top-rated-item">
<div class="rank-number">${index+1}</div>
<div class="top-rated-info"><strong>${escapeHtml(item.employee.name||"Employee")}</strong><span>${escapeHtml(item.employee.department||"Department")}</span></div>
<div class="top-rated-score">${item.rating.toFixed(1)} ★</div>
</div>`).join("");
}

function renderEmployeePerformance(){
    const counts={excellent:0,good:0,average:0,needsImprovement:0};
    employees.forEach(employee=>{
        const rating=getEmployeeRating(employee.id);
        if(rating>=4.5)counts.excellent++;
        else if(rating>=3.5)counts.good++;
        else if(rating>=2.5)counts.average++;
        else if(rating>0)counts.needsImprovement++;
    });
    const total=employees.length||1;
    setText("excellentCount",counts.excellent);
    setText("goodCount",counts.good);
    setText("averageCount",counts.average);
    setText("needsImprovementCount",counts.needsImprovement);
    setBarHeight("excellentBar",(counts.excellent/total)*100);
    setBarHeight("goodBar",(counts.good/total)*100);
    setBarHeight("averageBar",(counts.average/total)*100);
    setBarHeight("needsImprovementBar",(counts.needsImprovement/total)*100);
}

function setBarHeight(id,value){
    const bar=document.getElementById(id);
    if(bar)bar.style.height=Math.max(value,4)+"%";
}

function renderCompanyEmployees(){
    const tbody=document.getElementById("employeesTableBody");
    if(!tbody)return;
    if(!employees.length){
        tbody.innerHTML='<tr><td colspan="5" class="empty-table">No employees found.</td></tr>';
        return;
    }
    tbody.innerHTML=employees.slice(0,8).map(employee=>{
        const rating=getEmployeeRating(employee.id);
        const status=rating>0?"Rated":"Not rated";
        return`<tr><td><strong>${escapeHtml(employee.name||"Employee")}</strong></td><td>${escapeHtml(employee.department||"-")}</td><td><span class="rating-value">${rating?rating.toFixed(1)+" ★":"-"}</span></td><td>${status}</td><td><button class="action-btn view-btn" onclick="viewEmployee(${employee.id})">View</button></td></tr>`;
    }).join("");
}

function renderRecentRatings(){
    const container=document.getElementById("recentRatingsContainer");
    if(!container)return;
    const recent=ratings.slice().reverse().slice(0,5);
    if(!recent.length){
        container.innerHTML='<div class="empty-state">No ratings available.</div>';
        return;
    }
    container.innerHTML=`<div class="table-wrapper"><table><thead><tr><th>Employee</th><th>Reviewer</th><th>Role</th><th>Rating</th><th>Feedback</th></tr></thead><tbody>${recent.map(rating=>{
        const employee=getEmployeeById(rating.employeeId);
        const employeeName=employee?employee.name:"Unknown Employee";
        const reviewerName=rating.reviewerName||"Unknown Reviewer";
        const reviewerRole=String(rating.reviewerRole||"").toUpperCase();
        let roleText="Reviewer";
        if(reviewerRole==="HR")roleText="HR Manager";
        else if(reviewerRole==="MANAGER")roleText="Manager";
        else if(reviewerRole)roleText=rating.reviewerRole;
        const ratingValue=Number(rating.rating||0);
        const feedback=rating.comment||rating.feedback||"No feedback";
        return`<tr><td><strong>${escapeHtml(employeeName)}</strong></td><td>${escapeHtml(reviewerName)}</td><td>${escapeHtml(roleText)}</td><td>${renderStars(ratingValue)} ${ratingValue.toFixed(1)}</td><td>${escapeHtml(feedback)}</td></tr>`;
    }).join("")}</tbody></table></div>`;
}

function renderRecentJobs(){
    const container=document.getElementById("recentJobsContainer");
    if(!container)return;
    const recent=jobs.slice().reverse().slice(0,5);
    if(!recent.length){
        container.innerHTML='<div class="empty-state">No job openings yet.</div>';
        return;
    }
    container.innerHTML=recent.map(job=>{
        const applicants=requests.filter(request=>Number(request.jobId)===Number(job.id)).length;
        return`<div class="activity-item"><div class="activity-icon job-icon">💼</div><div class="activity-content"><strong>${escapeHtml(job.title||"Job Opening")}</strong><span>${applicants} applicant${applicants===1?"":"s"} • ${escapeHtml(job.status||"OPEN")}</span></div></div>`;
    }).join("");
}

function renderRecentRequests(){
    const container=document.getElementById("recentRequestsContainer");
    if(!container)return;
    const recent=requests.filter(request=>request.jobId!=null).slice().reverse().slice(0,5);
    if(!recent.length){
        container.innerHTML='<div class="empty-state">No job applications yet.</div>';
        return;
    }
    container.innerHTML=recent.map(request=>{
        const employee=getEmployeeById(request.employeeId);
        const job=jobs.find(item=>Number(item.id)===Number(request.jobId));
        return`<div class="activity-item"><div class="activity-icon request-icon">↗</div><div class="activity-content"><strong>${escapeHtml(employee?employee.name:"Employee")}</strong><span>${escapeHtml(job?job.title:"Job Application")} • ${escapeHtml(request.status||"PENDING")}</span></div></div>`;
    }).join("");
}

function renderHiringOverview(){
    const openJobs=jobs.filter(job=>String(job.status||"OPEN").toUpperCase()==="OPEN").length;
    const applications=requests.filter(request=>request.jobId!=null);
    const pending=applications.filter(request=>String(request.status||"PENDING").toUpperCase()==="PENDING").length;
    const accepted=applications.filter(request=>String(request.status||"").toUpperCase()==="ACCEPTED").length;
    const rejected=applications.filter(request=>String(request.status||"").toUpperCase()==="REJECTED").length;
    setText("overviewOpenJobs",openJobs);
    setText("overviewApplications",applications.length);
    setText("overviewPendingRequests",pending);
    setText("overviewAcceptedRequests",accepted);
    setText("overviewRejectedRequests",rejected);
}

function renderAllEmployees(){
    const tbody=document.getElementById("allEmployeesTableBody");
    if(!tbody)return;
    setText("employeeRecordCount",employees.length);
    if(!employees.length){
        tbody.innerHTML='<tr><td colspan="5" class="empty-table">No employees found.</td></tr>';
        return;
    }
    renderEmployeeTable(employees);
}

function renderAllJobs(){
    const container=document.getElementById("allJobsContainer");
    if(!container)return;
    if(!jobs.length){
        container.innerHTML='<div class="empty-state">No jobs posted yet.</div>';
        return;
    }
    container.innerHTML=jobs.map(job=>{
        const applicants=requests.filter(request=>Number(request.jobId)===Number(job.id)).length;
        return`<div class="job-card"><div class="job-card-header"><div><h3>${escapeHtml(job.title||"Job Opening")}</h3><span class="job-status">${escapeHtml(job.status||"OPEN")}</span></div><strong>${applicants} Applicant${applicants===1?"":"s"}</strong></div><p>${escapeHtml(job.description||"No description provided.")}</p><div class="job-card-footer"><span>Minimum Rating: ${Number(job.minRating||0).toFixed(1)} ★</span><div><button class="action-btn view-btn" onclick="viewApplicants(${job.id})">Applicants</button><button class="action-btn edit-btn" onclick="editJob(${job.id})">Edit</button><button class="action-btn delete-btn" onclick="deleteJob(${job.id})">Delete</button></div></div></div>`;
    }).join("");
}

function renderAllRequests(){
    const tbody=document.getElementById("allRequestsTableBody");
    if(!tbody)return;
    const applications=requests.filter(request=>request.jobId!=null);
    if(!applications.length){
        tbody.innerHTML='<tr><td colspan="6" class="empty-table">No job applications found.</td></tr>';
        return;
    }
    tbody.innerHTML=applications.map(request=>{
        const employee=getEmployeeById(request.employeeId);
        const job=jobs.find(item=>Number(item.id)===Number(request.jobId));
        const status=String(request.status||"PENDING").toUpperCase();
        let actions="";
        if(status==="PENDING"){
            actions=`<button class="action-btn accept-btn" onclick="acceptRequest(${request.id})">Accept</button><button class="action-btn reject-btn" onclick="rejectRequest(${request.id})">Reject</button>`;
        }else{
            actions=`<span class="status-text">${escapeHtml(status)}</span>`;
        }
        return`<tr><td>${escapeHtml(employee?employee.name:"Employee")}</td><td>${escapeHtml(job?job.title:"Job")}</td><td>Job Application</td><td>${escapeHtml(request.message||"-")}</td><td>${escapeHtml(status)}</td><td>${actions}</td></tr>`;
    }).join("");
}

function renderAllRatings(){
    const tbody=document.getElementById("allRatingsTableBody");
    if(!tbody)return;
    if(!ratings.length){
        tbody.innerHTML='<tr><td colspan="6" class="empty-table">No ratings found.</td></tr>';
        return;
    }
    tbody.innerHTML=ratings.slice().reverse().map(rating=>{
        const employee=getEmployeeById(rating.employeeId);
        const reviewerName=rating.reviewerName||"Unknown Reviewer";
        const reviewerRole=String(rating.reviewerRole||"Reviewer").toUpperCase();
        const ratingValue=Number(rating.rating||0);
        const feedback=rating.comment||rating.feedback||"No feedback";
        return`<tr><td>${escapeHtml(employee?employee.name:"Unknown Employee")}</td><td>${escapeHtml(reviewerName)}</td><td>${escapeHtml(reviewerRole)}</td><td>${renderStars(ratingValue)} ${ratingValue.toFixed(1)}</td><td>${escapeHtml(feedback)}</td><td><button class="action-btn edit-btn" onclick="editRating(${rating.id})">Edit</button><button class="action-btn delete-btn" onclick="deleteRating(${rating.id})">Delete</button></td></tr>`;
    }).join("");
}

function openJobModal(){
    const modal=document.getElementById("jobModal");
    const form=document.getElementById("jobForm");
    if(!modal)return;
    if(form)form.reset();
    setText("jobModalTitle","Post New Job");
    const hidden=document.getElementById("editingJobId");
    if(hidden)hidden.value="";
    modal.classList.add("show");
}

function closeJobModalWindow(){
    const modal=document.getElementById("jobModal");
    if(modal)modal.classList.remove("show");
}

function editJob(jobId){
    const job=jobs.find(item=>Number(item.id)===Number(jobId));
    if(!job)return;
    const modal=document.getElementById("jobModal");
    const hidden=document.getElementById("editingJobId");
    const title=document.getElementById("jobTitle");
    const description=document.getElementById("jobDescription");
    const minRating=document.getElementById("jobMinRating");
    if(hidden)hidden.value=job.id;
    if(title)title.value=job.title||"";
    if(description)description.value=job.description||"";
    if(minRating)minRating.value=job.minRating||0;
    setText("jobModalTitle","Edit Job");
    if(modal)modal.classList.add("show");
}

async function saveJob(e){
    e.preventDefault();
    const editingId=document.getElementById("editingJobId")?.value;
    const title=document.getElementById("jobTitle")?.value.trim();
    const description=document.getElementById("jobDescription")?.value.trim();
    const minRating=Number(document.getElementById("jobMinRating")?.value||0);
    if(!title||!description){
        alert("Please fill all job details.");
        return;
    }
    const jobData={title:title,description:description,companyId:companyId,minRating:minRating,status:"OPEN"};
    try{
        if(editingId){
            const updated=await apiPut("/jobs/"+editingId,jobData);
            const index=jobs.findIndex(job=>Number(job.id)===Number(editingId));
            if(index!==-1)jobs[index]=updated;
        }else{
            const created=await apiPost("/jobs",jobData);
            jobs.push(created);
        }
        closeJobModalWindow();
        renderAllJobs();
        renderRecentJobs();
        updateKPIs();
        renderHiringOverview();
    }catch(error){
        console.error("Job save error:",error);
        alert("Unable to save job. Please check your backend.");
    }
}

async function deleteJob(jobId){
    if(!confirm("Are you sure you want to delete this job?"))return;
    try{
        await apiDelete("/jobs/"+jobId);
        jobs=jobs.filter(job=>Number(job.id)!==Number(jobId));
        requests=requests.filter(request=>Number(request.jobId)!==Number(jobId));
        renderAllJobs();
        renderRecentJobs();
        renderRecentRequests();
        renderAllRequests();
        updateKPIs();
        renderHiringOverview();
    }catch(error){
        console.error("Delete job error:",error);
        alert("Unable to delete job.");
    }
}

async function acceptRequest(requestId){
    try{
        const request=requests.find(item=>Number(item.id)===Number(requestId));
        if(!request||request.jobId==null){
            alert("Only job applications can be accepted by HR.");
            return;
        }
        const updated=await apiPut("/requests/"+requestId+"/accept",{});
        updateRequestInArray(updated);
        refreshRequestViews();
        alert("Application accepted successfully.");
    }catch(error){
        console.error("Accept application error:",error);
        alert("Unable to accept application.");
    }
}

async function rejectRequest(requestId){
    try{
        const request=requests.find(item=>Number(item.id)===Number(requestId));
        if(!request||request.jobId==null){
            alert("Only job applications can be rejected by HR.");
            return;
        }
        const updated=await apiPut("/requests/"+requestId+"/reject",{});
        updateRequestInArray(updated);
        refreshRequestViews();
        alert("Application rejected successfully.");
    }catch(error){
        console.error("Reject application error:",error);
        alert("Unable to reject application.");
    }
}

function updateRequestInArray(updated){
    if(!updated)return;
    const index=requests.findIndex(request=>Number(request.id)===Number(updated.id));
    if(index!==-1)requests[index]=updated;
}

function refreshRequestViews(){
    renderAllRequests();
    renderRecentRequests();
    renderRecentJobs();
    renderHiringOverview();
    updateKPIs();
}

function viewEmployee(employeeId){
    const employee=getAnyEmployeeById(employeeId);
    const modal=document.getElementById("employeeModal");
    const details=document.getElementById("employeeDetails");
    if(!employee||!details)return;
    const rating=getAnyEmployeeRating(employee.id);
    const employeeRatings=allRatings.filter(item=>Number(item.employeeId)===Number(employee.id));
    const contact=employee.contact;
    const state=employee.state;
    const education=employee.education;
    const skills=employee.skills;
    const jobRole=employee.jobRole;
    const aboutMe=employee.aboutMe;
    details.innerHTML=`<div class="profile-details"><h2>${escapeHtml(employee.name||"Employee")}</h2><p><strong>Email:</strong> ${escapeHtml(employee.email||"-")}</p><p><strong>Contact:</strong> ${escapeHtml(contact||"-")}</p><p><strong>Department:</strong> ${escapeHtml(employee.department||"-")}</p><p><strong>State:</strong> ${escapeHtml(state||"-")}</p><p><strong>Education:</strong> ${escapeHtml(education||"-")}</p><p><strong>Skills:</strong> ${escapeHtml(skills||"-")}</p><p><strong>Job Role:</strong> ${escapeHtml(jobRole||"-")}</p><p><strong>About Me:</strong> ${escapeHtml(aboutMe||"-")}</p><p><strong>Average Rating:</strong> ${rating?rating.toFixed(1)+" ★":"Not rated"}</p><h3>Ratings & Feedback</h3>${employeeRatings.length?employeeRatings.map(item=>`<div class="rating-detail"><strong>${escapeHtml(item.reviewerName||"Reviewer")}</strong><span>${escapeHtml(item.reviewerRole||"Reviewer")} • ${Number(item.rating||0).toFixed(1)} ★</span><p>${escapeHtml(item.comment||item.feedback||"No feedback provided.")}</p></div>`).join(""):"<p>No ratings or feedback available.</p>"}</div>`;
    if(modal)modal.classList.add("show");
}

function closeEmployeeModalWindow(){
    const modal=document.getElementById("employeeModal");
    if(modal)modal.classList.remove("show");
}

function viewApplicants(jobId){
    const job=jobs.find(item=>Number(item.id)===Number(jobId));
    const modal=document.getElementById("applicantsModal");
    const title=document.getElementById("applicantsModalTitle");
    const container=document.getElementById("applicantsContainer");
    if(!container)return;
    const applicants=requests.filter(request=>Number(request.jobId)===Number(jobId));
    if(title)title.textContent=(job?job.title:"Job")+" - Applicants";
    if(!applicants.length){
        container.innerHTML='<div class="empty-state">No applicants for this job.</div>';
    }else{
        container.innerHTML=applicants.map(request=>{
            const employee=getAnyEmployeeById(request.employeeId);
            const status=String(request.status||"PENDING").toUpperCase();
            let actions="";
            if(status==="PENDING"){
                actions=`<button class="action-btn accept-btn" onclick="acceptRequest(${request.id})">Accept</button><button class="action-btn reject-btn" onclick="rejectRequest(${request.id})">Reject</button>`;
            }else{
                actions=`<span class="status-text">${escapeHtml(status)}</span>`;
            }
            return`<div class="applicant-item"><strong>${escapeHtml(employee?employee.name:"Employee")}</strong><span>${escapeHtml(employee?employee.email:"-")}</span><span>Rating: ${employee?getAnyEmployeeRating(employee.id).toFixed(1):"0.0"} ★</span><span>Status: ${escapeHtml(status)}</span><div>${actions}</div></div>`;
        }).join("");
    }
    if(modal)modal.classList.add("show");
}

function closeApplicantsModalWindow(){
    const modal=document.getElementById("applicantsModal");
    if(modal)modal.classList.remove("show");
}

function setupEmployeeSearch(){
    const searchInput=document.getElementById("employeeSearchInput");
    if(!searchInput)return;
    searchInput.addEventListener("input",function(){
        renderHiringEmployeeResults(this.value.trim());
    });
}

    function setupCompanyEmployeeSearch(){
        const searchInput=document.getElementById("companyEmployeeSearch");
        if(!searchInput)return;
        searchInput.addEventListener("input",function(){
            const search=this.value.trim().toLowerCase();
            if(!search){
                renderEmployeeTable(employees);
                return;
            }
            const filteredEmployees=allEmployees.filter(employee=>{
                const name=String(employee.name||"").toLowerCase();
                const email=String(employee.email||"").toLowerCase();
                const department=String(employee.department||"").toLowerCase();
                return name.includes(search)||email.includes(search)||department.includes(search);
            });
            renderEmployeeTable(filteredEmployees);
        });
    }
function renderHiringEmployeeResults(searchText=""){
    const container=document.getElementById("hiringEmployeeResults");
    if(!container)return;
    if(!searchText){
        container.innerHTML='<div class="empty-state">Search for an employee to send a hiring request.</div>';
        return;
    }
    const search=searchText.toLowerCase();
    const results=allEmployees.filter(employee=>{
        const name=String(employee.name||"").toLowerCase();
        const email=String(employee.email||"").toLowerCase();
        const department=String(employee.department||"").toLowerCase();
        return name.includes(search)||email.includes(search)||department.includes(search);
    });
    if(!results.length){
        container.innerHTML='<div class="empty-state">No employees found.</div>';
        return;
    }
    container.innerHTML=results.map(employee=>{
        const rating=getAnyEmployeeRating(employee.id);
        return`<div class="hiring-employee-item"><div class="hiring-employee-info"><div class="hiring-employee-avatar">${escapeHtml((employee.name||"E").charAt(0).toUpperCase())}</div><div><strong>${escapeHtml(employee.name||"Employee")}</strong><span>${escapeHtml(employee.email||"-")}</span><small>${escapeHtml(employee.department||"Department")} • ${rating?rating.toFixed(1)+" ★":"Not rated"}</small></div></div><button class="action-btn accept-btn" onclick="sendHiringRequest(${employee.id})">Send Hiring Request</button></div>`;
    }).join("");
}

async function sendHiringRequest(employeeId){
    const employee=getAnyEmployeeById(employeeId);
    if(!employee){
        alert("Employee not found.");
        return;
    }
    const message=prompt("Enter a message for "+(employee.name||"the employee")+" (optional):");
    if(message===null)return;
    const requestData={jobId:null,employeeId:employeeId,companyId:companyId,initiatedBy:"HR",status:"PENDING",message:message.trim()};
    try{
        const created=await apiPost("/requests",requestData);
        requests.push(created);
        alert("Hiring request sent successfully to "+employee.name+".");
        const searchInput=document.getElementById("employeeSearchInput");
        if(searchInput)searchInput.value="";
        renderHiringEmployeeResults("");
        renderRecentRequests();
        renderHiringOverview();
        updateKPIs();
    }catch(error){
        console.error("Send hiring request error:",error);
        alert("Unable to send hiring request. Please check your backend.");
    }
}

function openRatingModal(){
    const modal=document.getElementById("ratingModal");
    const form=document.getElementById("ratingForm");
    if(!modal)return;
    if(form)form.reset();
    setText("ratingModalTitle","Add Rating");
    const hidden=document.getElementById("editingRatingId");
    if(hidden)hidden.value="";
    populateRatingEmployees();
    const employeeSelect=document.getElementById("ratingEmployee");
    if(employeeSelect)employeeSelect.disabled=false;
    modal.classList.add("show");
}

function closeRatingModalWindow(){
    const modal=document.getElementById("ratingModal");
    if(modal)modal.classList.remove("show");
}

function populateRatingEmployees(){
    const select=document.getElementById("ratingEmployee");
    if(!select)return;
    select.innerHTML='<option value="">Select Employee</option>';
    employees.forEach(employee=>{
        const option=document.createElement("option");
        option.value=employee.id;
        option.textContent=(employee.name||"Employee")+(employee.department?" - "+employee.department:"");
        select.appendChild(option);
    });
}

function editRating(ratingId){
    const rating=ratings.find(item=>Number(item.id)===Number(ratingId));
    if(!rating)return;
    populateRatingEmployees();
    const modal=document.getElementById("ratingModal");
    const hidden=document.getElementById("editingRatingId");
    const employee=document.getElementById("ratingEmployee");
    const ratingValue=document.getElementById("employeeRating");
    const comment=document.getElementById("ratingComment");
    if(hidden)hidden.value=rating.id;
    if(employee){
        employee.value=rating.employeeId;
        employee.disabled=false;
    }
    if(ratingValue)ratingValue.value=rating.rating;
    if(comment)comment.value=rating.comment||rating.feedback||"";
    setText("ratingModalTitle","Edit Rating");
    if(modal)modal.classList.add("show");
}

async function saveRating(e){
    e.preventDefault();
    const editingId=document.getElementById("editingRatingId")?.value;
    const employeeId=document.getElementById("ratingEmployee")?.value;
    const ratingValue=document.getElementById("employeeRating")?.value;
    const comment=document.getElementById("ratingComment")?.value.trim();
    if(!employeeId||!ratingValue||!comment){
        alert("Please fill all rating details.");
        return;
    }
    const ratingData={
        employeeId:Number(employeeId),
        reviewerName:loggedInUser.name||"HR",
        reviewerEmail:loggedInUser.email||"",
        reviewerRole:"HR",
        rating:Number(ratingValue),
        comment:comment
    };
    try{
        if(editingId){
            const oldRating=ratings.find(item=>Number(item.id)===Number(editingId));
            const updated=await apiPut("/ratings/"+editingId,ratingData);
            const updatedRating={
                ...(oldRating||{}),
                ...(updated||{}),
                id:Number(editingId),
                employeeId:Number(employeeId),
                reviewerName:ratingData.reviewerName,
                reviewerEmail:ratingData.reviewerEmail,
                reviewerRole:"HR",
                rating:Number(ratingValue),
                comment:comment
            };
            const index=ratings.findIndex(item=>Number(item.id)===Number(editingId));
            if(index!==-1)ratings[index]=updatedRating;
            const allIndex=allRatings.findIndex(item=>Number(item.id)===Number(editingId));
            if(allIndex!==-1)allRatings[allIndex]=updatedRating;
            alert("Rating updated successfully.");
        }else{
            const created=await apiPost("/ratings",ratingData);
            ratings.push(created);
            allRatings.push(created);
            alert("Rating added successfully.");
        }
        closeRatingModalWindow();
        refreshRatingViews();
    }catch(error){
        console.error("Rating save error:",error);
        alert("Unable to save rating. Please check your backend.");
    }
}

async function deleteRating(ratingId){
    const rating=ratings.find(item=>Number(item.id)===Number(ratingId));
    if(!rating)return;
    const employee=getEmployeeById(rating.employeeId);
    const employeeName=employee?employee.name:"this employee";
    if(!confirm("Delete the rating for "+employeeName+"?"))return;
    try{
        await apiDelete("/ratings/"+ratingId);
        ratings=ratings.filter(item=>Number(item.id)!==Number(ratingId));
        allRatings=allRatings.filter(item=>Number(item.id)!==Number(ratingId));
        alert("Rating deleted successfully.");
        refreshRatingViews();
    }catch(error){
        console.error("Rating delete error:",error);
        alert("Unable to delete rating. Please check your backend.");
    }
}

function refreshRatingViews(){
    renderRatingOverview();
    renderTopRatedEmployees();
    renderEmployeePerformance();
    renderCompanyEmployees();
    renderRecentRatings();
    renderAllEmployees();
    renderAllRatings();
    updateKPIs();
}

function escapeHtml(value){
    return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}

function renderEmployeeTable(employeeList) {
    const tbody = document.getElementById("allEmployeesTableBody");
    if (!tbody) return;
    if (!employeeList.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-table">No employees found.</td></tr>';
        return;
    }
    tbody.innerHTML = employeeList.map(employee => {
        const rating = getAnyEmployeeRating(employee.id);
        return `<tr><td><strong>${escapeHtml(employee.name || "Employee")}</strong></td><td>${escapeHtml(employee.email || "-")}</td><td>${escapeHtml(employee.department || "-")}</td><td>${rating ? renderStars(rating) + " " + rating.toFixed(1) : "Not rated"}</td><td><button class="action-btn view-btn" onclick="viewEmployee(${employee.id})">View</button></td></tr>`;
    }).join("");
}