const USER_API="http://localhost:8080/users";
const EMPLOYEE_API="http://localhost:8080/employees";
const JOB_API="http://localhost:8080/jobs";
const RATING_API="http://localhost:8080/ratings";
const REQUEST_API="http://localhost:8080/requests";
const COMPANY_API="http://localhost:8080/companies";

let currentUser=null;
let currentEmployee=null;
let employees=[];
let jobs=[];
let ratings=[];
let applications=[];
let companies=[];

document.addEventListener("DOMContentLoaded",function(){
    loadEmployeeDashboard();
    setupProfileModal();
    setupJobModal();
    setupLogout();
});

async function loadEmployeeDashboard(){
    try{
        const storedUser=localStorage.getItem("loggedInUser");

        if(!storedUser){
            showMessage("Please login again.");
            return;
        }

        currentUser=JSON.parse(storedUser);

        if(!currentUser.id){
            showMessage("User information could not be found. Please login again.");
            return;
        }

        const userResponse=await fetch(`${USER_API}/${currentUser.id}`);

        if(!userResponse.ok){
            throw new Error("Unable to load user profile");
        }

        currentUser=await userResponse.json();

        localStorage.setItem("loggedInUser",JSON.stringify(currentUser));

        await loadEmployees();

        currentEmployee=employees.find(employee=>
            employee.email &&
            currentUser.email &&
            employee.email.toLowerCase()===currentUser.email.toLowerCase()
        );

        if(!currentEmployee){
            showMessage("Employee profile could not be found for this account.");
            return;
        }

        displayProfile();

        await loadRatings();
        await loadJobs();
        await loadApplications();

    }catch(error){
        console.error("Employee dashboard error:",error);
        showMessage("Unable to load your dashboard. Please check your backend.");
    }
}

async function loadEmployees(){
    const response=await fetch(EMPLOYEE_API);

    if(!response.ok){
        throw new Error("Unable to load employees");
    }

    employees=await response.json();
}

function displayProfile(){
    if(!currentUser)return;

    const name=currentUser.name||"Employee";
    const email=currentUser.email||"Not added";
    const department=currentUser.department||"Not specified";

    document.getElementById("employeeName").textContent=name;
    document.getElementById("employeeEmail").textContent=email;
    document.getElementById("employeeDepartment").textContent=department;
    document.getElementById("headerEmployeeName").textContent=name;

    const initials=getInitials(name);

    document.getElementById("profilePicture").textContent=initials;
    document.getElementById("headerAvatar").textContent=initials;

    document.getElementById("profileName").value=currentUser.name||"";
    document.getElementById("profileEmail").value=currentUser.email||"";
    document.getElementById("profileContact").value=currentUser.contact||"";
    document.getElementById("profileState").value=currentUser.state||"";
    document.getElementById("profileEducation").value=currentUser.education||"";
    document.getElementById("profileSkills").value=currentUser.skills||"";
    document.getElementById("profileJobRole").value=currentUser.jobRole||"";
    document.getElementById("profileBio").value=currentUser.aboutMe||"";

    document.getElementById("employeeContact").textContent=currentUser.contact||"Not added";
    document.getElementById("employeeState").textContent=currentUser.state||"Not added";
    document.getElementById("employeeEducation").textContent=currentUser.education||"Not added";
    document.getElementById("employeeSkills").textContent=currentUser.skills||"Not added";

    document.getElementById("employeeJobRole").textContent=currentUser.jobRole||"Not added";
    document.getElementById("employeeAboutMe").textContent=currentUser.aboutMe||"Not added";

    calculateProfileCompletion();
}

async function loadRatings(){
    try{
        const response=await fetch(RATING_API);

        if(!response.ok){
            ratings=[];
            displayRating();
            return;
        }

        const allRatings=await response.json();

        ratings=allRatings.filter(rating=>
            Number(rating.employeeId)===Number(currentEmployee.id)
        );

        displayRating();

    }catch(error){
        console.error("Unable to load ratings:",error);
        ratings=[];
        displayRating();
    }
}

