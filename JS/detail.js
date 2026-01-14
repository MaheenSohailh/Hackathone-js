import {
  auth,
  db,
  doc,
  getDoc,
  deleteDoc,
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy,
  serverTimestamp
} from "../firebase.config.js";

// URL se product id ////
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// DOM /////
const productImage = document.getElementById("product-image");
const productTitle = document.getElementById("product-title");
const productDescription = document.getElementById("product-description");
const ownerActions = document.getElementById("owner-actions");
const productDateTime = document.getElementById("product-datetime");

// FETCH PRODUCT ////
const fetchProduct = async () => {
  if (!productId) {
    productTitle.innerText = "Product not found";
    return;
  }

  try {
    const ref = doc(db, "products", productId);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      productTitle.innerText = "Product not found";
      return;
    }

    const data = snap.data();

    productImage.src = data.image?.image || "#";
    productTitle.innerText = data.title;
    productDescription.innerText = data.description;


if (data.createdAt) {
  const dateObj = data.createdAt.toDate();
  productDateTime.innerText =
    `Posted on ${dateObj.toLocaleDateString()} at ${dateObj.toLocaleTimeString()}`;
} else {
  productDateTime.innerText = "";
}
  
    // OWNER ACTIONS ////
    if (auth.currentUser && auth.currentUser.uid === data.userId) {
      ownerActions.innerHTML = `
        <button class="btn btn-danger btn-sm"
          onclick="deleteProduct('${productId}')">
          Delete
        </button>
      `;
    }

  } catch (err) {
    console.log(err);
    productTitle.innerText = "Error loading product";
  }
};

auth.onAuthStateChanged(fetchProduct);

// DELETE PRODUCT
window.deleteProduct = async (id) => {
  if (!confirm("Are you sure?")) return;

  try {
    const ref = doc(db, "products", id);
    const snap = await getDoc(ref);

    if (snap.data().userId !== auth.currentUser.uid) {
      alert("❌ You can only delete your own product");
      return;
    }

    await deleteDoc(ref);
    alert("🗑️ Product Deleted");
    window.location.href = "/index.html";
  } catch (error) {
    console.log(error);
  }
};


// user comment /////

const blogId = new URLSearchParams(window.location.search).get("id");

const commentsContainer = document.getElementById("comments-container");
const commentForm = document.getElementById("comment-form");
const commentInput = document.getElementById("comment-input");

commentForm.dataset.blogId = blogId;

// Fetch Comments  //////
const fetchComments = async (blogId) => {
  if (!commentsContainer) return;

  const commentsRef = collection(db, "blogs", blogId, "comments");
  const snapshot = await getDocs(query(commentsRef, orderBy("timestamp", "asc")));

  commentsContainer.innerHTML = "";
  snapshot.forEach(docSnap => {
    const comment = docSnap.data();
 commentsContainer.innerHTML += `
  <div class="mb-2 border-bottom pb-1">
    <p class="mb-0">
      <b>${comment.userName}</b>
      <span class="text-muted small">
        • ${comment.date || ""} ${comment.time || ""}
      </span>
    </p>
    <p class="mb-1">${comment.text}</p>
  </div>
`;

  });
};

// Add Comment /////////
const addComment = async (blogId, text) => {
  if (!auth.currentUser) return alert("Please login to comment");
  if (!text) return alert("Comment cannot be empty");

  try {
  
    let userName = auth.currentUser.displayName;
    if (!userName) {
      const userRef = doc(db, "users", auth.currentUser.uid);
      const userSnap = await getDoc(userRef);
      userName = userSnap.exists() ? userSnap.data()?.name : "Anonymous";
    }

 await addDoc(collection(db, "blogs", blogId, "comments"), {
  userId: auth.currentUser.uid,
  userName,
  text,
  timestamp: serverTimestamp(),         
  date: new Date().toLocaleDateString(), 
  time: new Date().toLocaleTimeString() 
});

    commentInput.value = "";
    fetchComments(blogId);

  } catch (err) {
    console.log(err);
  }
};


commentForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  addComment(blogId, commentInput.value);
});

if (blogId) fetchComments(blogId);