document.addEventListener("DOMContentLoaded", function () {
  const userTypeButtons = document.querySelectorAll(".user-type-btn");
  const userSpecificFields = document.querySelectorAll(".user-specific");
  const registrationForm = document.getElementById("registrationForm");

  if (!registrationForm) {
    console.error("Registration form not found!");
    return;
  }

  function getFriendlyServerMessage(rawText, status) {
    const text = String(rawText || "").trim();
    if (!text) {
      return `Registration failed (HTTP ${status})`;
    }
    const withoutTags = text
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return withoutTags || `Registration failed (HTTP ${status})`;
  }

  function setSectionEnabled(sectionElement, isEnabled) {
    const fields = sectionElement.querySelectorAll("input, select, textarea");
    fields.forEach((el) => {
      el.disabled = !isEnabled;
    });
  }

  function showFieldsForUserType(userType) {
    userSpecificFields.forEach((field) => {
      field.style.display = "none";
      setSectionEnabled(field, false);
    });
    const userTypeClass = userType.toLowerCase().replace(/\s+/g, "-");
    const specificFields = document.querySelector(`.${userTypeClass}-fields`);
    if (specificFields) {
      specificFields.style.display = "block";
      setSectionEnabled(specificFields, true);
    }
  }

  userTypeButtons.forEach((button) => {
    button.addEventListener("click", function () {
      userTypeButtons.forEach((btn) => btn.classList.remove("active"));
      this.classList.add("active");
      const userType = this.getAttribute("data-type");
      showFieldsForUserType(userType);
    });
  });

  const initiallyActive = document.querySelector(".user-type-btn.active");
  if (initiallyActive) {
    showFieldsForUserType(initiallyActive.getAttribute("data-type"));
  }

  registrationForm.addEventListener("submit", async function (e) {
    e.preventDefault();
//  alert("NEW SCRIPT IS RUNNING");
    const submitButton = this.querySelector(".submit-btn");
    submitButton.disabled = true;
    submitButton.textContent = "Registering...";

    //  Declare patterns at the top, before any use
    const phonePattern = /^[0-9]{10}$/;
    const enrollPattern = /^[0-9]{12}$/;

    //  Declare userType only once
    const activeButton = document.querySelector(".user-type-btn.active");
    if (!activeButton) {
      alert("Please select a user type");
      submitButton.disabled = false;
      submitButton.textContent = "Register";
      return;
    }

    let userType = activeButton.getAttribute("data-type").toLowerCase();
    if (userType === "placement coordinator") {
      userType = "placement coordinator";
    }

    try {
      const data = {};

      const nameField = document.getElementById("name");
      const emailField = document.getElementById("email");
      const passwordField = document.getElementById("password");
      const confirmPasswordField = document.getElementById("confirmPassword");
      const phoneField = document.getElementById("phone");
      const enrollField = document.getElementById("rollNumber");

      data.name = nameField ? nameField.value.trim() : "";
      data.email = emailField ? emailField.value.trim() : "";
      data.password = passwordField ? passwordField.value : "";
      data.confirmPassword = confirmPasswordField ? confirmPasswordField.value : "";

      const phone = phoneField ? phoneField.value.trim() : "";
      const enroll = enrollField ? enrollField.value.trim() : "";

      // Validate required fields (name, email, password, confirmPassword)
      if (!data.name || !data.email || !data.password || !data.confirmPassword) {
        const missing = [];
        if (!data.name) missing.push("Name");
        if (!data.email) missing.push("Email");
        if (!data.password) missing.push("Password");
        if (!data.confirmPassword) missing.push("Confirm Password");
        alert("Please fill in all required fields: " + missing.join(", "));
        submitButton.disabled = false;
        submitButton.textContent = "Register";
        return;
      }

      // Password length check
      if (data.password.length < 8) {
        alert("Password must be at least 8 characters long.");
        passwordField.focus();
        submitButton.disabled = false;
        submitButton.textContent = "Register";
        return;
      }

      //  Phone & enrollment validation ONLY for students
      if (userType === "student") {
        if (!phone) {
          alert("Phone number is required");
          phoneField.focus();
          submitButton.disabled = false;
          submitButton.textContent = "Register";
          return;
        }

        if (!phonePattern.test(phone)) {
          alert("Phone number must be exactly 10 digits");
          phoneField.focus();
          submitButton.disabled = false;
          submitButton.textContent = "Register";
          return;
        }

        if (!enroll) {
          alert("Enrollment number is required");
          enrollField.focus();
          submitButton.disabled = false;
          submitButton.textContent = "Register";
          return;
        }

        if (!enrollPattern.test(enroll)) {
          alert("Enrollment number must be exactly 12 digits");
          enrollField.focus();
          submitButton.disabled = false;
          submitButton.textContent = "Register";
          return;
        }
      }

      // Password strength check
      const hasLower = /[a-z]/.test(data.password);
      const hasUpper = /[A-Z]/.test(data.password);
      const hasNumber = /[0-9]/.test(data.password);
      const hasSpecial = /[^a-zA-Z0-9]/.test(data.password);

      if (!hasLower || !hasUpper || !hasNumber || !hasSpecial) {
        alert(
          "Password must contain:\n- At least 8 characters\n- One lowercase letter\n- One uppercase letter\n- One number\n- One special character"
        );
        passwordField.focus();
        submitButton.disabled = false;
        submitButton.textContent = "Register";
        return;
      }

      // Password match check
      if (data.password !== data.confirmPassword) {
        alert("Passwords do not match!");
        confirmPasswordField.focus();
        submitButton.disabled = false;
        submitButton.textContent = "Register";
        return;
      }

      data.userType = userType;

      // Collect type-specific optional fields
      if (userType === "student" || userType === "placement coordinator") {
        const rollNumberField = document.getElementById("rollNumber");
        const departmentField = document.getElementById("department");
        const hodDepartmentField = document.getElementById("hodDepartment");

        if (rollNumberField && rollNumberField.value) {
          data.rollNumber = rollNumberField.value.trim();
        }
        if (phoneField && phoneField.value) {
          data.phone = phoneField.value.trim();
        }
        if (departmentField && departmentField.value) {
          data.department = departmentField.value;
        }
        if (hodDepartmentField && hodDepartmentField.value) {
          data.department = hodDepartmentField.value;
        }
      }

      if (userType === "company") {
        const companyNameField = document.getElementById("companyName");
        const companyTypeField = document.getElementById("companyType");

        if (companyNameField && companyNameField.value) {
          data.companyName = companyNameField.value.trim();
        }
        if (companyTypeField && companyTypeField.value) {
          data.companyType = companyTypeField.value;
        }
      }

      console.log("Sending data:", { ...data, password: "***", confirmPassword: "***" });

      const currentUrl = window.location.href;
      const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/") + 1);
      const endpoint = baseUrl + "register.php";

      console.log("Endpoint URL:", endpoint);

      let response;
      try {
        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(data),
        });
      } catch (fetchError) {
        console.error("Fetch error:", fetchError);
        let errorMsg = "Cannot connect to server!\n\n";
        errorMsg += "Please check:\n";
        errorMsg += "1. XAMPP Apache is running\n";
        errorMsg += "2. You are accessing via: http://localhost/DEProject/registration.html\n";
        errorMsg += "3. File register.php exists in the same folder\n";
        errorMsg += "Error: " + fetchError.message;
        alert(errorMsg);
        submitButton.disabled = false;
        submitButton.textContent = "Register";
        return;
      }

      let result = null;
      let rawText = "";
      const contentType = response.headers.get("content-type") || "";

      try {
        if (contentType.includes("application/json")) {
          result = await response.json();
        } else {
          rawText = await response.text();
          try {
            result = JSON.parse(rawText);
          } catch (e) {
            throw new Error(getFriendlyServerMessage(rawText, response.status));
          }
        }

        if (!response.ok || !result || !result.success) {
          const message =
            result && result.error
              ? result.error
              : getFriendlyServerMessage(rawText, response.status);
          alert(message);
          submitButton.disabled = false;
          submitButton.textContent = "Register";
          return;
        }

        alert("Registration successful!");
        const regType = String(data.userType || "").toLowerCase();
        if (regType === "student") {
          localStorage.setItem(
            "currentUser",
            JSON.stringify({
              id: result.id || null,
              name: result.name || data.name,
              email: result.email || data.email,
              role: regType,
            })
          );
          window.location.href = baseUrl + "student_details.html";
          return;
        }
        this.reset();
        submitButton.textContent = "Register";
      } catch (parseError) {
        console.error("Error parsing response:", parseError);
        alert("Error: " + (parseError.message || "Failed to process server response"));
        submitButton.disabled = false;
        submitButton.textContent = "Register";
        return;
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("An error occurred: " + (err.message || "Check browser console for details."));
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Register";
      }
    }
  });
});


