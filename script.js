const themeToggle = document.querySelector(".theme-toggle");
const promptBtn = document.querySelector(".prompt-btn");
const promptForm = document.querySelector(".prompt-form");
const promptInput = document.querySelector(".prompt-input");
const modelSelect = document.getElementById("model-select");
const countSelect = document.getElementById("count-select");
const ratioSelect = document.getElementById("ratio-select");
const gridGallery = document.querySelector(".gallery-grid");

const API_KEY = "0000000000";
// =========================
// Example Prompts
// =========================

const examplePrompts = [
    "A futuristic cityscape at sunset, with flying cars and neon lights, in cyberpunk art.",
    "A serene forest scene with a waterfall and wildlife, in Studio Ghibli style.",
    "A majestic mountain landscape with a beautiful lake and wildlife.",
    "An old steam locomotive travelling through a snowy mountain pass.",
    "A surreal dreamscape with floating islands and a giant moon.",
    "A robot painting in a sunny art studio.",
    "A colorful street market with beautiful textiles and spices.",
    "Astronauts exploring a distant planet with alien plants.",
    "A cozy cabin in the woods during autumn.",
    "A majestic dragon sitting on a cliff overlooking a medieval castle."
];


// =========================
// Theme
// =========================

(() => {
    const savedTheme = localStorage.getItem("theme");

    const systemPrefersDark =
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const isDarkTheme =
        savedTheme === "dark" ||
        (!savedTheme && systemPrefersDark);

    document.body.classList.toggle(
        "dark-theme",
        isDarkTheme
    );

    themeToggle.querySelector("i").className =
        isDarkTheme
            ? "fa-solid fa-sun"
            : "fa-solid fa-moon";
})();


const toggleTheme = () => {

    const isDarkTheme =
        document.body.classList.toggle("dark-theme");

    localStorage.setItem(
        "theme",
        isDarkTheme ? "dark" : "light"
    );

    themeToggle.querySelector("i").className =
        isDarkTheme
            ? "fa-solid fa-sun"
            : "fa-solid fa-moon";
};


// =========================
// Update Image Card
// =========================

const updateImageCard = (imgIndex, imgUrl) => {

    const imgCard =
        document.getElementById(`img-card-${imgIndex}`);

    if (!imgCard) return;

    imgCard.classList.remove("loading");
    imgCard.classList.remove("error");

    imgCard.innerHTML = `
        <img
            src="${imgUrl}"
            class="result-img"
            alt="Generated AI Image"
        >

        <div class="img-overlay">

            <a
                href="${imgUrl}"
                class="img-download-btn"
                download="ai-generated-image.png"
            >
                <i class="fa-solid fa-download"></i>
            </a>

        </div>
    `;
};


// =========================
// Error Card
// =========================

const setErrorCard = (imgIndex, errorMessage) => {

    const imgCard =
        document.getElementById(`img-card-${imgIndex}`);

    if (!imgCard) return;

    imgCard.classList.remove("loading");
    imgCard.classList.add("error");

    imgCard.innerHTML = `
        <div class="status-container">

            <i class="fa-solid fa-triangle-exclamation"></i>

            <p class="status-text">
                ${errorMessage || "Failed to generate image"}
            </p>

        </div>
    `;
};


// =========================
// Generate Images
// =========================


const generateImages = async (
    selectedModel,
    imageCount,
    aspectRatio,
    promptText
) => {
    for (let i = 0; i < imageCount; i++) {
        try {
            const response = await fetch(
                "https://stablehorde.net/api/v2/generate/async",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "apikey": API_KEY,
                        "Client-Agent": "AI-Image-Generator:1.0"
                    },
                    body: JSON.stringify({
                        prompt: promptText,
                        params: {
                            width: 512,
                            height: 512,
                            steps: 20,
                            n: 1
                        }
                    })
                }
            );

            const data = await response.json();

            if (!data.id) {
                throw new Error("Generation request failed");
            }

            let imageUrl = null;

            while (!imageUrl) {
                await new Promise(resolve =>
                    setTimeout(resolve, 3000)
                );

                const result = await fetch(
                    `https://stablehorde.net/api/v2/generate/check/${data.id}`
                );

                const status = await result.json();

                if (status.done) {
                    const finalResult = await fetch(
                        `https://stablehorde.net/api/v2/generate/status/${data.id}`
                    );

                    const finalData = await finalResult.json();

                    imageUrl =
                        finalData.generations[0].img;
                }
            }

            updateImageCard(i, imageUrl);

        } catch (error) {
            console.error(error);
            setErrorCard(i, "Image generation failed");
        }
    }
};

// =========================
// Create Loading Cards
// =========================

const createImageCards = (
    selectedModel,
    imageCount,
    aspectRatio,
    promptText
) => {

    gridGallery.innerHTML = "";

    for (let i = 0; i < imageCount; i++) {

        gridGallery.innerHTML += `
            <div
                class="img-card loading"
                id="img-card-${i}"
                style="aspect-ratio: ${aspectRatio}"
            >

                <div class="status-container">

                    <div class="spinner"></div>

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <p class="status-text">
                        Generating...
                    </p>

                </div>

            </div>
        `;
    }

    generateImages(
        selectedModel,
        imageCount,
        aspectRatio,
        promptText
    );
};


// =========================
// Form Submit
// =========================

const handlePromptSubmit = (event) => {

    event.preventDefault();

    const selectedModel =
        modelSelect.value;

    const imageCount =
        parseInt(countSelect.value) || 1;

    const aspectRatio =
        ratioSelect.value || "1/1";

    const promptText =
        promptInput.value.trim();


    // Check prompt
    if (!promptText) {

        alert("Please enter a prompt.");

        promptInput.focus();

        return;
    }


    createImageCards(
        selectedModel,
        imageCount,
        aspectRatio,
        promptText
    );
};


// =========================
// Random Prompt Button
// =========================

promptBtn.addEventListener(
    "click",
    () => {

        const prompt =
            examplePrompts[
                Math.floor(
                    Math.random() *
                    examplePrompts.length
                )
            ];

        promptInput.value = prompt;

        promptInput.focus();
    }
);


// =========================
// Event Listeners
// =========================

promptForm.addEventListener(
    "submit",
    handlePromptSubmit
);

themeToggle.addEventListener(
    "click",
    toggleTheme
);