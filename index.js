let myLeads = []
const btn = document.getElementById("input-btn")
const inputEL = document.getElementById("input-el") 
const list = document.getElementById("list")
const deleteBtn = document.getElementById("delete")
const leadsSaved= JSON.parse(localStorage.getItem('myLeads'))
let save = document.getElementById("save")

if (leadsSaved){
    myLeads = leadsSaved
    render(myLeads)
}

save.addEventListener("click", ()=>{
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        myLeads.push(tabs[0].url)
        localStorage.setItem("myLeads", JSON.stringify(myLeads))
    render(myLeads)  
    })
})

function render(leads){
    list.innerHTML= ""
    for (let i = 0; i < leads.length; i++) {
        const li = document.createElement("li")
        const a = document.createElement("a")
        a.target ="_blank"
        a.href = leads[i]
        a.textContent = leads[i]
        list.appendChild(li)
        li.appendChild(a)
    }
}

deleteBtn.addEventListener("click", ()=>{
    localStorage.removeItem("myLeads")
    myLeads = []
    render(myLeads)
})

btn.addEventListener("click", ()=>{
     myLeads.push(inputEL.value)
     inputEL.value = ""
     localStorage.setItem('myLeads', JSON.stringify(myLeads))
     render(myLeads)
});

// btn.addEventListener("click", ()=>{
//     if (inputEL.value.trim() === "") {
//         alert("Please enter a URL or note!");
//         return;
//     }
//     myLeads.push(inputEL.value)
//     // ... rest of code
// });
