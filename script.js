const surahSelect = document.getElementById("surahSelect");
const ayahSelect = document.getElementById("ayahSelect");
const ayahText = document.getElementById("ayahText");
const resultDiv = document.getElementById("result");
const recordBtn = document.getElementById("recordBtn");

let currentAyahText = "";

// Load Surahs
fetch("https://api.alquran.cloud/v1/surah")
.then(res => res.json())
.then(data => {
    data.data.forEach(surah => {
        const option = document.createElement("option");
        option.value = surah.number;
        option.textContent = surah.englishName;
        surahSelect.appendChild(option);
    });
});

// When Surah changes
surahSelect.addEventListener("change", () => {
    const surahNumber = surahSelect.value;
    fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`)
    .then(res => res.json())
    .then(data => {
        ayahSelect.innerHTML = "";
        data.data.ayahs.forEach(ayah => {
            const option = document.createElement("option");
            option.value = ayah.numberInSurah;
            option.textContent = "Ayah " + ayah.numberInSurah;
            ayahSelect.appendChild(option);
        });
    });
});

// When Ayah changes
ayahSelect.addEventListener("change", () => {
    const surahNumber = surahSelect.value;
    const ayahNumber = ayahSelect.value;

    fetch(`https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}`)
    .then(res => res.json())
    .then(data => {
        currentAyahText = data.data.text;
        ayahText.textContent = currentAyahText;
    });
});

// Speech Recognition
recordBtn.addEventListener("click", () => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = "ar-SA";
    recognition.start();

    recognition.onresult = function(event) {
        const spokenText = event.results[0][0].transcript;
        const similarity = calculateSimilarity(currentAyahText, spokenText);
        resultDiv.textContent = "Accuracy: " + Math.floor(similarity * 100) + "%";

        if(similarity < 0.8) {
            saveWeakAyah(currentAyahText);
        }
    };
});

// Similarity (Levenshtein)
function calculateSimilarity(a, b) {
    const distance = levenshtein(a, b);
    return 1 - distance / Math.max(a.length, b.length);
}

function levenshtein(a, b) {
    const matrix = [];

    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }

    return matrix[b.length][a.length];
}

function saveWeakAyah(ayah) {
    let weak = JSON.parse(localStorage.getItem("weakAyahs")) || [];
    weak.push(ayah);
    localStorage.setItem("weakAyahs", JSON.stringify(weak));
}