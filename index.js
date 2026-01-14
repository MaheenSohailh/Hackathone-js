import { 
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  setDoc,
  doc,
  db,
  serverTimestamp,
  updateDoc,
  query,
  getDocs,
  collection,
  addDoc,
  deleteDoc,
  getDoc
} from "./firebase.config.js";


// SIGNUP /////
const signUp = async (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const contact = document.getElementById("contact").value;
  const age = document.getElementById("age").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("pswd").value;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await setDoc(doc(db, "users", user.uid), {
      name,
      age,
      contact,
      email,
      isActive: true,
      timestamp: serverTimestamp(),
      role: "user",
    });

    if (!user.emailVerified) {
      await sendEmailVerification(auth.currentUser);
      signOut(auth);
      alert("Please verify your email");
      window.location.replace("/HTML/login.html");
    }

  } catch (error) {
    console.log(error);
  }
}

document.getElementById("signup-form")?.addEventListener("submit", signUp);


// LOGIN /////

const login = async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("pswd").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);

    if (!auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
      alert("Verification email sent. Please check your inbox.");
    } else {
      window.location.replace("/");
    }

  } catch (error) {
    console.log(error);
  }
}

document.getElementById("btn2")?.addEventListener("click", login);

/////////// Reset Password

const ResetPassword = async () => {
  try {
    const user = auth.currentUser;
    const newPassword = document.getElementById("new-pswd").value;
    if (newPassword && newPassword.length >= 6) {
      await updatePassword(user, newPassword);
      alert("Password Update Successfully!");
    }else{
      alert("Enter atleast 6 characters");
    }


  } catch (error) {
    console.log(error);

  }
}

document.getElementById("reset-btn")?.addEventListener("click", ResetPassword);


// FORGOT PASSWORD ///

const forgetPassword = async () => {
  const email = document.getElementById("email")?.value;
  if (!email) return alert("Please enter your email");

  try {
    await sendPasswordResetEmail(auth, email);
    alert("✅ Password reset email sent. Check your inbox!");
  } catch (error) {
    console.log(error);
    if (error.code === "auth/user-not-found") {
      alert("❌ User with this email does not exist");
    } else if (error.code === "auth/too-many-requests") {
      alert("❌ Too many requests. Try again later");
    } else {
      alert("❌ Error sending password reset email");
    }
  }
}

document.getElementById("forget-paswd")?.addEventListener("click", forgetPassword);

// LOGOUT ///

document.getElementById("logout-btn")?.addEventListener("click", () => {
  signOut(auth);
  localStorage.removeItem("role");
});


// SIGN IN WITH GOOGLE ///

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const signInWithGoogle = async () => {
  try {
    await signInWithPopup(auth, provider);
    window.location.replace("/");
  } catch (error) {
    console.log(error);
  }
}

document.getElementById("google-btn")?.addEventListener("click", signInWithGoogle);


// REAL-TIME PROFILE UPDATE ///

const profileInputs = document.querySelectorAll(".update"); 

profileInputs.forEach(input => {
  input.addEventListener("blur", async () => {
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, { [input.name]: input.value });
      console.log(`${input.name} updated successfully`);
    } catch (error) {
      console.log(error);
    }
  });
});

// UPLOAD PROFILE IMAGE ///////
 
const uploadProfileImage = async () => {
  const fileInput = document.getElementById("profile-image"); 
  const file = fileInput?.files[0];
  if (!file) return alert("Please select an image");

  const cloudName = "djpi7uq48";
  const presetName = "Cloud-Practice";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", presetName);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();


    const userRef = doc(db, "users", auth.currentUser.uid);
    await updateDoc(userRef, {
      profImage: data.secure_url,
      imageId: data.public_id
    });


    const profileImg = document.getElementById("profile-img"); 
    if (profileImg) profileImg.src = data.secure_url;

    alert("✅ Profile image updated!");
  } catch (error) {
    console.log(error);
    alert("❌ Failed to upload image");
  }
}

