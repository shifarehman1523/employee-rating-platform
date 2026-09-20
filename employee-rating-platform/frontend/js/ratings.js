const RATING_API = "http://localhost:8080/ratings";
const EMPLOYEE_API = "http://localhost:8080/employees";

let ratings = [];
let employees = [];


// ================= INITIAL LOAD =================

document.addEventListener("DOMContentLoaded", () => {

    loadRatings();
    loadEmployees();
    loadUser();


    document
        .getElementById("searchInput")
        .addEventListener("input", displayRatings);


    document
        .getElementById("ratingFilter")
        .addEventListener("change", displayRatings);


    document
        .getElementById("roleFilter")
        .addEventListener("change", displayRatings);


    document
        .getElementById("ratingForm")
        .addEventListener("submit", saveRating);

});


// ================= LOAD RATINGS =================

async function loadRatings() {

    try {

        const response = await fetch(RATING_API);


        if (!response.ok) {
            throw new Error("Failed to load ratings");
        }


        ratings = await response.json();


        updateStatistics();
        displayRatings();


    } catch (error) {

        console.error("Rating loading error:", error);


        document.getElementById("ratingsTableBody").innerHTML = `

            <tr>

                <td colspan="6"
                    class="empty-state">

                    Unable to load ratings.

                    <br>

                    Make sure Spring Boot is running.

                </td>

            </tr>

        `;

    }

}


// ================= LOAD EMPLOYEES =================

async function loadEmployees() {

    try {

        const response = await fetch(EMPLOYEE_API);


        if (!response.ok) {
            throw new Error("Failed to load employees");
        }


        employees = await response.json();


        populateEmployeeDropdown();


    } catch (error) {

        console.error(
            "Employee loading error:",
            error
        );

    }

}


// ================= EMPLOYEE DROPDOWN =================

function populateEmployeeDropdown() {

    const dropdown =
        document.getElementById("employeeId");


    dropdown.innerHTML = `

        <option value="">
            Select Employee
        </option>

    `;


    employees.forEach(employee => {

        const option =
            document.createElement("option");


        option.value =
            employee.id;


        option.textContent =
            `${employee.name} - ${employee.department || "Not specified"}`;


        dropdown.appendChild(option);

    });

}


// ================= STATISTICS =================

function updateStatistics() {

    const total = ratings.length;


    document.getElementById("totalRatings")
        .textContent = total;


    if (total === 0) {

        document.getElementById("averageRating")
            .textContent = "0.0";

    } else {

        const sum =
            ratings.reduce(
                (total, item) =>
                    total + getRatingValue(item),
                0
            );


        const average =
            sum / total;


        document.getElementById("averageRating")
            .textContent =
            average.toFixed(1);

    }


    const employeeIds =
        new Set();


    ratings.forEach(item => {

        if (
            item.employeeId !== null &&
            item.employeeId !== undefined
        ) {

            employeeIds.add(
                String(item.employeeId)
            );

        }

    });


    document.getElementById("ratedEmployees")
        .textContent =
        employeeIds.size;


    const feedbackCount =
        ratings.filter(item => {

            const feedback =
                item.comment ||
                item.feedback ||
                "";


            return feedback.trim().length > 0;

        }).length;


    document.getElementById("feedbackCount")
        .textContent =
        feedbackCount;

}


// ================= GET RATING VALUE =================

function getRatingValue(item) {

    return Number(
        item.rating ??
        item.ratingValue ??
        0
    );

}


// ================= DISPLAY RATINGS =================