function displayRating(){
    const ratingCount=ratings.length;

    document.getElementById("ratingCount").textContent=ratingCount;

    if(ratingCount===0){
        document.getElementById("overallRating").textContent="0.0";
        document.getElementById("ratingStars").textContent="☆☆☆☆☆";
        document.getElementById("ratingMessage").textContent="No ratings available yet.";
        displayRatingDetails();
        return;
    }

    const total=ratings.reduce((sum,rating)=>sum+Number(rating.rating||0),0);
    const average=total/ratingCount;

    document.getElementById("overallRating").textContent=average.toFixed(1);
    document.getElementById("ratingStars").textContent=createStars(average);

    if(average>=4.5){
        document.getElementById("ratingMessage").textContent="Excellent performance!";
    }else if(average>=3.5){
        document.getElementById("ratingMessage").textContent="Good performance.";
    }else if(average>=2.5){
        document.getElementById("ratingMessage").textContent="Average performance.";
    }else{
        document.getElementById("ratingMessage").textContent="Keep improving your performance.";
    }

    displayRatingDetails();
}

function displayRatingDetails(){
    const container=document.getElementById("ratingFeedbackContainer");

    if(!container)return;

    if(!ratings.length){
        container.innerHTML=`
            <div class="empty-state">
                No ratings or feedback available yet.
            </div>
        `;
        return;
    }

    container.innerHTML=ratings.slice().reverse().map(rating=>{
        const reviewerName=rating.reviewerName||"Unknown Reviewer";
        const reviewerRole=String(rating.reviewerRole||"").toUpperCase();

        let roleText="Reviewer";

        if(reviewerRole==="HR"){
            roleText="HR Manager";
        }else if(reviewerRole==="MANAGER"){
            roleText="Manager";
        }else if(reviewerRole){
            roleText=rating.reviewerRole;
        }

        const ratingValue=Number(rating.rating||0);
        const feedback=rating.comment||rating.feedback||"No feedback provided.";

        return`
            <div class="rating-feedback-item">
                <div class="rating-reviewer">
                    <strong>${escapeHTML(reviewerName)}</strong>
                    <span>${escapeHTML(roleText)}</span>
                </div>

                <div class="rating-feedback-score">
                    ${createStars(ratingValue)}
                    <strong>${ratingValue.toFixed(1)}</strong>
                </div>

                <p>${escapeHTML(feedback)}</p>
            </div>
        `;
    }).join("");
}

function createStars(rating){
    let stars="";

    for(let i=1;i<=5;i++){
        if(rating>=i){
            stars+="★";
        }else if(rating>=i-0.5){
            stars+="★";
        }else{
            stars+="☆";
        }
    }

    return stars;
}

async function loadCompanies(){
    try{
        const response=await fetch(COMPANY_API);

        if(!response.ok){
            companies=[];
            return;
        }

        companies=await response.json();

    }catch(error){
        console.error("Unable to load companies:",error);
        companies=[];
    }
}

function getCompanyName(companyId){
    if(companyId===null||companyId===undefined){
        return "Company not specified";
    }

    const company=companies.find(item=>
        Number(item.id)===Number(companyId)
    );

    return company?company.name:"Company not specified";
}

async function loadJobs(){
    try{
        await loadCompanies();

        const response=await fetch(`${JOB_API}/open`);

        if(!response.ok){
            jobs=[];
            displayJobs();
            return;
        }

        jobs=await response.json();

        displayJobs();

    }catch(error){
        console.error("Unable to load jobs:",error);
        jobs=[];
        displayJobs();
    }
}

