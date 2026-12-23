// The word game on Home. It lives in its own file because the site's security rule blocks scripts written inside the page.
(() => {
  const darjaPhrases = [
    { ar: "عسلامة", latin: "asslema", meaning: "Hello — a warm Tunisian greeting", example: "Asslema! Chniya a7welek?" },
    { ar: "لاباس؟", latin: "labas?", meaning: "How are you? / Are you well?", example: "Labas, el 7amdoullah!" },
    { ar: "يعطيك الصحة", latin: "ya3tik es-sa77a", meaning: "Thank you — may God give you health", example: "Ya3tik es-sa77a!" },
    { ar: "باهي", latin: "behi", meaning: "Good, fine or okay", example: "El jaw behi elyoum." },
    { ar: "بنين", latin: "bnin", meaning: "Delicious", example: "El kosksi bnin!" },
    { ar: "يزّي", latin: "yezzi", meaning: "That’s enough", example: "Yezzi, 3aychek." },
    { ar: "نحبّك", latin: "n7ebbek", meaning: "I love you", example: "N7ebbek ya Tounes!" },
    { ar: "بلاهي", latin: "bellehi", meaning: "Please", example: "Bellehi,3awenni." }
  ];

  const flipCard = document.getElementById("darjaFlipCard");
  const phraseArabic = document.getElementById("phraseArabic");
  const phraseLatin = document.getElementById("phraseLatin");
  const phraseMeaning = document.getElementById("phraseMeaning");
  const phraseExample = document.getElementById("phraseExample");
  const phraseButtons = document.querySelectorAll(".phrase-choice");
  let phraseIndex = 0;

  function showPhrase(index) {
    phraseIndex = (index + darjaPhrases.length) % darjaPhrases.length;
    const phrase = darjaPhrases[phraseIndex];
    flipCard.classList.remove("flipped");
    showFace(false);
    phraseArabic.textContent = phrase.ar;
    phraseLatin.textContent = phrase.latin;
    phraseMeaning.textContent = phrase.meaning;
    phraseExample.textContent = `“${phrase.example}”`;
    document.getElementById("phrase-counter").textContent = `Phrase ${phraseIndex + 1} of ${darjaPhrases.length}`;
    document.getElementById("phrase-status").textContent = `Phrase ${phraseIndex + 1} of ${darjaPhrases.length}: ${phrase.latin}`;

    phraseButtons.forEach((button, buttonIndex) => {
      const selected = buttonIndex === phraseIndex;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function showFace(showingMeaning) {
    flipCard.querySelector(".darja-card-front").setAttribute("aria-hidden", String(showingMeaning));
    flipCard.querySelector(".darja-card-back").setAttribute("aria-hidden", String(!showingMeaning));
    flipCard.setAttribute("aria-pressed", String(showingMeaning));
  }
  function flipPhrase() {
    const showingMeaning = flipCard.classList.toggle("flipped");
    showFace(showingMeaning);
    document.getElementById("phrase-status").textContent = showingMeaning
      ? phraseMeaning.textContent : phraseLatin.textContent;
  }
  flipCard.addEventListener("click", flipPhrase);
  flipCard.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      flipPhrase();
    }
  });

  phraseButtons.forEach(button => {
    button.addEventListener("click", () => {
      showPhrase(Number(button.dataset.index));
    });
  });

  document.getElementById("previousPhrase").addEventListener("click", () => showPhrase(phraseIndex - 1));
  document.getElementById("nextPhrase").addEventListener("click", () => showPhrase(phraseIndex + 1));
  document.getElementById("randomPhrase").addEventListener("click", () => {
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * darjaPhrases.length);
    } while (randomIndex === phraseIndex);
    showPhrase(randomIndex);
  });

  showPhrase(0);
})();