document.getElementById("upload-profile-btn")?.addEventListener("click", uploadProfileImage);


// ADD / EDIT PRODUCTS ///

const productBtn = document.getElementById("product-btn");
const imageInput = document.getElementById("image");
const preview = document.querySelector(".modal img"); 

let editingProductId = null;

const resetModal = () => {
  document.getElementById("title").value = "";
  document.getElementById("category").value = "";
  document.getElementById("desc").value = "";
  imageInput.value = "";
  preview.src = "https://imgs.search.brave.com/LEtrjIFur138--73lmB5a415IP7rgZLUbzANbj4A-Kg/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly90NC5m/dGNkbi5uZXQvanBn/LzExLzkxLzg1LzY1/LzM2MF9GXzExOTE4/NTY1MjBfN05xU0Qx/dVd0TzBvWjhXV0VP/cUR5Snk1cnVMS3VV/SnQuanBn";
  productBtn.innerText = "Add";
  document.getElementById("exampleModalLabel").innerText = "Add Product";
  editingProductId = null;
  bootstrap.Modal.getInstance(document.getElementById("exampleModal"))?.hide();
}

const uploadProductImage = async () => {
  const file = imageInput.files[0];
  if (!file) return null;

  const cloudName = "djpi7uq48";
  const presetName = "Cloud-Practice";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", presetName);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData
    });
    const data = await res.json();
    return { image: data.secure_url, imageId: data.public_id };
  } catch (error) {
    console.log(error);
  }
}


// ///////  Add Or Edit Product ////

const addOrEditProduct = async () => {
  const title = document.getElementById("title").value;
  const description = document.getElementById("desc").value;
  const image = await uploadProductImage();
  const category = document.getElementById("category").value;

  try {
    if (editingProductId) {
      const docRef = doc(db, "products", editingProductId);
      await updateDoc(docRef, { title, category, description, ...(image && { image }) });
      alert("✅ Product Updated");
    } else {
   await addDoc(collection(db, "products"), {
  title,
  category,               
  description,
  image,
  timestamp: serverTimestamp(),
  userId: auth.currentUser.uid,
  likes: ["uid1"],        
  bookmarks: ["uid1"], 
  createdAt: serverTimestamp() 
});

      alert("✅ Product Added");
    }
    resetModal();
    getAllProducts();
  } catch (error) {
    console.log(error);
  }
}

//// UPDATED - LOGIN CHECK BEFORE ADD / EDIT PRODUCT  /////
productBtn?.addEventListener("click", async () => {
  if (!auth.currentUser) {
    alert("❌ Please login first to add a product");
    window.location.href = "/HTML/login.html"; 
    return;
  }

  // User is logged in → proceed to add/edit product
  addOrEditProduct();
});


///// READ MORE OPEN IN NEW PAGE //////

const getDescriptionHTML = (desc, id) => {
  const limit = 60;

  if (!desc || desc.length <= limit) {
    return `<p class="card-text">${desc}</p>`;
  }

  const shortText = desc.substring(0, limit);

  return `
    <p class="card-text">
      <span>${shortText}...</span>
      <br>
      <button class="btn btn-link p-0" onclick="openProductPage('${id}')"> Read More </button>
    </p>
  `;
};

window.openProductPage = (id) => {
  window.open(`detail.html?id=${id}`, "_blank");
};


///// GET ALL PRODUCTS ///

const homeProducts = document.getElementById("home-products");

let selectedCategory = "All";

///// Category buttons ///
document.querySelectorAll("#category-filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    selectedCategory = btn.dataset.category;
    getAllProducts();
  });
});