function displayRatings() {

    const tbody =
        document.getElementById(
            "ratingsTableBody"
        );


    const search =
        document.getElementById(
            "searchInput"
        ).value
            .toLowerCase()
            .trim();


    const ratingFilter =
        document.getElementById(
            "ratingFilter"
        ).value;


    const roleFilter =
        document.getElementById(
            "roleFilter"
        ).value;


    const filteredRatings =
        ratings.filter(item => {


            const employee =
                findEmployee(
                    item.employeeId
                );


            const employeeName =
                employee?.name ||
                "Unknown Employee";


            const reviewerName =
                item.reviewerName ||
                "Unknown Reviewer";


            const reviewerEmail =
                item.reviewerEmail ||
                "";


            const role =
                item.reviewerRole ||
                "Not specified";


            const rating =
                getRatingValue(item);


            const searchMatch =

                employeeName
                    .toLowerCase()
                    .includes(search)

                ||

                reviewerName
                    .toLowerCase()
                    .includes(search)

                ||

                reviewerEmail
                    .toLowerCase()
                    .includes(search);


            const ratingMatch =
                ratingFilter === "all" ||
                Math.floor(rating) ===
                Number(ratingFilter);


            const roleMatch =
                roleFilter === "all" ||
                role === roleFilter;


            return (
                searchMatch &&
                ratingMatch &&
                roleMatch
            );

        });


    if (filteredRatings.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td colspan="6">

                    <div class="empty-state">

                        <h3>
                            No ratings found
                        </h3>

                        <p>
                            Try changing your search or filters.
                        </p>

                    </div>

                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        filteredRatings.map(item => {


            const employee =
                findEmployee(
                    item.employeeId
                );


            const employeeName =
                employee?.name ||
                "Unknown Employee";


            const employeeEmail =
                employee?.email ||
                "";


            const reviewerName =
                item.reviewerName ||
                "Unknown Reviewer";


            const reviewerEmail =
                item.reviewerEmail ||
                "";


            const reviewerRole =
                item.reviewerRole ||
                "Not specified";


            const rating =
                getRatingValue(item);


            const feedback =
                item.comment ||
                item.feedback ||
                "No feedback provided";


            return `

                <tr>


                    <!-- EMPLOYEE -->

                    <td>

                        <div class="employee-cell">

                            <div class="employee-avatar">

                                ${getInitials(
                employeeName
            )}

                            </div>


                            <div>

                                <div class="employee-name">

                                    ${escapeHTML(
                employeeName
            )}

                                </div>


                                <div class="employee-email">

                                    ${escapeHTML(
                employeeEmail
            )}

                                </div>

                            </div>

                        </div>

                    </td>


                    <!-- REVIEWER -->

                    <td>

                        <strong>

                            ${escapeHTML(
                reviewerName
            )}

                        </strong>


                        ${
                reviewerEmail
                    ? `

                                <div class="employee-email">

                                    ${escapeHTML(
                        reviewerEmail
                    )}

                                </div>

                                `
                    : ""
            }

                    </td>


                    <!-- ROLE -->

                    <td>

                        <span class="role-badge">

                            ${escapeHTML(
                reviewerRole
            )}

                        </span>

                    </td>


                    <!-- RATING -->

                    <td>

                        <span class="rating-stars">

                            ${getStars(rating)}

                        </span>


                        <span class="rating-number">

                            ${rating.toFixed(1)}

                        </span>

                    </td>


                    <!-- FEEDBACK -->

                    <td>

                        <div class="feedback">

                            ${escapeHTML(
                feedback
            )}

                        </div>

                    </td>


                    <!-- ACTION -->

                    <td>

                        <div class="action-buttons">


                            <button
                                class="edit-btn"
                                onclick="editRating(${item.id})"
                            >

                                Edit

                            </button>


                            <button
                                class="delete-btn"
                                onclick="deleteRating(${item.id})"
                            >

                                Delete

                            </button>


                        </div>

                    </td>


                </tr>

            `;

        }).join("");

}


// ================= FIND EMPLOYEE =================

function findEmployee(employeeId) {

    if (
        employeeId === null ||
        employeeId === undefined
    ) {

        return null;

    }


    return employees.find(
        employee =>
            String(employee.id) ===
            String(employeeId)
    );

}


// ================= STARS =================

function getStars(rating) {

    const rounded =
        Math.round(Number(rating));


    return "★".repeat(rounded) +
        "☆".repeat(
            5 - rounded
        );

}


// ================= INITIALS =================

function getInitials(name) {

    if (!name) {
        return "EM";
    }


    const words =
        name.trim().split(/\s+/);


    if (words.length === 1) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();

    }


    return (
        words[0][0] +
        words[words.length - 1][0]
    ).toUpperCase();

}


// ================= OPEN MODAL =================

function openRatingModal() {

    const form =
        document.getElementById(
            "ratingForm"
        );


    form.reset();


    delete form.dataset.editId;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Add Rating";


    document.getElementById(
        "saveRatingBtn"
    ).textContent =
        "Add Rating";


    document.getElementById(
        "ratingModal"
    ).classList.add("show");

}


// ================= CLOSE MODAL =================

function closeRatingModal() {

    const modal =
        document.getElementById(
            "ratingModal"
        );


    modal.classList.remove("show");


    const form =
        document.getElementById(
            "ratingForm"
        );


    form.reset();


    delete form.dataset.editId;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Add Rating";


    document.getElementById(
        "saveRatingBtn"
    ).textContent =
        "Add Rating";

}


// ================= EDIT RATING =================

