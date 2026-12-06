
// Store survey responses
let surveyResponses = [];

// Randomized answer choices
const satisfactionOptions = [
    "Very Satisfied",
    "Satisfied",
    "Neutral",
    "Dissatisfied",
    "Very Dissatisfied"
];

// Shuffle answer choices
function shuffleOptions(options) {
    return [...options].sort(() => Math.random() - 0.5);
}

// Display randomized satisfaction choices
function loadSatisfactionOptions() {
    const container = document.getElementById("satisfaction-options");

    const randomizedOptions = shuffleOptions(satisfactionOptions);

    randomizedOptions.forEach(option => {
        const label = document.createElement("label");
        label.innerHTML = `
            <input type="radio" name="satisfaction"
            value="${option}" required>
            ${option}
        `;

        container.appendChild(label);
    });
}

// Display Logic
// Show improvement question when customer is dissatisfied
document.querySelectorAll('input[name="recommend"]').forEach(input => {
    input.addEventListener("change", updateSurveyLogic);
});

document.getElementById("satisfaction-options")
    .addEventListener("change", updateSurveyLogic);

function updateSurveyLogic() {
    const satisfaction = document.querySelector(
        'input[name="satisfaction"]:checked'
    )?.value;

    const recommendation = document.querySelector(
        'input[name="recommend"]:checked'
    )?.value;

    const improvementQuestion = document.getElementById(
        "improvement-question"
    );

    const dissatisfied = [
        "Dissatisfied",
        "Very Dissatisfied"
    ];

    if (
        dissatisfied.includes(satisfaction) ||
        recommendation === "No"
    ) {
        improvementQuestion.hidden = false;
    } else {
        improvementQuestion.hidden = true;
        document.getElementById("improvement").value = "";
    }

    updateProgress();
}

// Skip Logic
// Show additional question only for frequent users
document.getElementById("frequency")
    .addEventListener("change", function () {

        const additionalQuestion = document.getElementById(
            "additional-question"
        );

        if (
            this.value === "Daily" ||
            this.value === "Weekly"
        ) {
            additionalQuestion.hidden = false;
        } else {
            additionalQuestion.hidden = true;
            document.getElementById("favorite").value = "";
        }

        updateProgress();
    });

// Update progress bar
function updateProgress() {
    const questions = [
        document.querySelector('input[name="satisfaction"]:checked'),
        document.querySelector('input[name="recommend"]:checked'),
        document.getElementById("frequency").value
    ];

    const answered = questions.filter(Boolean).length;
    const progress = (answered / 3) * 100;

    document.getElementById("progress-bar").style.width =
        progress + "%";
}

// Survey Submission
document.getElementById("survey-form")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        const satisfaction = document.querySelector(
            'input[name="satisfaction"]:checked'
        )?.value;

        const recommendation = document.querySelector(
            'input[name="recommend"]:checked'
        )?.value;

        const frequency = document.getElementById("frequency").value;

        const improvementQuestion = document.getElementById(
            "improvement-question"
        );

        const additionalQuestion = document.getElementById(
            "additional-question"
        );

        const improvement = document.getElementById("improvement").value;
        const favorite = document.getElementById("favorite").value;

        const errorMessage = document.getElementById("error-message");

        // Validate required responses
        if (!satisfaction || !recommendation || !frequency) {
            errorMessage.textContent =
                "Please answer all required questions.";
            return;
        }

        // Validate conditional responses
        if (
            !improvementQuestion.hidden &&
            improvement.trim() === ""
        ) {
            errorMessage.textContent =
                "Please explain what we could improve.";
            return;
        }

        if (
            !additionalQuestion.hidden &&
            favorite.trim() === ""
        ) {
            errorMessage.textContent =
                "Please tell us what you like most.";
            return;
        }

        errorMessage.textContent = "";

        // Save survey responses
        const response = {
            satisfaction: satisfaction,
            recommendation: recommendation,
            improvement: improvementQuestion.hidden
                ? "N/A" : improvement,
            frequency: frequency,
            favorite: additionalQuestion.hidden
                ? "N/A" : favorite
        };

        surveyResponses.push(response);

        // Display completion message
        document.getElementById("survey-form").hidden = true;
        document.getElementById("thank-you").hidden = false;

        document.getElementById("progress-bar").style.width = "100%";
    });

// Export responses to CSV
document.getElementById("download-button")
    .addEventListener("click", function () {

        const headers = [
            "Satisfaction",
            "Recommendation",
            "Improvement",
            "Frequency",
            "Favorite Feature"
        ];

        const rows = surveyResponses.map(response => [
            response.satisfaction,
            response.recommendation,
            response.improvement,
            response.frequency,
            response.favorite
        ]);

        function escapeCSV(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }

        const csv = [
            headers,
            ...rows
        ].map(row =>
            row.map(escapeCSV).join(",")
        ).join("\n");

        const file = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const link = document.createElement("a");
        const url = URL.createObjectURL(file);

        link.href = url;
        link.download = "survey-responses.csv";
        link.click();

        URL.revokeObjectURL(url);
    });

// Initialize survey
loadSatisfactionOptions();
updateProgress();
