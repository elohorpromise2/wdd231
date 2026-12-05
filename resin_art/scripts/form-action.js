
import "./main.js";

// Find the area where submitted information will appear
const submissionDetails = document.querySelector("#submission-details");

// Read the submitted information from the page URL
const searchParams = new URLSearchParams(window.location.search);

const name = searchParams.get("name")?.trim() || "";
const interest = searchParams.get("interest")?.trim() || "";
const message = searchParams.get("message")?.trim() || "";

// Create elements safely using textContent
function addDetail(list, label, value) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");

    term.textContent = label;
    description.textContent = value;

    list.append(term, description);
}

// Display the submitted information
if (name && interest && message) {
    const heading = document.createElement("h2");
    heading.textContent = "Your Submission";

    const detailsList = document.createElement("dl");
    detailsList.className = "submission-list";

    addDetail(detailsList, "Your name", name);
    addDetail(detailsList, "Area of interest", interest);
    addDetail(detailsList, "Your message", message);

    submissionDetails.replaceChildren(heading, detailsList);

} else {
    const notice = document.createElement("p");

    notice.textContent =
        "No complete submission was found. Please return to the homepage and complete the interest form.";

    submissionDetails.replaceChildren(notice);
}
