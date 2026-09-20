const API_BASE_URL="http://localhost:8080";
let loggedInUser=null;
let departmentEmployees=[];
let allRatings=[];

document.addEventListener("DOMContentLoaded",()=>{
    loadManager();
    const form=document.getElementById("managerRatingForm");
    if(form){
        form.addEventListener("submit",saveManagerRating);
    }
});

function loadManager(){
    const storedUser=localStorage.getItem("loggedInUser");
    if(!storedUser){
        window.location.href="../index.html";
        return;
    }
    try{
        loggedInUser=JSON.parse(storedUser);
    }catch(error){
        console.error("Invalid login data:",error);
        localStorage.removeItem("loggedInUser");
        window.location.href="../index.html";
        return;
    }
    if(String(loggedInUser.role).toUpperCase()!=="MANAGER"){
        alert("Access denied.");
        window.location.href="../index.html";
        return;
    }
    const managerName=loggedInUser.name||"Manager";
    document.getElementById("welcomeMessage").textContent=`Welcome, ${managerName} 👋`;
    document.getElementById("managerInitial").textContent=managerName.charAt(0).toUpperCase();
    loadEmployees();
}

async function loadEmployees(){
    try{
        const response=await fetch(`${API_BASE_URL}/employees`);
        if(!response.ok){
            throw new Error("Unable to load employees");
        }
        const employees=await response.json();
        const managerDepartment=String(loggedInUser.department||"").trim().toLowerCase();
        departmentEmployees=employees.filter(employee=>
            String(employee.department||"").trim().toLowerCase()===managerDepartment
        );
        updateEmployeeCount();
        displayEmployees();
        displayAllEmployees();
        await loadRatings();
        displayTopEmployees();
        updatePerformance();
    }catch(error){
        console.error("Error loading employees:",error);
        document.getElementById("employeeTableBody").innerHTML='<tr><td colspan="4" class="empty-table">Unable to load employees.</td></tr>';
        document.getElementById("allEmployeeTableBody").innerHTML='<tr><td colspan="4" class="empty-table">Unable to load employees.</td></tr>';
    }
}

async function loadRatings(){
    try{
        const response=await fetch(`${API_BASE_URL}/ratings`);
        if(!response.ok){
            throw new Error("Unable to load ratings");
        }
        allRatings=await response.json();
        const departmentEmployeeIds=departmentEmployees.map(employee=>Number(employee.id));
        const departmentRatings=allRatings.filter(rating=>
            departmentEmployeeIds.includes(Number(rating.employeeId))
        );
        updateAverageRating(departmentRatings);
        displayRatings(departmentRatings);
        displayManagerRatings(departmentRatings);
    }catch(error){
        console.error("Error loading ratings:",error);
        allRatings=[];
        updateAverageRating([]);
        displayRatings([]);
        displayManagerRatings([]);
    }
}

function updateEmployeeCount(){
    document.getElementById("totalEmployees").textContent=departmentEmployees.length;
}

function updateAverageRating(ratings){
    if(!ratings||ratings.length===0){
        document.getElementById("averageRating").textContent="0.0";
        document.getElementById("overviewRating").textContent="0.0";
        document.getElementById("overviewStars").textContent="☆☆☆☆☆";
        return;
    }
    const total=ratings.reduce((sum,item)=>sum+getRatingValue(item),0);
    const average=Number((total/ratings.length).toFixed(1));
    document.getElementById("averageRating").textContent=average.toFixed(1);
    document.getElementById("overviewRating").textContent=average.toFixed(1);
    document.getElementById("overviewStars").textContent=createStars(average);
}

function getRatingValue(item){
    return Number(item.rating??item.ratingValue??0);
}

