const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(loginForm);
  const username = fd.get("username");
  const password = fd.get("password");

  // Check against your chosen credentials
  if (username == "Niraj" && password == "Nirajnice") {
    window.location.href = "index.html"; // redirect to dashboard
    alert("Login successful!"); 
  } else {
    alert("Invalid credentials. Please try again.");
  }
});