document.getElementById("registerForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const role = document.getElementById("registerRole").value;
    const companyName = document.getElementById("regCompany").value.trim();
    const companyEmail = document.getElementById("regCompanyEmail").value.trim();
    const department = document.getElementById("regDepartment").value.trim();
    const message = document.getElementById("message");

    if (!name || !email || !password || !role || !companyName) {
        message.textContent = "Please fill all required fields.";
        return;
    }

    if ((role === "EMPLOYEE" || role === "MANAGER") && !department) {
        message.textContent = "Please enter your department.";
        return;
    }

    try {

        const userData = {
            name: name,
            email: email,
            password: password,
            role: role,
            company: {
                name: companyName
            }
        };

        if (companyEmail) {
            userData.company.email = companyEmail;
        }

        if (role === "EMPLOYEE" || role === "MANAGER") {
            userData.department = department;
        }

        const result = await apiPost("/users", userData);

        if (result && result.id) {

            message.textContent = "Registration successful! Redirecting to login...";

            setTimeout(function () {
                window.location.href = "../index.html";
            }, 1000);

        } else {
            message.textContent = "Registration failed. Try a different email.";
        }

    } catch (error) {
        message.textContent = "Something went wrong. Please try again.";
        console.error(error);
    }
});