function editRating(id) {

    const rating =
        ratings.find(
            item =>
                String(item.id) ===
                String(id)
        );


    if (!rating) {

        alert("Rating not found.");

        return;

    }


    const form =
        document.getElementById(
            "ratingForm"
        );


    // Store ID for PUT request

    form.dataset.editId = id;


    // Change modal title

    document.getElementById(
        "modalTitle"
    ).textContent =
        "Edit Rating";


    // Change button text

    document.getElementById(
        "saveRatingBtn"
    ).textContent =
        "Save Changes";


    // Fill employee

    document.getElementById(
        "employeeId"
    ).value =
        rating.employeeId || "";


    // Fill reviewer name

    document.getElementById(
        "reviewerName"
    ).value =
        rating.reviewerName || "";


    // Fill reviewer email

    document.getElementById(
        "reviewerEmail"
    ).value =
        rating.reviewerEmail || "";


    // Fill reviewer role

    document.getElementById(
        "reviewerRole"
    ).value =
        rating.reviewerRole || "";


    // Fill rating

    document.getElementById(
        "rating"
    ).value =
        rating.rating || "";


    // Fill feedback

    document.getElementById(
        "feedback"
    ).value =
        rating.comment ||
        rating.feedback ||
        "";


    // Open modal

    document.getElementById(
        "ratingModal"
    ).classList.add("show");

}


// ================= SAVE RATING =================

async function saveRating(event) {

    event.preventDefault();


    const employeeId =
        document.getElementById(
            "employeeId"
        ).value;


    const reviewerName =
        document.getElementById(
            "reviewerName"
        ).value.trim();


    const reviewerEmail =
        document.getElementById(
            "reviewerEmail"
        ).value.trim();


    const reviewerRole =
        document.getElementById(
            "reviewerRole"
        ).value;


    const rating =
        document.getElementById(
            "rating"
        ).value;


    const feedback =
        document.getElementById(
            "feedback"
        ).value.trim();


    if (
        !employeeId ||
        !reviewerName ||
        !reviewerEmail ||
        !reviewerRole ||
        !rating ||
        !feedback
    ) {

        alert(
            "Please fill all fields."
        );

        return;

    }


    /*
       IMPORTANT:
       Backend Rating entity uses
       "comment", not "feedback".
    */

    const ratingData = {

        employeeId:
            Number(employeeId),

        reviewerName:
        reviewerName,

        reviewerEmail:
        reviewerEmail,

        reviewerRole:
        reviewerRole,

        rating:
            Number(rating),

        comment:
        feedback

    };


    // Check Edit mode

    const form =
        document.getElementById(
            "ratingForm"
        );


    const editId =
        form.dataset.editId;


    const url =
        editId
            ? `${RATING_API}/${editId}`
            : RATING_API;


    const method =
        editId
            ? "PUT"
            : "POST";


    try {

        const response =
            await fetch(url, {

                method: method,

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(
                        ratingData
                    )

            });


        if (!response.ok) {

            const errorText =
                await response.text();


            console.error(
                "Backend error:",
                errorText
            );


            throw new Error(
                "Failed to save rating"
            );

        }


        if (editId) {

            alert(
                "Rating updated successfully!"
            );

        } else {

            alert(
                "Rating added successfully!"
            );

        }


        closeRatingModal();


        await loadRatings();


    } catch (error) {

        console.error(
            "Save rating error:",
            error
        );


        alert(
            "Unable to save rating. Please check your backend."
        );

    }

}


// ================= DELETE RATING =================

async function deleteRating(id) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this rating?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${RATING_API}/${id}`,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Failed to delete rating"
            );

        }


        alert(
            "Rating deleted successfully!"
        );


        await loadRatings();


    } catch (error) {

        console.error(
            "Delete rating error:",
            error
        );


        alert(
            "Unable to delete rating."
        );

    }

}


// ================= USER PROFILE =================

function loadUser() {

    const name =
        localStorage.getItem(
            "userName"
        ) ||

        localStorage.getItem(
            "name"
        ) ||

        "HR Manager";


    const role =
        localStorage.getItem(
            "userRole"
        ) ||

        "HR Manager";


    document.getElementById(
        "profileName"
    ).textContent =
        name;


    document.getElementById(
        "profileRole"
    ).textContent =
        role;


    document.getElementById(
        "profileAvatar"
    ).textContent =
        getInitials(name);

}


// ================= LOGOUT =================

function logout() {

    localStorage.removeItem(
        "userName"
    );


    localStorage.removeItem(
        "name"
    );


    localStorage.removeItem(
        "userEmail"
    );


    localStorage.removeItem(
        "userRole"
    );


    window.location.href =
        "index.html";

}


// ================= HTML ESCAPE =================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}