function displayJobs(){
    const container=document.getElementById("availableJobsContainer");
    const countElement=document.getElementById("availableJobCount");

    countElement.textContent=jobs.length;

    if(!jobs.length){
        container.innerHTML=`
            <div class="empty-jobs">
                <div class="empty-icon">💼</div>
                <h3>No Jobs Available</h3>
                <p>New opportunities will appear here when companies post jobs.</p>
            </div>
        `;
        return;
    }

    container.innerHTML=jobs.map(job=>{

        const alreadyApplied=applications.some(application=>
            Number(application.jobId)===Number(job.id)&&
            Number(application.employeeId)===Number(currentEmployee.id)
        );

        const description=job.description||"No description available.";

        const shortDescription=description.length>110?
            description.substring(0,110)+"...":
            description;

        return`
            <div class="job-card">
                <div class="job-card-top">
                    <div class="job-icon">💼</div>
                </div>

                <h3>${escapeHTML(job.title||"Job Opening")}</h3>

                <div class="job-company">
                    ${escapeHTML(getCompanyName(job.companyId))}
                </div>

                <div class="job-description">
                    ${escapeHTML(shortDescription)}
                </div>

                <div class="job-meta">
                    <span>⭐ Minimum Rating: ${Number(job.minRating||0).toFixed(1)}</span>
                    <span>Open</span>
                </div>

                <div class="job-card-actions">
                    <button class="view-job-btn" onclick="viewJob(${job.id})">
                        View
                    </button>

                    <button
                        class="apply-btn ${alreadyApplied?"applied":""}"
                        ${alreadyApplied?"disabled":""}
                        onclick="applyForJob(${job.id})">

                        ${alreadyApplied?"Applied":"Apply"}

                    </button>
                </div>
            </div>
        `;
    }).join("");
}
async function loadApplications(){
    try{
        const response=await fetch(`${REQUEST_API}/employee/${currentEmployee.id}`);

        if(!response.ok){
            applications=[];
            displayApplications();
            return;
        }

        const allRequests=await response.json();

        applications=allRequests.filter(request=>
            request.jobId!==null&&
            request.jobId!==undefined
        );

        displayApplications();

    }catch(error){
        console.error("Unable to load applications:",error);
        applications=[];
        displayApplications();
    }
}

