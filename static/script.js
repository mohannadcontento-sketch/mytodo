// ************************// FUNCTIONS \\************************\\

function Ntf(msg, time, color, bg) {
  const message = document.createElement("p");
  message.textContent = msg;
  message.style.color = color;
  message.style.background = bg;
  message.style.zIndex = 9999999999999;
  message.classList.add("msg");
  document.body.appendChild(message);
  setTimeout(() => {
    message.remove();
  }, time);
}
const regShow = document.getElementById("reg-c");
const loginShow = document.getElementById("login-c");
const mainPage = document.getElementById("main-c");
const admin_page = document.getElementById("admin-page");
const users_page = document.getElementById("user_page");
// const new_btn = document.getElementById("new-acount");

function show_user() {
  admin_page.style.display = "none";
  regShow.style.display = "none";
  loginShow.style.display = "none";
  mainPage.style.display = "block";
  users_page.style.display = "block";
  new_btn.style.display = "none";
}
function show_reg() {
  regShow.style.display = "block";
  loginShow.style.display = "none";
  mainPage.style.display = "none";
  admin_page.style.display = "none";
  users_page.style.display = "none";
  new_btn.style.display = "none";
  usernameInput.value = "";
  passwordInput.value = "";
  emailInput.value = "";
}
function show_login() {
  regShow.style.display = "none";
  loginShow.style.display = "block";
  mainPage.style.display = "none";
  admin_page.style.display = "none";
  users_page.style.display = "none";
  new_btn.style.display = "block";
  U_E_input.value = "";
  login_password_input.value = "";
}
function show_main() {
  regShow.style.display = "none";
  loginShow.style.display = "none";
  mainPage.style.display = "block";
  admin_page.style.display = "none";
  users_page.style.display = "none";
  new_btn.style.display = "none";
}
function show_admin_page() {
  admin_page.style.display = "block";
  regShow.style.display = "none";
  loginShow.style.display = "none";
  mainPage.style.display = "none";
  users_page.style.display = "none";
  new_btn.style.display = "none";
}
// ********// زرار الحذف \\********\\
const deletebtn = document.getElementById("deletebtn");
const taskList = document.getElementById("task-list");

taskList.addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    e.target.classList.toggle("selected"); // تحديد المهمة
  }
});

deletebtn.addEventListener("click", (e) => {
  // أول ما الفورم يتبعت، نضيف الـ IDs اللي محددة
  const selected = document.querySelectorAll("li.selected");

  if (selected.length === 0) {
    Ntf("حدد العناصر التي تريد حذفها", 1500);
    e.preventDefault(); // يمنع الإرسال لو مفيش اختيار
    return;
  }
  const taskIds = Array.from(selected).map((item) => item.dataset.id);

  console.log(taskIds);
  fetch("/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task_ids: taskIds }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        selected.forEach((item) => item.remove());
        Ntf("تم الحذف", 1000);
      }
    });
});

// **************************// اضافه عنصر //*************************/

document.getElementById("form_task").addEventListener("submit", (e) => {
  e.preventDefault();

  const task = document.getElementById("task_input");
  const task_v = task.value;
  fetch("/add_task", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: task_v }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        loudtask();
        loadusers();
        task.value = "";

        Ntf("done", 1000);
      }
    });
});

//  ***********************// البحث\\*********************\\
function filetask() {
  const in_sr = document.getElementById("in-sr");
  const filter = in_sr.value.toLowerCase();
  const alltask = document.querySelectorAll(".task-item");

  alltask.forEach((task) => {
    const tasktext = task.textContent || task.innerText;
    if (tasktext.toLowerCase().includes(filter)) {
      task.style.display = "";
    } else {
      task.style.display = "none";
    }
  });
}
filetask();
const new_btn = document.getElementById("new-acount");
const login_btn = document.getElementById("login-acount");
new_btn.addEventListener("click", () => {
  show_reg();
});
login_btn.addEventListener("click", () => {
  show_login();
});

// ***************// التاكد من تسجيل الدخول \\*********** \\

window.addEventListener("load", async () => {
  fetch("/check_session")
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        const ms = data.success;
        Ntf(ms);
        show_main();
      } else {
        show_login();
        login_password_input.value = "";
        U_E_input.value = "";
      }
    });
});
// ************// تسجيل مستخدم جديد \\************\\

const regform = document.getElementById("form-reg");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const emailInput = document.getElementById("email");

regform.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username_v = usernameInput;
  const password_v = passwordInput;
  const email_v = emailInput;
  const username = username_v.value;
  const password = password_v.value;
  const email = email_v.value;
  fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, email }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        const ms = data.success;
        Ntf(ms, 1000, "green");
        username_v.value = "";
        password_v.value = "";
        email_v.value = "";
        loudpage()
        show_login();
      } else {
        const er = data.error;
        Ntf(er, 1500, "white", "red");
        username_v.value = "";
        password_v.value = "";
        email_v.value = "";
      }
    });
});

// *****************// تسجيل دخول \\******************** \\

const login_form = document.getElementById("login-form");
const U_E_input = document.getElementById("login-user&email");
const login_password_input = document.getElementById("login-password");

login_form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const U_E = U_E_input.value;
  const password = login_password_input.value;
  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ U_E, password }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        check_admin();
        const ms = data.success;
        Ntf(ms, 1000, "green");
        loudpage(2000)
        loadusers();
        loudtask();
        U_E_input.value = "";
        login_password_input.value = "";
        show_main();
      } else {
        const er = data.error;
        Ntf(er, 1500, "white", "red");
        U_E_input.value = "";
        login_password_input.value = "";
      }
    });
});
// ********************// زرار تسجيل الخروج \\********************** \\

const logOut_btn = document.getElementById("login-out");

