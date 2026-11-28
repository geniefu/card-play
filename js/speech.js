// Web Speech API Wrapper: Standard English TTS + Optional STT Pronunciation Practice
(function (global) {
  const CardPlay = (global.CardPlay = global.CardPlay || {});

  let preferredVoice = null;
  let currentRate = 0.95;
  let ttsEnabled = true;
  let activeUtterance = null;
  let activeFallbackTimer = null;
  let speakSeq = 0;

  function loadVoices() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return;
    preferredVoice =
      voices.find(function (v) { return /en-US/i.test(v.lang) && /Google|Natural|Samantha|Jenny|Aria|Microsoft/i.test(v.name); }) ||
      voices.find(function (v) { return /en-US/i.test(v.lang); }) ||
      voices.find(function (v) { return /^en/i.test(v.lang); }) ||
      null;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function clearFallbackTimer() {
    if (activeFallbackTimer) {
      clearTimeout(activeFallbackTimer);
      activeFallbackTimer = null;
    }
  }

  function speak(text, opts) {
    const options = opts || {};
    const mySeq = ++speakSeq;
    let finished = false;

    function finishOnce() {
      if (finished || mySeq !== speakSeq) return;
      finished = true;
      clearFallbackTimer();
      activeUtterance = null;
      if (typeof options.onEnd === "function") {
        options.onEnd();
      }
    }

    clearFallbackTimer();

    // If muted or unsupported, still invoke onEnd after a readable pause when requested
    const canSpeak = (ttsEnabled || options.force) &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window;

    if (!canSpeak) {
      if (typeof options.onEnd === "function") {
        const silentDelay = options.silentDelayMs != null ? options.silentDelayMs : 1600;
        activeFallbackTimer = setTimeout(finishOnce, silentDelay);
      }
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const rate = options.rate || currentRate;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = rate;
      utter.pitch = 1.0;
      if (preferredVoice) utter.voice = preferredVoice;

      // Hold reference so browser GC never drops utterance before onend fires
      activeUtterance = utter;
      utter.onend = finishOnce;
      utter.onerror = finishOnce;

      // Safety fallback in case a browser TTS engine silently fails to fire onend
      const maxWaitMs = Math.max(4500, Math.round((String(text).length * 140) / rate) + 3000);
      activeFallbackTimer = setTimeout(finishOnce, maxWaitMs);

      window.speechSynthesis.speak(utter);
    } catch (e) {
      finishOnce();
    }
  }

  function stopSpeaking() {
    speakSeq++;
    clearFallbackTimer();
    activeUtterance = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function setRate(rate) {
    currentRate = Number(rate) || 0.95;
  }

  function getRate() {
    return currentRate;
  }

  function setTtsEnabled(flag) {
    ttsEnabled = Boolean(flag);
    if (!ttsEnabled) stopSpeaking();
  }

  function isTtsEnabled() {
    return ttsEnabled;
  }

  function isSttSupported() {
    if (typeof window === "undefined") return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function computeSimilarity(expected, spoken) {
    const expWords = normalizeText(expected).split(" ").filter(Boolean);
    const spkWords = normalizeText(spoken).split(" ").filter(Boolean);
    if (!expWords.length) return 0;
    const spkSet = new Set(spkWords);
    let matched = 0;
    expWords.forEach(function (w) {
      if (spkSet.has(w)) matched++;
    });
    return Math.round((matched / expWords.length) * 100);
  }

  function startPronunciationCheck(expectedSentence, callbacks) {
    const cb = callbacks || {};
    if (!isSttSupported()) {
      if (cb.onUnsupported) cb.onUnsupported("目前瀏覽器不支援語音辨識（建議使用 Chrome 或 Edge），可直接使用朗讀練習。");
      return null;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 2;

    rec.onstart = function () {
      if (cb.onStart) cb.onStart();
    };
    rec.onresult = function (event) {
      const result = event.results[0];
      let bestTranscript = result[0].transcript;
      let bestScore = computeSimilarity(expectedSentence, bestTranscript);
      for (let i = 1; i < result.length; i++) {
        const s = computeSimilarity(expectedSentence, result[i].transcript);
        if (s > bestScore) {
          bestScore = s;
          bestTranscript = result[i].transcript;
        }
      }
      if (cb.onResult) {
        cb.onResult({
          transcript: bestTranscript,
          score: bestScore,
          passed: bestScore >= 60
        });
      }
    };
    rec.onerror = function (event) {
      if (cb.onError) cb.onError(event.error || "speech-error");
    };
    rec.onend = function () {
      if (cb.onEnd) cb.onEnd();
    };
    rec.start();
    return rec;
  }

  CardPlay.Speech = {
    speak: speak,
    stopSpeaking: stopSpeaking,
    setRate: setRate,
    getRate: getRate,
    setTtsEnabled: setTtsEnabled,
    isTtsEnabled: isTtsEnabled,
    isSttSupported: isSttSupported,
    computeSimilarity: computeSimilarity,
    startPronunciationCheck: startPronunciationCheck
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CardPlay.Speech;
  }
})(typeof window !== "undefined" ? window : globalThis);
