let myLeads = []
const btn = document.getElementById("input-btn")
const inputEL = document.getElementById("input-el") 
const list = document.getElementById("list")
const deleteAll = document.getElementById("deleteAll")
const leadsSaved= JSON.parse(localStorage.getItem('myLeads'))
let save = document.getElementById("save")

notify = (message)=> {
    const notification = document.createElement("div")
    notification.className = ("notification")
    notification.textContent = message;
    document.body.appendChild(notification)

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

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
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.target ="_blank"; 
        a.textContent = leads[i].length > 60 ? leads[i].substring(0, 57) + '...' : leads[i];
        a.title = leads[i];
        a.rel = "noopener noreferrer";
        a.href = leads[i];
        list.appendChild(li);
        li.appendChild(a);

        const deleteEach = document.createElement("button");
        deleteEach.textContent = "❌";
        deleteEach.className = "deleteEach"
            deleteEach.addEventListener("click", () => {
            const confirmDelete = confirm("Are you sure you want to delete this lead?");
            if (confirmDelete) {
                deleteLead(i);
            }
        });
        li.appendChild(deleteEach)
    }
}

function deleteLead(index) {
    myLeads.splice(index, 1);
    localStorage.setItem("myLeads", JSON.stringify(myLeads));
    render(myLeads);
}

deleteAll.addEventListener("click", ()=>{
    localStorage.removeItem(myLeads)
    myLeads = []
    render(myLeads)
})

btn.addEventListener("click", ()=>{
    if (!inputEL.value.trim()) {
        notify("Please enter a valid URL or note");
    } else{
        myLeads.push(inputEL.value.trim().substring(0, 2000))
        inputEL.value = ""
        localStorage.setItem('myLeads', JSON.stringify(myLeads))
        render(myLeads)
    }
});