// document.addEventListener("DOMContentLoaded", function () {
//   const userTypeButtons = document.querySelectorAll(".user-type-btn");
//   const userSpecificFields = document.querySelectorAll(".user-specific");
//   const registrationForm = document.getElementById("registrationForm");

//   if (!registrationForm) {
//     console.error("Registration form not found!");
//     return;
//   }

//   function getFriendlyServerMessage(rawText, status) {
//     const text = String(rawText || "").trim();
//     if (!text) {
//       return `Registration failed (HTTP ${status})`;
//     }

//     const withoutTags = text
//       .replace(/<br\s*\/?>/gi, "\n")
//       .replace(/<[^>]*>/g, " ")
//       .replace(/\s+/g, " ")
//       .trim();
//     return withoutTags || `Registration failed (HTTP ${status})`;
//   }

//   // Helper to show fields for a given user type
//   function setSectionEnabled(sectionElement, isEnabled) {
//     const fields = sectionElement.querySelectorAll("input, select, textarea");
//     fields.forEach((el) => {
//       el.disabled = !isEnabled;
//     });
//   }

//   function showFieldsForUserType(userType) {
//     userSpecificFields.forEach((field) => {
//       field.style.display = "none";
//       setSectionEnabled(field, false);
//     });
//     const userTypeClass = userType.toLowerCase().replace(/\s+/g, "-");
//     const specificFields = document.querySelector(`.${userTypeClass}-fields`);
//     if (specificFields) {
//       specificFields.style.display = "block";
//       setSectionEnabled(specificFields, true);
//     }
//   }

