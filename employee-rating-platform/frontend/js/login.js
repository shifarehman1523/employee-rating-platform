document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("message");

    if (email === "" || password === "") {
        message.textContent = "Please fill all fields.";
        return;
    }

    try {
        const result = await apiPost("/users/login", { email: email, password: password });
        console.log("LOGIN RESULT:",result);

        if (result && result.id) {
            localStorage.setItem("loggedInUser", JSON.stringify(result));
            message.textContent = "Login successful!";

            if(result.role==="ADMIN"){
                window.location.href="pages/admin-dashboard.html";
            }else if(result.role==="HR"){
                window.location.href="pages/hr-dashboard.html";
            }else if(result.role==="MANAGER"){
                window.location.href="pages/manager-dashboard.html";
            }else{
                window.location.href="pages/employee-dashboard.html";
            }
        } else {
            message.textContent = "Invalid email or password.";
        }
    } catch (error) {
        message.textContent = "Invalid email or password.";
        console.error(error);
    }
});