function displayApplications(){
    const table=document.getElementById("applicationsTableBody");

    const total=applications.length;

    const accepted=applications.filter(application=>
        String(application.status||"").toUpperCase()==="ACCEPTED"
    ).length;

    const pending=applications.filter(application=>
        String(application.status||"").toUpperCase()==="PENDING"
    ).length;

    document.getElementById("totalApplications").textContent=total;
    document.getElementById("acceptedApplications").textContent=accepted;
    document.getElementById("pendingApplications").textContent=pending;

    if(!applications.length){
        table.innerHTML=`
            <tr>
                <td colspan="4" class="empty-table">
                    You have not applied for any jobs yet.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML=applications.map(application=>{

        const job=jobs.find(item=>
            Number(item.id)===Number(application.jobId)
        );

        const jobTitle=job?
            job.title:
            "Job #"+application.jobId;

        const companyId=application.companyId||
            (job?job.companyId:null);

        const companyName=getCompanyName(companyId);

        const status=String(application.status||"PENDING").toUpperCase();

        let statusClass="status-pending";

        if(status==="ACCEPTED"){
            statusClass="status-accepted";
        }else if(status==="REJECTED"){
            statusClass="status-rejected";
        }

        const appliedDate=application.appliedAt?
            formatDate(application.appliedAt):
            "Date not available";

        return`
            <tr>
                <td>
                    <strong>${escapeHTML(jobTitle)}</strong>
                </td>

                <td>
                    ${escapeHTML(companyName)}
                </td>

                <td>
                    ${escapeHTML(appliedDate)}
                </td>

                <td>
                    <span class="status-badge ${statusClass}">
                        ${status}
                    </span>
                </td>
            </tr>
        `;

    }).join("");
}

function formatDate(dateValue){
    const date=new Date(dateValue);

    if(isNaN(date.getTime())){
        return "Date not available";
    }

    return date.toLocaleDateString("en-IN",{
        day:"2-digit",
        month:"short",
        year:"numeric"
    });
}

async function applyForJob(jobId){
    if(!currentEmployee){
        alert("Employee profile not found.");
        return;
    }

    const job=jobs.find(item=>
        Number(item.id)===Number(jobId)
    );

    if(!job){
        alert("Job could not be found.");
        return;
    }

    const alreadyApplied=applications.some(application=>
        Number(application.jobId)===Number(jobId)&&
        Number(application.employeeId)===Number(currentEmployee.id)
    );

    if(alreadyApplied){
        alert("You have already applied for this job.");
        return;
    }

    const employeeRating=getAverageRating();

    if(Number(job.minRating||0)>employeeRating){
        alert(
            "Your current rating is "+employeeRating.toFixed(1)+
            ". This job requires a minimum rating of "+
            Number(job.minRating||0).toFixed(1)+"."
        );
        return;
    }

    const applicationData={
        jobId:Number(jobId),
        employeeId:Number(currentEmployee.id),
        companyId:job.companyId,
        initiatedBy:"EMPLOYEE",
        status:"PENDING",
        message:"Application submitted by employee."
    };

    try{
        const response=await fetch(REQUEST_API,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(applicationData)
        });

        if(!response.ok){
            throw new Error("Application failed");
        }

        const createdApplication=await response.json();

        applications.push(createdApplication);

        displayJobs();
        displayApplications();

        alert("Application submitted successfully!");

    }catch(error){
        console.error(error);
        alert("Unable to submit application. Please check your backend.");
    }
}

function getAverageRating(){
    if(!ratings.length)return 0;

    const total=ratings.reduce((sum,rating)=>
        sum+Number(rating.rating||0),0
    );

    return total/ratings.length;
}

function viewJob(jobId){
    const job=jobs.find(item=>
        Number(item.id)===Number(jobId)
    );

    if(!job)return;

    const content=document.getElementById("jobDetailsContent");

    content.innerHTML=`
        <div class="job-detail-box">
            <h3>${escapeHTML(job.title||"Job Opening")}</h3>

            <div class="company">
                ${escapeHTML(getCompanyName(job.companyId))}
            </div>

            <p class="description">
                ${escapeHTML(job.description||"No description available.")}
            </p>

            <div class="job-detail-info">
                <div>
                    <span>Minimum Rating</span>
                    <strong>⭐ ${Number(job.minRating||0).toFixed(1)}</strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong>${escapeHTML(job.status||"OPEN")}</strong>
                </div>
            </div>

            <button class="apply-btn" style="width:100%;" onclick="applyForJob(${job.id});closeJobDetailsModal();">
                Apply for this Job
            </button>
        </div>
    `;

    document.getElementById("jobDetailsModal").classList.add("show");
}

function setupProfileModal(){
    const openButtons=[
        document.getElementById("editProfileBtn"),
        document.getElementById("completeProfileBtn")
    ];

    openButtons.forEach(button=>{
        if(button){
            button.addEventListener("click",openProfileModal);
        }
    });

    document.getElementById("closeProfileModal").addEventListener("click",closeProfileModal);
    document.getElementById("cancelProfileBtn").addEventListener("click",closeProfileModal);

    document.getElementById("profileForm").addEventListener("submit",saveProfile);

    document.getElementById("profileModal").addEventListener("click",function(event){
        if(event.target===this){
            closeProfileModal();
        }
    });
}

function openProfileModal(){
    if(!currentUser)return;

    document.getElementById("profileName").value=currentUser.name||"";
    document.getElementById("profileEmail").value=currentUser.email||"";
    document.getElementById("profileContact").value=currentUser.contact||"";
    document.getElementById("profileState").value=currentUser.state||"";
    document.getElementById("profileEducation").value=currentUser.education||"";
    document.getElementById("profileSkills").value=currentUser.skills||"";
    document.getElementById("profileJobRole").value=currentUser.jobRole||"";
    document.getElementById("profileBio").value=currentUser.aboutMe||"";

    document.getElementById("profileModal").classList.add("show");
}

function closeProfileModal(){
    document.getElementById("profileModal").classList.remove("show");
}

async function saveProfile(event){
    event.preventDefault();

    if(!currentUser)return;

    const updatedUser={
        name:document.getElementById("profileName").value.trim(),
        email:currentUser.email,
        department:currentUser.department||"Not specified",
        contact:document.getElementById("profileContact").value.trim(),
        state:document.getElementById("profileState").value.trim(),
        education:document.getElementById("profileEducation").value.trim(),
        skills:document.getElementById("profileSkills").value.trim(),
        jobRole:document.getElementById("profileJobRole").value.trim(),
        aboutMe:document.getElementById("profileBio").value.trim(),
    };

    try{
        const response=await fetch(`${USER_API}/${currentUser.id}/profile`,{
            method:"PUT",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(updatedUser)
        });

        if(!response.ok){
            throw new Error("Profile update failed");
        }

        currentUser=await response.json();

        localStorage.setItem(
            "loggedInUser",
            JSON.stringify(currentUser)
        );

        if(currentEmployee){
            await fetch(`${EMPLOYEE_API}/${currentEmployee.id}`,{
                method:"PUT",
                headers:{
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({
                    ...currentEmployee,
                    contact:updatedUser.contact,
                    state:updatedUser.state,
                    education:updatedUser.education,
                    skills:updatedUser.skills,
                    jobRole:updatedUser.jobRole,
                    aboutMe:updatedUser.aboutMe
                })
            });
        }

        if(currentEmployee){
            currentEmployee.name=currentUser.name;
            currentEmployee.email=currentUser.email;
            currentEmployee.department=currentUser.department;
        }

        displayProfile();

        closeProfileModal();

        alert("Profile updated successfully!");

    }catch(error){
        console.error(error);
        alert("Unable to save profile. Please check your backend.");
    }
}

function calculateProfileCompletion(){
    if(!currentUser)return;

    const fields=[
        currentUser.name,
        currentUser.email,
        currentUser.department,
        currentUser.contact,
        currentUser.state,
        currentUser.education,
        currentUser.skills,
        currentUser.jobRole,
        currentUser.aboutMe
    ];

    const completed=fields.filter(value=>
        value!==null&&
        value!==undefined&&
        String(value).trim()!==""
    ).length;

    const percentage=Math.round(
        (completed/fields.length)*100
    );

    document.getElementById("profileCompletion").textContent=
        percentage+"%";

    document.getElementById("profileCompletionBar").style.width=
        percentage+"%";
}

function setupJobModal(){
    document.getElementById("closeJobDetailsModal")
        .addEventListener("click",closeJobDetailsModal);

    document.getElementById("jobDetailsModal")
        .addEventListener("click",function(event){
            if(event.target===this){
                closeJobDetailsModal();
            }
        });
}

function closeJobDetailsModal(){
    document.getElementById("jobDetailsModal")
        .classList.remove("show");
}

function setupLogout(){
    document.getElementById("logoutBtn")
        .addEventListener("click",function(){
            localStorage.removeItem("loggedInUser");
            localStorage.removeItem("userName");
            localStorage.removeItem("name");
            localStorage.removeItem("userEmail");
            localStorage.removeItem("userRole");

            window.location.href="index.html";
        });
}

function getInitials(name){
    return String(name||"Employee")
        .split(" ")
        .filter(word=>word.length>0)
        .map(word=>word.charAt(0))
        .join("")
        .substring(0,2)
        .toUpperCase();
}

function escapeHTML(value){
    return String(value??"")
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;")
        .replace(/'/g,"&#039;");
}

function showMessage(message){
    const container=document.getElementById(
        "availableJobsContainer"
    );

    if(container){
        container.innerHTML=`
            <div class="empty-jobs">
                <div class="empty-icon">⚠️</div>
                <h3>Unable to Load Dashboard</h3>
                <p>${escapeHTML(message)}</p>
            </div>
        `;
    }
}