///// GET ALL PRODUCTS with category filter /////
const getAllProducts = async () => {
  try {
    const productsRef = query(collection(db, "products"));
    const snapshot = await getDocs(productsRef);

    homeProducts.innerHTML = "";
    snapshot.forEach(docSnap => {
      const product = docSnap.data();

      // Filter by category
      if (selectedCategory !== "All" && product.category !== selectedCategory) return;

      const isOwner = auth.currentUser ? product.userId === auth.currentUser.uid : false;
      const liked = auth.currentUser ? product.likes?.includes(auth.currentUser.uid) : false;
      const bookmarked = auth.currentUser ? product.bookmarks?.includes(auth.currentUser.uid) : false;

      homeProducts.innerHTML += `
        <div class="card m-2" style="width: 18rem;">
          <img src="${product.image?.image || '#'}" class="card-img-top">
          <div class="card-body">
            <h5 class="card-title">${product.title}</h5>
            <span class="badge bg-info">${product.category}</span>
            ${getDescriptionHTML(product.description, docSnap.id)}
            <button class="btn btn-sm btn-outline-danger"
              onclick="toggleLike('${docSnap.id}')">
              ❤️ ${product.likes?.length || 0}
            </button>
            <button class="btn btn-sm btn-outline-primary ms-2"
              onclick="toggleBookmark('${docSnap.id}')">
              ${bookmarked ? "🔖 Bookmarked" : "📑 Bookmark"}
            </button>
            <hr>
            ${isOwner ? `
              <button class="btn btn-warning btn-sm"
                onclick="editProduct('${docSnap.id}')">Edit</button>
              <button class="btn btn-danger btn-sm"
                onclick="deleteProduct('${docSnap.id}')">Delete</button>
            ` : ""}
            <p class="text-center"><a class="icon-link icon-link-hover" href="./detail.html?id=${docSnap.id}"> Details
              <svg xmlns="http://www.w3.org/2000/svg" class="bi" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"/>
              </svg>
            </a></p>
          </div>
        </div>
      `;
    });
  } catch (error) {
    console.log(error);
  }
}

if (homeProducts) getAllProducts();


//// EDIT PRODUCT ////////

window.editProduct = async (id) => {
  try {
    const docRef = doc(db, "products", id);
    const snapshot = await getDoc(docRef);
    const data = snapshot.data();
    

    if (data.userId !== auth.currentUser.uid) {
      alert("❌ You can only edit your own product");
      return;
    }

    document.getElementById("category").value = data.category;

    document.getElementById("title").value = data.title;
    document.getElementById("desc").value = data.description;
    preview.src = data.image?.image || preview.src;

    productBtn.innerText = "Update";
    document.getElementById("exampleModalLabel").innerText = "Edit Product";
    editingProductId = id;

    new bootstrap.Modal(document.getElementById("exampleModal")).show();
  } catch (error) {
    console.log(error);
  }
}

//// DELETE PRODUCT  /////

window.deleteProduct = async (id) => {
  try {
    const docRef = doc(db, "products", id);
    const snapshot = await getDoc(docRef);
    const data = snapshot.data();

    if (data.userId !== auth.currentUser.uid) {
      alert("❌ You can only delete your own product");
      return;
    }

    if (!confirm("Are you sure?")) return;

    await deleteDoc(docRef);
    alert("🗑️ Product Deleted");
    getAllProducts();
  } catch (error) {
    console.log(error);
  }
}


//// LIKE ///

window.toggleLike = async (productId) => {
  const userId = auth.currentUser.uid;
  const ref = doc(db, "products", productId);
  const snap = await getDoc(ref);

  if (!snap.exists()) return;

  const data = snap.data();
  let likes = data.likes || [];

  if (likes.includes(userId)) {
    likes = likes.filter(id => id !== userId); 
  } else {
    likes.push(userId); 
  }

  await updateDoc(ref, { likes });
  getAllProducts();
};

// BOOKMARK ///

window.toggleBookmark = async (productId) => {
  const userId = auth.currentUser.uid;
  const ref = doc(db, "products", productId);
  const snap = await getDoc(ref);

  if (!snap.exists()) return;

  const data = snap.data();
  let bookmarks = data.bookmarks || [];

  if (bookmarks.includes(userId)) {
    bookmarks = bookmarks.filter(id => id !== userId);
  } else {
    bookmarks.push(userId);
  }

  await updateDoc(ref, { bookmarks });
  getAllProducts();
};