logOut_btn.addEventListener("click", async () => {
  fetch("/logout", {
    method: "POST",
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        show_login();
      }
    });
});
function loudtask() {
  fetch("/get_task")
    .then((res) => res.json())
    .then((data) => {
      console.log("data 12:", data);
      const ul = document.getElementById("task-list");
      ul.innerHTML = "";
      ul.innerHTML = data
        .map(
          (row) =>
            `
            <li class='task-item ${
              row[2] === 1 ? "done" : ""
            }' dir ="auto" data-id="${row[0]}" >${
              row[1]
            } <div class="checkbox-wrapper">   
              <input id="_checkbox-26" type="checkbox" class = 'checked'  name="active"  status-id="${
                row[0]
              }" ${row[2] === 1 ? "checked" : ""} onchange = "updatetask(this)">
              <label for="_checkbox-26">
               <div class="tick_mark"></div>
              </label>
             </div>
            </li> 
            
  
  

          `
        )
        .join("");
    });
}
loudtask();
function check_admin() {
  fetch("/admin")
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("admin-btn").style.display = "none";
      if (data.success) {
        console.log(data);
        document.getElementById("admin-btn").style.display = "block";
      }
      console.log(data);
    });
}
check_admin();
const admin_btn = document.getElementById("admin-btn");
admin_btn.addEventListener("click", () => {
  louduser();
  show_admin_page();
});
function louduser() {
  fetch("/user_data")
    .then((res) => res.json())
    .then((data) => {
      console.log("data :", data);
      const ul = document.getElementById("users-list");

      ul.innerHTML = data
        .map(
          (row) => `
        <li  class='user-item' dir ="auto" data-id = "${row[0]}">user name :${row[1]}  <br> email: ${row[3]}   <br>  role : ${row[4]}</li>
        
        `
        )
        .join("");
      loadusers();
    });
}
function loudpage(time) {
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      document.querySelector(".loader").style.display = "none";
      document.querySelector(".container").style.display = "block";
    }, time);
  });
}
loudpage(3000);
document.getElementById("home-page").addEventListener("click", () => {
  show_main();
});
louduser();

const deleteuser = document.getElementById("delete-user");
const userList = document.getElementById("users-list");

userList.addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    e.target.classList.toggle("select"); // تحديد المهمة
  }
});

deleteuser.addEventListener("click", (e) => {
  // أول ما الفورم يتبعت، نضيف الـ IDs اللي محددة
  const selected = document.querySelectorAll("li.select");

  if (selected.length === 0) {
    Ntf("حدد العناصر التي تريد حذفها", 1500);
    e.preventDefault(); // يمنع الإرسال لو مفيش اختيار
    return;
  }
  const userIds = Array.from(selected).map((item) => item.dataset.id);

  console.log(userIds);
  fetch("/delete_user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_ids: userIds }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        selected.forEach((item) => item.remove());
        Ntf("تم الحذف", 1000);
      }
    });
});

// ***************// اضافه المستخدمين الى ال admin \\*********** \\
const add_admin = document.getElementById("add-admin");

add_admin.addEventListener("click", (e) => {
  // أول ما الفورم يتبعت، نضيف الـ IDs اللي محددة
  const selected = document.querySelectorAll("li.select");

  if (selected.length === 0) {
    Ntf("حدد العناصر التي تريد حذفها", 1500);
    e.preventDefault(); // يمنع الإرسال لو مفيش اختيار
    return;
  }
  const userIds = Array.from(selected).map((item) => item.dataset.id);

  console.log(userIds);
  fetch("/add_admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_ids: userIds }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        louduser();
        Ntf("a New admin done ", 1000);
      }
    });
});
// ***************// اضافه المستخدمين الى ال users \\*********** \\
const add_user = document.getElementById("add-user");

add_user.addEventListener("click", (e) => {
  // أول ما الفورم يتبعت، نضيف الـ IDs اللي محددة
  const selected = document.querySelectorAll("li.select");

  if (selected.length === 0) {
    Ntf("حدد العناصر التي تريد حذفها", 1500);
    e.preventDefault(); // يمنع الإرسال لو مفيش اختيار
    return;
  }
  const userIds = Array.from(selected).map((item) => item.dataset.id);

  console.log(userIds);
  fetch("/add_user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_ids: userIds }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        louduser();
        Ntf("a New user done ", 1000);
      }
    });
});

function updatetask(checkbox) {
  let taskid = checkbox.getAttribute("status-id");
  let status = checkbox.checked ? 1 : 0;
  let li = checkbox.paren;
  fetch("/status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: taskid, status: status }),
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("تم تحديث حاله المهمه :", data);
      loudtask();
    });
}
// اظهار اضافه المهمات
function addbtn() {
  const form = document.getElementById("form_task");
  if (form.style.display === "none") {
    form.style.display = "flex";
  } else {
    form.style.display = "none";
  }
}

function loadusers() {
  fetch("/user_page")
    .then((res) => res.json())
    .then((data) => {
      console.log("data :", data);
      const div = document.getElementById("user_page");
      div.innerHTML = "";
      div.innerHTML = data
        .map(
          (row) => `       
          <div class="card" id="num-task">
          <h2>عدد المهام<p>${row[1]}</p></h2>
      </div>
        
        `
        )
        .join("");
    });
}
loadusers();
function adduser() {
  loadusers();
  const num_task = document.getElementById("user_page");
  if (num_task.style.display === "none") {
    num_task.style.display = "block";
  } else {
    num_task.style.display = "none";
  }
}


if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js")
  .then(reg => console.log("service worker registered",reg))
  .catch(err => console.log("sw registered faild :", err))
}
// document.getElementById("home-pa").addEventListener("click", () => {
//   show_main();
// });
