// public/javascripts/main.js

setTimeout(() => {
  const successMsg = document.getElementById("flash-success");
  const errorMsg = document.getElementById("flash-error");

  if (successMsg) successMsg.style.display = "none";
  if (errorMsg) errorMsg.style.display = "none";
}, 3000);
