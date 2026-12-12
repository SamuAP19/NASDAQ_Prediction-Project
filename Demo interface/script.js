/*Model Parameters*/
// Baseline probability: 53.7%
const B = Math.log(0.537 / 0.463);

// Selected features and trained coefficients
const F = [
    {
        k: "Gold",
        n: "Gold return",
        d: "Overnight change in gold futures",
        w: 0.0616
    },
    {
        k: "NXPI",
        n: "NXP Semiconductors",
        d: "Yesterday's return of NXPI",
        w: -0.0404
    },
    {
        k: "AMGN",
        n: "Amgen",
        d: "Yesterday's return of AMGN",
        w: -0.0377
    },
    {
        k: "ROP",
        n: "Roper Technologies",
        d: "Yesterday's return of ROP",
        w: -0.0366
    }
];


/* 2. INITIALIZATION*/
const $ = id => document.getElementById(id);
const sl = $("sl");


/* 3. LOGISTIC REGRESSION*/

// Convert log-odds into probability
const sigmoid = z => 1 / (1 + Math.exp(-z));

// Format positive and negative values
const fmt = x =>
    (x > 0 ? "+" : x < 0 ? "−" : "") +
    Math.abs(x).toFixed(1);


/* 4. CREATE FEATURE SLIDERS*/

F.forEach((f, i) => {

    sl.insertAdjacentHTML("beforeend", `
        <div class="row">

            <label>
                ${f.n}
                <span id="o${i}"></span>
            </label>

            <small>${f.d}</small>

            <input
                type="range"
                min="-3"
                max="3"
                step="0.1"
                value="0"
                id="s${i}"
                aria-label="${f.n}"
            >

        </div>
    `);

});


/* 5. UPDATE PREDICTION*/

function updatePrediction() {

    // Start from baseline log-odds
    let z = B;

    // Calculate each feature's contribution
    let contributions = [];

    F.forEach((f, i) => {

        const x = +$("s" + i).value;

        // Display current slider value
        $("o" + i).textContent = fmt(x) + "σ";

        // Feature contribution to log-odds
        const contribution = f.w * x;

        z += contribution;

        // Individual probability change
        const baseline = sigmoid(B);
        const prediction = sigmoid(B + contribution);

        const difference = (prediction - baseline) * 100;

        contributions.push({
            name: f.k,
            difference: difference
        });

    });


    /*6. DISPLAY FEATURE CONTRIBUTIONS*/

    let html = "";

    contributions.forEach(c => {

        const width = Math.min(
            50,
            Math.abs(c.difference) * 6
        );

        const isNegative = c.difference < 0;

        html += `
            <div class="ct">

                <span>${c.name}</span>

                <div class="cb">
                    <i style="
                        left: ${isNegative ? 50 - width : 50}%;
                        width: ${width}%;
                        background: var(--${isNegative ? "dn" : "up"});
                    "></i>
                </div>

                <span style="text-align:right">
                    ${fmt(c.difference)} pts
                </span>

            </div>
        `;

    });

    $("ct").innerHTML = html;


    /* 7. DISPLAY FINAL PREDICTION*/

    const probability = sigmoid(z);

    // Display probability
    $("p").textContent =
        (probability * 100).toFixed(1) + "%";

    // Update probability bar
    $("b").style.width =
        probability * 100 + "%";

    // Display prediction direction
    const verdict = $("v");

    verdict.textContent =
        probability >= 0.5
            ? "▲ Predicts UP"
            : "▼ Predicts DOWN";

    verdict.style.color =
        probability >= 0.5
            ? "var(--up)"
            : "var(--dn)";

    // Confidence = probability of the side the model picked (50% to 100%)
    const confidence = Math.max(probability, 1 - probability);

    $("cf").textContent = (confidence * 100).toFixed(1) + "%";

    // Bar shows how far the confidence is from a coin flip (50%) toward certain (100%)
    $("cfb").style.width = (confidence - 0.5) * 200 + "%";

    $("cfn").textContent =
        confidence < 0.55 ? "Low: barely better than a coin flip."
        : confidence < 0.65 ? "Moderate: a slight lean."
        : "High: a strong lean.";

}


/*8. SET SLIDER VALUES*/

function setSliders(values) {

    values.forEach((value, i) => {
        $("s" + i).value = value;
    });

    updatePrediction();

}


/*9. RANDOM DAY GENERATOR */

function randomDay() {

    return F.map(() => {

        // Box-Muller transformation
        const u1 = Math.random() || 1e-9;
        const u2 = Math.random();

        const normal =
            Math.sqrt(-2 * Math.log(u1)) *
            Math.cos(2 * Math.PI * u2);

        // Restrict values to slider range
        return Math.max(
            -3,
            Math.min(3, normal)
        ).toFixed(1);

    });

}


/*10. PRESET BUTTON */

document.querySelectorAll("[data-p]").forEach(button => {

    button.addEventListener("click", () => {

        const preset = button.dataset.p;

        if (preset === "gold") {

            // Strong gold rally
            setSliders([2.5, 0, 0, 0]);

        }

        else if (preset === "chips") {

            // Yesterday's stock rally
            setSliders([0, 2, 2, 2]);

        }

        else if (preset === "reset") {

            // Return all features to normal
            setSliders([0, 0, 0, 0]);

        }

        else if (preset === "rnd") {

            // Generate a random trading day
            setSliders(randomDay());

        }

    });

});


/*11. SLIDER EVENT LISTENERS*/

sl.addEventListener("input", updatePrediction);


/*12. INITIAL PREDICTION*/

updatePrediction();


/* ---- MODEL COMPARISON (test set results from 06_models_big) ---- */
const BASE = 0.5595; // share of up days in the test set
const M = [
    {n: "Always predict “up” (baseline)", a: BASE, p: BASE, r: 1, f: 2 * BASE / (1 + BASE), auc: 0.5, pr: BASE, base: true},
    {n: "Logistic regression (this demo)", a: 0.5620, p: 0.5645, r: 0.9502, f: 0.7083, auc: 0.5829, pr: 0.6461, best: true},
    {n: "Gradient boosting", a: 0.4886, p: 0.5419, r: 0.5566, f: 0.5491, auc: 0.4814, pr: 0.5533},
    {n: "Random forest", a: 0.5089, p: 0.5498, r: 0.6742, f: 0.6057, auc: 0.5056, pr: 0.5959},
    {n: "SGD classifier", a: 0.5443, p: 0.5785, r: 0.6833, f: 0.6266, auc: 0.5333, pr: 0.5871}
];

$("mt").innerHTML =
    "<thead><tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th><th>ROC AUC</th><th>PR AUC</th></tr></thead><tbody>" +
    M.map(m => `<tr class="${m.best ? "best" : m.base ? "base" : ""}"><td>${m.n}</td>` +
        [m.a, m.p, m.r, m.f, m.auc, m.pr].map(v => `<td class="n">${v.toFixed(3)}</td>`).join("") + "</tr>").join("") +
    "</tbody>";

// Bars: scale 0.40 to 0.65, dashed line marks 0.50 (coin flip)
$("mb").innerHTML = M.map(m => {
    const w = Math.max(0, Math.min(100, (m.auc - 0.4) / 0.25 * 100));
    return `<div class="mb"><span>${m.n.replace(" (baseline)", "").replace(" (this demo)", "")}</span>` +
        `<div class="tr"><u></u><i style="width:${w}%;background:${m.auc < 0.5 ? "var(--dn)" : "var(--ac)"}"></i></div>` +
        `<b>${m.auc.toFixed(3)}</b></div>`;
}).join("");