function createStars(rating){
    rating=Number(rating)||0;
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

function getEmployeeRating(employeeId){
    const employeeRatings=allRatings.filter(rating=>
        Number(rating.employeeId)===Number(employeeId)
    );
    if(employeeRatings.length===0){
        return 0;
    }
    const total=employeeRatings.reduce((sum,item)=>sum+getRatingValue(item),0);
    return Number((total/employeeRatings.length).toFixed(1));
}

function displayEmployees(){
    const tbody=document.getElementById("employeeTableBody");
    if(!tbody){
        return;
    }
    if(departmentEmployees.length===0){
        tbody.innerHTML='<tr><td colspan="4" class="empty-table">No employees found in your department.</td></tr>';
        return;
    }
    tbody.innerHTML=departmentEmployees.map(employee=>{
        const rating=getEmployeeRating(employee.id);
        return `
<tr>
<td>${employee.name||"Unknown Employee"}</td>
<td>${employee.department||"-"}</td>
<td>
<span class="rating-stars">${createStars(rating)}</span>
<span class="rating-number">${rating.toFixed(1)}</span>
</td>
<td>
<button class="view-employee-btn" onclick="viewEmployee(${employee.id})">View</button>
</td>
</tr>
`;
    }).join("");
}

function displayAllEmployees(){
    const tbody=document.getElementById("allEmployeeTableBody");
    if(!tbody){
        return;
    }
    if(departmentEmployees.length===0){
        tbody.innerHTML='<tr><td colspan="4" class="empty-table">No employees found in your department.</td></tr>';
        return;
    }
    tbody.innerHTML=departmentEmployees.map(employee=>{
        const rating=getEmployeeRating(employee.id);
        return `<tr>
        <td>${escapeHtml(employee.name||"Unknown Employee")}</td>
        <td>${escapeHtml(employee.email||"-")}</td>
        <td>${escapeHtml(employee.department||"-")}</td>
        <td><span class="rating-stars">${createStars(rating)}</span>
        <span class="rating-number">${rating.toFixed(1)}</span></td>
    </tr>`;
    }).join("");
}
    function displayTopEmployees(){
        const container=document.getElementById("topEmployees");
        if(!container){
            return;
        }
        if(departmentEmployees.length===0){
            container.innerHTML='<div class="empty-message">No employee data available</div>';
            return;
        }
        const employeesWithRatings=departmentEmployees.map(employee=>({
            ...employee,
            currentRating:getEmployeeRating(employee.id)
        })).filter(employee=>employee.currentRating>0);
        if(employeesWithRatings.length===0){
            container.innerHTML='<div class="empty-message">No ratings available</div>';
            return;
        }
        employeesWithRatings.sort((a,b)=>b.currentRating-a.currentRating);
        const topEmployees=employeesWithRatings.slice(0,3);
        container.innerHTML=topEmployees.map(employee=>`
<div class="top-employee">
<span class="top-employee-name">${employee.name||"Unknown Employee"}</span>
<span class="top-employee-rating">${employee.currentRating.toFixed(1)} ★</span>
</div>
`).join("");
    }

    function updatePerformance(){
        if(departmentEmployees.length===0){
            document.getElementById("performancePercentage").textContent="0%";
            document.getElementById("performanceBar").style.width="0%";
            return;
        }
        const ratings=departmentEmployees.map(employee=>getEmployeeRating(employee.id)).filter(rating=>rating>0);
        if(ratings.length===0){
            document.getElementById("performancePercentage").textContent="0%";
            document.getElementById("performanceBar").style.width="0%";
            return;
        }
        const total=ratings.reduce((sum,rating)=>sum+rating,0);
        const average=total/ratings.length;
        const percentage=Math.round((average/5)*100);
        document.getElementById("performancePercentage").textContent=`${percentage}%`;
        document.getElementById("performanceBar").style.width=`${percentage}%`;
    }

    function displayRatings(ratings){
        const tbody=document.getElementById("ratingTableBody");
        if(!tbody){
            return;
        }
        if(!ratings||ratings.length===0){
            tbody.innerHTML='<tr><td colspan="4" class="empty-table">No ratings available.</td></tr>';
            return;
        }
        tbody.innerHTML=ratings.map(item=>{
            const employee=departmentEmployees.find(employee=>
                Number(employee.id)===Number(item.employeeId)
            );
            const employeeName=employee?.name||"Unknown Employee";
            const rating=getRatingValue(item);
            const feedback=item.comment||item.feedback||"-";
            const reviewer=item.reviewerName||item.reviewerEmail||"Unknown Reviewer";
            return `
<tr>
<td>${employeeName}</td>
<td>
<span class="rating-stars">${createStars(rating)}</span>
<span class="rating-number">${rating.toFixed(1)}</span>
</td>
<td>${feedback}</td>
<td>${reviewer}</td>
</tr>
`;
        }).join("");
    }

    function displayManagerRatings(ratings){
        const tbody=document.getElementById("managerRatingsTableBody");
        if(!tbody){
            return;
        }
        if(!ratings||ratings.length===0){
            tbody.innerHTML='<tr><td colspan="6" class="empty-table">No ratings available. Click + Add Rating to create one.</td></tr>';
            return;
        }
        tbody.innerHTML=ratings.map(item=>{
            const employee=departmentEmployees.find(employee=>
                Number(employee.id)===Number(item.employeeId)
            );
            const employeeName=employee?.name||"Unknown Employee";
            const reviewer=item.reviewerName||item.reviewerEmail||"Unknown Reviewer";
            const role=item.reviewerRole||"Manager";
            const rating=getRatingValue(item);
            const feedback=item.comment||item.feedback||"-";
            return `
<tr>
<td>${employeeName}</td>
<td>${reviewer}</td>
<td>${role}</td>
<td>
<span class="rating-stars">${createStars(rating)}</span>
<span class="rating-number">${rating.toFixed(1)}</span>
</td>
<td>${feedback}</td>
<td>
<div class="rating-action-buttons">
<button class="edit-rating-btn" onclick="editManagerRating(${item.id})">Edit</button>
<button class="delete-rating-btn" onclick="deleteManagerRating(${item.id})">Delete</button>
</div>
</td>
</tr>
`;
        }).join("");
    }

function populateManagerEmployeeSelect(){
    const select=document.getElementById("managerRatingEmployeeId");
    if(!select){
        return;
    }
    select.innerHTML='<option value="">Select Employee</option>';
    departmentEmployees.forEach(employee=>{
        const option=document.createElement("option");
        option.value=employee.id;
        option.textContent=`${employee.name||"Unknown Employee"} - ${employee.department||""}`;
        select.appendChild(option);
    });
}

function openManagerRatingModal(){
    const form=document.getElementById("managerRatingForm");
    form.reset();
    form.removeAttribute("data-edit-id");
    document.getElementById("managerRatingId").value="";
    document.getElementById("managerRatingModalTitle").textContent="Add Rating";
    document.getElementById("managerRatingSaveButton").textContent="Add Rating";
    document.getElementById("managerReviewerName").value=loggedInUser.name||"";
    document.getElementById("managerReviewerEmail").value=loggedInUser.email||"";
    document.getElementById("managerReviewerRole").value="Manager";
    populateManagerEmployeeSelect();
    document.getElementById("managerRatingEmployeeName").textContent="Select an employee";
    document.getElementById("managerRatingModal").classList.add("show");
}

function editManagerRating(ratingId){
    const ratingItem=allRatings.find(item=>
        Number(item.id)===Number(ratingId)
    );
    if(!ratingItem){
        alert("Rating not found.");
        return;
    }
    const employee=departmentEmployees.find(employee=>
        Number(employee.id)===Number(ratingItem.employeeId)
    );
    if(!employee){
        alert("Employee not found.");
        return;
    }
    const form=document.getElementById("managerRatingForm");
    populateManagerEmployeeSelect();
    document.getElementById("managerRatingId").value=ratingItem.id;
    document.getElementById("managerRatingEmployeeId").value=employee.id;
    document.getElementById("managerReviewerName").value=ratingItem.reviewerName||loggedInUser.name||"";
    document.getElementById("managerReviewerEmail").value=ratingItem.reviewerEmail||loggedInUser.email||"";
    document.getElementById("managerReviewerRole").value=ratingItem.reviewerRole||"Manager";
    document.getElementById("managerRatingValue").value=getRatingValue(ratingItem);
    document.getElementById("managerRatingFeedback").value=ratingItem.comment||ratingItem.feedback||"";
    document.getElementById("managerRatingEmployeeName").textContent=employee.name||"Employee";
    document.getElementById("managerRatingModalTitle").textContent="Edit Rating";
    document.getElementById("managerRatingSaveButton").textContent="Save Changes";
    form.dataset.editId=ratingItem.id;
    document.getElementById("managerRatingModal").classList.add("show");
}

function closeManagerRatingModal(){
    const modal=document.getElementById("managerRatingModal");
    const form=document.getElementById("managerRatingForm");
    modal.classList.remove("show");
    form.reset();
    form.removeAttribute("data-edit-id");
    document.getElementById("managerRatingId").value="";
    document.getElementById("managerRatingModalTitle").textContent="Add Rating";
    document.getElementById("managerRatingSaveButton").textContent="Add Rating";
}

async function saveManagerRating(event){
    event.preventDefault();
    const employeeId=document.getElementById("managerRatingEmployeeId").value;
    const reviewerName=document.getElementById("managerReviewerName").value.trim();
    const reviewerEmail=document.getElementById("managerReviewerEmail").value.trim();
    const reviewerRole="Manager";
    const rating=document.getElementById("managerRatingValue").value;
    const feedback=document.getElementById("managerRatingFeedback").value.trim();
    const form=document.getElementById("managerRatingForm");
    const editId=form.dataset.editId;

    if(!employeeId||!reviewerName||!reviewerEmail||!rating||!feedback){
        alert("Please fill all fields.");
        return;
    }

    const ratingData={
        employeeId:Number(employeeId),
        reviewerName:reviewerName,
        reviewerEmail:reviewerEmail,
        reviewerRole:reviewerRole,
        rating:Number(rating),
        comment:feedback
    };

    try{
        const url=editId?`${API_BASE_URL}/ratings/${editId}`:`${API_BASE_URL}/ratings`;
        const method=editId?"PUT":"POST";
        const response=await fetch(url,{
            method:method,
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(ratingData)
        });
        if(!response.ok){
            const errorText=await response.text();
            console.error("Backend error:",errorText);
            throw new Error("Failed to save rating");
        }
        alert(editId?"Rating updated successfully!":"Rating added successfully!");
        closeManagerRatingModal();
        await loadEmployees();
    }catch(error){
        console.error("Save manager rating error:",error);
        alert("Unable to save rating. Please check your backend.");
    }
}

async function deleteManagerRating(ratingId){
    const confirmed=confirm("Are you sure you want to delete this rating?");
    if(!confirmed){
        return;
    }
    try{
        const response=await fetch(`${API_BASE_URL}/ratings/${ratingId}`,{
            method:"DELETE"
        });
        if(!response.ok){
            const errorText=await response.text();
            console.error("Delete error:",errorText);
            throw new Error("Failed to delete rating");
        }
        alert("Rating deleted successfully!");
        await loadEmployees();
    }catch(error){
        console.error("Delete manager rating error:",error);
        alert("Unable to delete rating. Please check your backend.");
    }
}

function showSection(section){
    const dashboardSection=document.getElementById("dashboardSection");
    const employeesSection=document.getElementById("employeesSection");
    const ratingsSection=document.getElementById("ratingsSection");
    dashboardSection.style.display="none";
    employeesSection.style.display="none";
    ratingsSection.style.display="none";

    const menuItems=document.querySelectorAll(".sidebar-menu .menu-item");
    menuItems.forEach(item=>item.classList.remove("active"));

    if(section==="dashboard"){
        dashboardSection.style.display="block";
        if(menuItems[0]){
            menuItems[0].classList.add("active");
        }
    }

    if(section==="employees"){
        employeesSection.style.display="block";
        if(menuItems[1]){
            menuItems[1].classList.add("active");
        }
        displayAllEmployees();
    }

    if(section==="ratings"){
        ratingsSection.style.display="block";
        if(menuItems[2]){
            menuItems[2].classList.add("active");
        }
        const departmentEmployeeIds=departmentEmployees.map(employee=>Number(employee.id));
        const departmentRatings=allRatings.filter(rating=>
            departmentEmployeeIds.includes(Number(rating.employeeId))
        );
        displayManagerRatings(departmentRatings);
    }
}

function viewEmployee(employeeId){
    const employee=departmentEmployees.find(employee=>Number(employee.id)===Number(employeeId));
    if(!employee){
        alert("Employee not found.");
        return;
    }

    const modal=document.getElementById("managerEmployeeModal");
    const details=document.getElementById("managerEmployeeDetails");

    if(!modal||!details){
        alert("Employee profile modal not found.");
        return;
    }

    const rating=getEmployeeRating(employee.id);
    const employeeRatings=allRatings.filter(item=>Number(item.employeeId)===Number(employee.id));

    details.innerHTML=`
        <div class="profile-details">
            <h2>${escapeHtml(employee.name||"Employee")}</h2>
            <p><strong>Email:</strong> ${escapeHtml(employee.email||"-")}</p>
            <p><strong>Contact:</strong> ${escapeHtml(employee.contact||"-")}</p>
            <p><strong>Department:</strong> ${escapeHtml(employee.department||"-")}</p>
            <p><strong>State:</strong> ${escapeHtml(employee.state||"-")}</p>
            <p><strong>Education:</strong> ${escapeHtml(employee.education||"-")}</p>
            <p><strong>Skills:</strong> ${escapeHtml(employee.skills||"-")}</p>
            <p><strong>Job Role:</strong> ${escapeHtml(employee.jobRole||"-")}</p>
            <p><strong>About Me:</strong> ${escapeHtml(employee.aboutMe||"-")}</p>
            <p><strong>Average Rating:</strong> ${rating?rating.toFixed(1)+" ★":"Not rated"}</p>
            <h3>Ratings & Feedback</h3>
            ${
        employeeRatings.length
            ?employeeRatings.map(item=>`
                    <div class="rating-detail">
                        <strong>${escapeHtml(item.reviewerName||"Reviewer")}</strong>
                        <span>${escapeHtml(item.reviewerRole||"Reviewer")} • ${Number(getRatingValue(item)).toFixed(1)} ★</span>
                        <p>${escapeHtml(item.comment||item.feedback||"No feedback provided.")}</p>
                    </div>
                `).join("")
            :"<p>No ratings or feedback available.</p>"
    }
        </div>
    `;

    modal.classList.add("show");
}

function closeManagerEmployeeModal(){
    const modal=document.getElementById("managerEmployeeModal");
    if(modal){
        modal.classList.remove("show");
    }
}

function logout(){
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("userName");
    localStorage.removeItem("name");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    window.location.href="../index.html";
}

document.addEventListener("click",event=>{
    const ratingModal=document.getElementById("managerRatingModal");
    if(ratingModal&&event.target===ratingModal){
        closeManagerRatingModal();
    }

    const employeeModal=document.getElementById("managerEmployeeModal");
    if(employeeModal&&event.target===employeeModal){
        closeManagerEmployeeModal();
    }
});

    document.addEventListener("DOMContentLoaded",()=>{
        const closeEmployeeModal=document.getElementById("closeManagerEmployeeModal");
        if(closeEmployeeModal){
            closeEmployeeModal.addEventListener("click",closeManagerEmployeeModal);
        }
        setupManagerEmployeeSearch();
    });

    function setupManagerEmployeeSearch(){
        const searchInput=document.getElementById("managerEmployeeSearch");
        if(!searchInput)return;
        searchInput.addEventListener("input",function(){
            const search=this.value.trim().toLowerCase();
            const filteredEmployees=departmentEmployees.filter(employee=>{
                const name=String(employee.name||"").toLowerCase();
                const email=String(employee.email||"").toLowerCase();
                const department=String(employee.department||"").toLowerCase();
                return name.includes(search)||email.includes(search)||department.includes(search);
            });
            renderManagerEmployeeTable(filteredEmployees);
        });
    }

    function renderManagerEmployeeTable(employeeList){
        const tbody=document.getElementById("allEmployeeTableBody");
        if(!tbody)return;
        if(!employeeList.length){
            tbody.innerHTML='<tr><td colspan="4" class="empty-table">No employees found.</td></tr>';
            return;
        }
        tbody.innerHTML=employeeList.map(employee=>{
            const rating=getEmployeeRating(employee.id);
            return `<tr>
            <td>${escapeHtml(employee.name||"Unknown Employee")}</td>
            <td>${escapeHtml(employee.email||"-")}</td>
            <td>${escapeHtml(employee.department||"-")}</td>
            <td><span class="rating-stars">${createStars(rating)}</span>
            <span class="rating-number">${rating.toFixed(1)}</span></td>
        </tr>`;
        }).join("");
    }

    function escapeHtml(value){
        return String(value??"")
            .replace(/&/g,"&amp;")
            .replace(/</g,"&lt;")
            .replace(/>/g,"&gt;")
            .replace(/"/g,"&quot;")
            .replace(/'/g,"&#039;");
    }

    function renderStars(rating){
        return createStars(rating);
    }