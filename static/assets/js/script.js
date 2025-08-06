document.addEventListener("DOMContentLoaded", function () {
    const gradeBody = document.getElementById("grade-body");
    const addRowBtn = document.getElementById("add-row-btn");
    const delRowBtn = document.getElementById("del-row-btn");
    const totalGradeField = document.getElementById("total-grade");

    function calculateGrades() {
        const rows = gradeBody.querySelectorAll("tr");
        let totalWeightedScore = 0;
        let totalWeight = 0;

        rows.forEach((row) => {
            const percentInput = row.querySelector(".percent");
            const scoreInput = row.querySelector(".score");
            const gradeInput = row.querySelector(".grade");

            const weight = parseFloat(percentInput.value);
            const score = parseFloat(scoreInput.value);

            if (!isNaN(weight) && !isNaN(score)) {
                const weighted = (weight * score) / 100;
                gradeInput.value = weighted.toFixed(2);
                totalWeightedScore += weighted;
                totalWeight += weight;
            } else {
                gradeInput.value = "";
            }
        });

        const finalGrade =
            totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;
        totalGradeField.value = totalWeight > 0 ? finalGrade.toFixed(2) : "";
    }

    function attachInputListeners(row) {
        row.querySelectorAll(".percent, .score").forEach((input) => {
            input.addEventListener("input", calculateGrades);
        });
    }

    addRowBtn.addEventListener("click", () => {
        const newRow = document.createElement("tr");
        newRow.innerHTML = `
            <td><input type="text" placeholder="e.g. Exams" maxlength="20" /></td>
            <td><input type="number" class="percent" /></td>
            <td><input type="number" class="score" /></td>
            <td><input type="text" class="grade readonly" readonly /></td>
        `;
        gradeBody.appendChild(newRow);
        attachInputListeners(newRow);
    });

    delRowBtn.addEventListener("click", () => {
        const rows = gradeBody.querySelectorAll("tr");
        if (rows.length > 1) {
            gradeBody.removeChild(rows[rows.length - 1]);
            calculateGrades();
        } else {
            alert("At least one row must remain.");
        }
    });

    function collectGradeData() {
        const rows = document.querySelectorAll("#grade-body tr");
        const data = [];

        rows.forEach((row) => {
            const subject = row.querySelector("input[type='text']").value;
            const weight = row.querySelector(".percent").value;
            const score = row.querySelector(".score").value;

            if (subject && weight && score) {
                data.push({
                    subject,
                    weight,
                    score,
                });
            }
        });

        return data;
    }

    function submitGradesToServer() {
        const gradeData = collectGradeData();

        fetch("/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(gradeData),
        })
            .then((res) => res.json())
            .then((data) => {
                alert("Grades submitted successfully!");
                console.log(data);
            })
            .catch((err) => {
                console.error("Error submitting grades:", err);
            });
    }

    document
        .getElementById("submit-grades-btn")
        .addEventListener("click", submitGradesToServer);

    // Attach listeners to initial row
    attachInputListeners(gradeBody.querySelector("tr"));
});

function fetchGrades() {
    fetch("/grades")
        .then((res) => res.json())
        .then((data) => {
            displayGrades(data);
        })
        .catch((err) => {
            console.error("Error fetching grades:", err);
        });
}

function displayGrades(data) {
    const container = document.getElementById("grade-results");
    container.innerHTML = ""; // Clear previous content

    if (!data.length) {
        container.innerHTML = "<p>No grades found.</p>";
        return;
    }

    let table = `
        <table class="table table-bordered">
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Weight (%)</th>
                    <th>Score</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
    `;

    data.forEach((entry) => {
        table += `
            <tr>
                <td>${entry.subject}</td>
                <td>${entry.weight}</td>
                <td>${entry.score}</td>
                <td>${entry.grade}</td>
            </tr>
        `;
    });

    table += `</tbody></table>`;
    container.innerHTML = table;
}
