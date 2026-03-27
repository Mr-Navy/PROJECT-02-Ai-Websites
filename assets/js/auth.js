// Authentication Logic

document.addEventListener("DOMContentLoaded", () => {
    
    // Check if user is already logged in
    checkSession();

    // Login Form
    const loginForm = document.getElementById("login-form");
    if(loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = document.getElementById("login-btn");
            const btnText = document.getElementById("login-btn-text");
            const spinner = document.getElementById("login-spinner");
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const errorMsg = document.getElementById("login-error");
            
            errorMsg.textContent = "";
            errorMsg.classList.add("hidden");
            btnText.classList.add("hidden");
            spinner.classList.remove("hidden");
            btn.disabled = true;

            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password,
            });

            if(error) {
                errorMsg.textContent = error.message;
                errorMsg.classList.remove("hidden");
                btnText.classList.remove("hidden");
                spinner.classList.add("hidden");
                btn.disabled = false;
            } else {
                window.location.href = "dashboard.html";
            }
        });
    }

    // Sign Up Form
    const signupForm = document.getElementById("signup-form");
    if(signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = document.getElementById("signup-btn");
            const btnText = document.getElementById("signup-btn-text");
            const spinner = document.getElementById("signup-spinner");
            
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const fullName = document.getElementById("full_name").value;
            const username = document.getElementById("username").value;
            const errorMsg = document.getElementById("signup-error");
            
            errorMsg.textContent = "";
            errorMsg.classList.add("hidden");
            btnText.classList.add("hidden");
            spinner.classList.remove("hidden");
            btn.disabled = true;

            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: fullName,
                        username: username,
                        avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=111&color=fff`
                    }
                }
            });

            if(error) {
                errorMsg.textContent = error.message;
                errorMsg.classList.remove("hidden");
                btnText.classList.remove("hidden");
                spinner.classList.add("hidden");
                btn.disabled = false;
            } else {
                // If email confirmation is required, handle it. Usually, auto-login happens if no confirm required.
                if (data.session) {
                    window.location.href = "dashboard.html";
                } else {
                    errorMsg.textContent = "Sign up successful! Please check your email to confirm your account.";
                    errorMsg.classList.remove("hidden");
                    errorMsg.classList.remove("text-red-500");
                    errorMsg.classList.add("text-green-600");
                    btnText.classList.remove("hidden");
                    spinner.classList.add("hidden");
                    btn.disabled = false;
                }
            }
        });
    }
});

async function checkSession() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    const currentPath = window.location.pathname;
    
    // Pages that don't require auth
    const publicPages = ['/login.html', '/signup.html', '/index.html', '/'];
    const isPublicPage = publicPages.some(page => currentPath.endsWith(page));

    if (session) {
        // Logged in, redirect away from login/signup if currently there
        if (isPublicPage && !currentPath.endsWith('dashboard.html')) {
            window.location.href = "dashboard.html";
        }
    } else {
        // Not logged in, redirect to login if accessed protected page
        if (!isPublicPage) {
            window.location.href = "login.html";
        }
    }
}
