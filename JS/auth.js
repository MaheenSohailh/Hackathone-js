import { auth, onAuthStateChanged, getDoc, doc, db } from "../firebase.config.js";

onAuthStateChanged(auth, async (user) => {
  if (user) {

    if (window.location.pathname.includes("login.html")) {
      window.location.replace("/HTML/profile.html");
      return;
    }

    try {
      const uid = user.uid;
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const userData = docSnap.data();

        // profile title
        const profTitle = document.getElementById("prof-title");
        if (profTitle) {
          profTitle.innerText = `${userData?.role || "User"} Profile`;
        }

        // profile fields
        const uname = document.querySelector("#uname");
        const email = document.querySelector("#email");
        const contact = document.querySelector("#contact");
        const age = document.querySelector("#age");
        const bio = document.querySelector("#bio");
        const image = document.querySelector("#profile-img");

        if (uname) uname.value = userData?.name || "";
        if (email) email.innerText = userData?.email || "";
        if (contact) contact.value = userData?.contact || "";
        if (age) age.value = userData?.age || "";
        if (bio) bio.value = userData?.bio || "add bio here";
        if (image && userData?.profImage) image.src = userData.profImage;

      } else {
        console.log("No such document!");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }

  } else {
    if (window.location.pathname.includes("profile.html")) {
      window.location.replace("/HTML/login.html");
    }
  }
});