//   // Handle user type switching
//   userTypeButtons.forEach((button) => {
//     button.addEventListener("click", function () {
//       userTypeButtons.forEach((btn) => btn.classList.remove("active"));
//       this.classList.add("active");
//       const userType = this.getAttribute("data-type");
//       showFieldsForUserType(userType);
//     });
//   });

//   // Ensure correct section is visible on initial load
//   const initiallyActive = document.querySelector(".user-type-btn.active");
//   if (initiallyActive) {
//     showFieldsForUserType(initiallyActive.getAttribute("data-type"));
//   }

//   // Form submission handling
//   registrationForm.addEventListener("submit", async function (e) {
//     e.preventDefault();

//     const submitButton = this.querySelector(".submit-btn");
//     submitButton.disabled = true;
//     submitButton.textContent = "Registering...";

//     const activeButton = document.querySelector('.user-type-btn.active'); 
//     let userType = activeButton.getAttribute('data-type').toLowerCase();
//     try {
//       // Collect form data explicitly by getting each field
//       const data = {};

//       // Get required fields directly by ID
//       const nameField = document.getElementById("name");
//       const emailField = document.getElementById("email");
//       const passwordField = document.getElementById("password");
//       const confirmPasswordField = document.getElementById("confirmPassword");
//     let phoneField = document.getElementById("phone");
// let enrollField = document.getElementById("rollNumber");
//       // Collect required fields
//       data.name = nameField ? nameField.value.trim() : "";
//       data.email = emailField ? emailField.value.trim() : "";
//       data.password = passwordField ? passwordField.value : "";
//       data.confirmPassword = confirmPasswordField
//         ? confirmPasswordField.value
//         : "";
//         let phone = phoneField ? phoneField.value.trim() : '';
// let enroll = enrollField ? enrollField.value.trim() : '';


