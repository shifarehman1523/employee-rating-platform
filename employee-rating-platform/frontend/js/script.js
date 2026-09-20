document.getElementById("loginForm").addEventListener("submit", function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    const message = document.getElementById("message");

    if (email === "" || password === "" || role === "") {
        message.textContent = "Please fill all fields.";
        return;
    }

    message.textContent = "Login successful!";

    console.log("Email:", email);
    console.log("Role:", role);
});