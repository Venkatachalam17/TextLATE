from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from deep_translator import GoogleTranslator
import requests

app = FastAPI(title="TEXTLATE API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Cache supported languages at startup (e.g., {"english": "en", "tamil": "ta", ...})
SUPPORTED_LANGUAGES: dict[str, str] = GoogleTranslator().get_supported_languages(as_dict=True)

COMMON_TAMIL_TRANSLATIONS: dict[str, str] = {
    "hello": "வணக்கம்",
    "hi": "வணக்கம்",
    "good morning": "காலை வணக்கம்",
    "good night": "இனிய இரவு",
    "thank you": "நன்றி",
    "thanks": "நன்றி",
    "please": "தயவுசெய்து",
    "welcome": "வரவேற்கிறோம்",
    "yes": "ஆம்",
    "no": "இல்லை",
    "goodbye": "பிரியாவிடை",
    "how are you?": "நீங்கள் எப்படி இருக்கிறீர்கள்?",
    "i love you": "நான் உன்னை காதலிக்கிறேன்",
}


class TranslateRequest(BaseModel):
    text: str
    source_lang: str = "auto"
    target_lang: str = "ta"


class TranslateResponse(BaseModel):
    translated_text: str
    source_lang: str
    target_lang: str


def translate_with_google(text: str, source_lang: str, target_lang: str) -> str:
    response = requests.get(
        "https://translate.googleapis.com/translate_a/single",
        params={
            "client": "gtx",
            "sl": source_lang,
            "tl": target_lang,
            "dt": "t",
            "q": text,
        },
        timeout=4,
    )
    response.raise_for_status()
    result = response.json()
    return "".join(part[0] for part in result[0] if part[0])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "TEXTLATE"}


@app.get("/api/languages")
def get_languages():
    formatted = [
        {"code": code, "name": name.title()}
        for name, code in sorted(SUPPORTED_LANGUAGES.items(), key=lambda x: x[0])
    ]
    return {"languages": formatted}


@app.post("/api/translate", response_model=TranslateResponse)
def translate_text(payload: TranslateRequest):
    clean_text = payload.text.strip()
    if not clean_text:
        raise HTTPException(status_code=400, detail="Please enter text to translate.")

    if payload.target_lang == "auto":
        raise HTTPException(status_code=400, detail="Target language cannot be Auto-Detect.")

    local_translation = COMMON_TAMIL_TRANSLATIONS.get(clean_text.lower())
    if payload.target_lang == "ta" and local_translation:
        return TranslateResponse(
            translated_text=local_translation,
            source_lang=payload.source_lang,
            target_lang=payload.target_lang,
        )

    try:
        translated = translate_with_google(
            clean_text,
            payload.source_lang,
            payload.target_lang,
        )
    except (requests.RequestException, KeyError, IndexError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Translation service is unavailable. Please try again later.",
        ) from exc

    if not translated:
        raise HTTPException(status_code=502, detail="Empty translation returned.")

    return TranslateResponse(
        translated_text=translated,
        source_lang=payload.source_lang,
        target_lang=payload.target_lang,
    )