//       // Validate required fields
//       if (
//         !data.name ||
//         !data.email ||
//         !data.password ||
//         !data.confirmPassword
//       ) {
//         const missing = [];
//         if (!data.name) missing.push("Name");
//         if (!data.email) missing.push("Email");
//         if (!data.password) missing.push("Password");
//         if (!data.confirmPassword) missing.push("Confirm Password");
//         if (!enrollPattern.test(enroll)) {
//           alert("Please fill in all required fields: " + missing.join(", "));
//         }
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }

//       // Password validation
//       if (data.password.length < 8) {
//         alert("Password must be at least 8 characters long.");
//         passwordField.focus();
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }
//       let phonePattern = /^[0-9]{10}$/;
// let enrollPattern = /^[0-9]{12}$/;
//       // ✅ Apply ONLY for student
//       if (userType === "student") {
//         if (!phone) {
//           alert("Phone number is required");
//           phoneField.focus();
//           submitButton.disabled = false;
//           submitButton.textContent = "Register";
//           return;
//         }

//         if (!phonePattern.test(phone)) {
//           alert("Phone number must be exactly 10 digits");
//           phoneField.focus();
//           submitButton.disabled = false;
//           submitButton.textContent = "Register";
//           return;
//         }

//         if (!enroll) {
//           alert("Enrollment number is required");
//           enrollField.focus();
//           submitButton.disabled = false;
//           submitButton.textContent = "Register";
//           return;
//         }

//         if (!enrollPattern.test(enroll)) {
//           alert("Enrollment number must be exactly 12 digits");
//           enrollField.focus();
//           submitButton.disabled = false;
//           submitButton.textContent = "Register";
//           return;
//         }
//       }

//       // Check password strength
//       const hasLower = /[a-z]/.test(data.password);
//       const hasUpper = /[A-Z]/.test(data.password);
//       const hasNumber = /[0-9]/.test(data.password);
//       const hasSpecial = /[^a-zA-Z0-9]/.test(data.password);

//       if (!hasLower || !hasUpper || !hasNumber || !hasSpecial) {
//         alert(
//           "Password must contain:\n- At least 8 characters\n- One lowercase letter\n- One uppercase letter\n- One number\n- One special character",
//         );
//         passwordField.focus();
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }

//       // Check password match
//       if (data.password !== data.confirmPassword) {
//         alert("Passwords do not match!");
//         confirmPasswordField.focus();
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }

//       // Get selected user type
//       const activeButton = document.querySelector(".user-type-btn.active");
//       if (!activeButton) {
//         alert("Please select a user type");
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }

//       let userType = activeButton.getAttribute("data-type");
//       // Normalize user type
//       if (userType === "Placement coordinator") {
//         userType = "placement coordinator";
//       }
//       data.userType = userType;

//       // Collect optional fields based on user type
//       if (userType === "student" || userType === "placement coordinator") {
//         const rollNumberField = document.getElementById("rollNumber");
//         const phoneField = document.getElementById("phone");
//         const departmentField = document.getElementById("department");
//         const hodDepartmentField = document.getElementById("hodDepartment");

//         if (rollNumberField && rollNumberField.value) {
//           data.rollNumber = rollNumberField.value.trim();
//         }
//         if (phoneField && phoneField.value) {
//           data.phone = phoneField.value.trim();
//         }
//         if (departmentField && departmentField.value) {
//           data.department = departmentField.value;
//         }
//         if (hodDepartmentField && hodDepartmentField.value) {
//           data.department = hodDepartmentField.value;
//         }
//       }

