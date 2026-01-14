 ///////// mouse move start ////
let cursor = document.getElementById ("cursor");
let cursorInner = document.getElementById("cursorInner");

document.getElementById("body").addEventListener("mousemove", (e)=>{
  gsap.to(cursor, {
    x: e.x,
    y: e.y,
    duration:1,
    ease:"back.out"
  })
})

let elements = document.querySelectorAll(".nav-link , button");

Array.from(elements)?.forEach((ele) => {
  ele.addEventListener("mouseenter", (e) =>{

    gsap.to(cursor, {
      border: "none",
      boxShadow: "none"
    })

    gsap.to(cursorInner, {
      scale: 5,
      opacity: 0.4,
      backgroundColor: "white"
    })

  })
})

Array.from(elements)?.forEach((ele) => {
  ele.addEventListener("mouseleave", (e) =>{
    gsap.to(cursor, {
      border: " 1px solid white",
      boxShadow: "2px 6px 8px rgb(221, 127, 198)"
    })

    gsap.to(cursorInner, {
      scale: 1,
      opacity: 1,
      backgroundColor: "rgb(197, 48, 160)"
    })

  })
})
// ///////// mouse move end ////

////// scroll navbar start ////
let last = 0;

ScrollTrigger.create({
  start: 0,
  end: "max",
  onUpdate: ({ scroll }) => {
    gsap.to(".navbar", {
      y: scroll() > last && scroll() > 100 ? "-100%" : "0%",
      duration: 1,
      ease: "power2.out"
    });
    last = scroll();
  }
});

// ////  name heading //
gsap.to(".title",{
    opacity:0,
    scale:0,
   scrollTrigger:{
    scroller:"body",
    scrub:1
   }
})
////// scroll navbar end ////

//// Dark Mode start  ///////

document.addEventListener("DOMContentLoaded", () => {

  const toggleBtn = document.getElementById("themeToggle");

  if (!toggleBtn) return;

  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    toggleBtn.innerText = "☀️ Light Mode";
  }

//// theme ///

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
      toggleBtn.innerText = "☀️ Light Mode";
    } else {
      localStorage.setItem("theme", "light");
      toggleBtn.innerText = "🌙 Dark Mode";
    }
  });

});
//// Dark Mode end ///////