//       if (userType === "company") {
//         const companyNameField = document.getElementById("companyName");
//         const companyTypeField = document.getElementById("companyType");

//         if (companyNameField && companyNameField.value) {
//           data.companyName = companyNameField.value.trim();
//         }
//         if (companyTypeField && companyTypeField.value) {
//           data.companyType = companyTypeField.value;
//         }
//       }

//       console.log("Sending data:", {
//         ...data,
//         password: "***",
//         confirmPassword: "***",
//       });

//       // Construct absolute URL for endpoint to avoid path issues
//       const currentUrl = window.location.href;
//       const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/") + 1);
//       const endpoint = baseUrl + "register.php";

//       console.log("Current URL:", currentUrl);
//       console.log("Endpoint URL:", endpoint);
//       console.log("Data being sent:", JSON.stringify(data));

//       let response;
//       try {
//         console.log("Attempting fetch to:", endpoint);
//         response = await fetch(endpoint, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Accept: "application/json",
//           },
//           body: JSON.stringify(data),
//         });
//         console.log(
//           "Fetch completed. Status:",
//           response.status,
//           "OK:",
//           response.ok,
//         );
//       } catch (fetchError) {
//         console.error("=== FETCH ERROR ===");
//         console.error("Error name:", fetchError.name);
//         console.error("Error message:", fetchError.message);
//         console.error("Full error:", fetchError);

//         let errorMsg = "Cannot connect to server!\n\n";
//         errorMsg += "Please check:\n";
//         errorMsg += "1. XAMPP Apache is running (check XAMPP Control Panel)\n";
//         errorMsg +=
//           "2. You are accessing via: http://localhost/DEProject/registration.html\n";
//         errorMsg += "3. File register.php exists in the same folder\n";
//         errorMsg += "4. Try opening: " + endpoint + " in your browser\n\n";
//         errorMsg += "Error: " + fetchError.message;

//         alert(errorMsg);
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }

//       // Parse response
//       let result = null;
//       let rawText = "";
//       const contentType = response.headers.get("content-type") || "";

//       try {
//         if (contentType.includes("application/json")) {
//           result = await response.json();
//         } else {
//           rawText = await response.text();
//           try {
//             result = JSON.parse(rawText);
//           } catch (e) {
//             throw new Error(getFriendlyServerMessage(rawText, response.status));
//           }
//         }

//         if (!response.ok || !result || !result.success) {
//           const message =
//             result && result.error
//               ? result.error
//               : getFriendlyServerMessage(rawText, response.status);
//           alert(message);
//           submitButton.disabled = false;
//           submitButton.textContent = "Register";
//           return;
//         }

//         alert("Registration successful!");
//         const regType = String(data.userType || "").toLowerCase();
//         if (regType === "student") {
//           localStorage.setItem(
//             "currentUser",
//             JSON.stringify({
//               id: result.id || null,
//               name: result.name || data.name,
//               email: result.email || data.email,
//               role: regType,
//             }),
//           );
//           window.location.href = baseUrl + "student_details.html";
//           return;
//         }
//         this.reset();
//         submitButton.textContent = "Register";
//       } catch (parseError) {
//         console.error("Error parsing response:", parseError);
//         alert(
//           "Error: " +
//             (parseError.message || "Failed to process server response"),
//         );
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//         return;
//       }
//     } catch (err) {
//       console.error("=== UNEXPECTED ERROR ===");
//       console.error("Error name:", err.name);
//       console.error("Error message:", err.message);
//       console.error("Error stack:", err.stack);
//       console.error("Full error:", err);

//       let errorMsg = "An error occurred: ";
//       if (err.message) {
//         errorMsg += err.message;
//       } else {
//         errorMsg += "Please check the browser console (F12) for details.";
//       }

//       alert(errorMsg);
//     } finally {
//       if (submitButton) {
//         submitButton.disabled = false;
//         submitButton.textContent = "Register";
//       }
//     }
//   });
// });
