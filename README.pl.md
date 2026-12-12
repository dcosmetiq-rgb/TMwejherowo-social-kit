# Toastmasters Social Kit (po polsku)

Metoda i zestaw narzędzi do prowadzenia social mediów i PR klubu Toastmasters z pomocą agenta AI: od czwartkowych zdjęć ze spotkania do poniedziałkowego albumu, rolki i wpisów, w kilka godzin tygodniowo.

Stworzone w **Toastmasters Wejherowo**. Pierwszy miesiąc: od 9 do 16 osób na zdjęciu grupowym, 19 979 wyświetleń na Facebooku z 28 wpisów, obserwujący ze 152 do 210, bez płatnych reklam. Szczegóły (po angielsku): [docs/CASE-STUDY.md](docs/CASE-STUDY.md).

> Projekt nieoficjalny, niezwiązany z Toastmasters International. „Toastmasters International” i logo Toastmasters to znaki towarowe Toastmasters International. Korzystając z nich, trzymaj się [zasad marki TI](https://www.toastmasters.org/resources/brand-portal).

## Trzy sposoby

| Masz | Zacznij od | Dostajesz |
|---|---|---|
| Telefon i darmowe konto Claude | [docs/FREE-CLAUDE.md](docs/FREE-CLAUDE.md) | notatkę o klubie i gotowe polecenia: album, przypomnienie, pytanie, karuzela, przegląd tygodnia |
| Komputer, bez agenta AI | [docs/METHODOLOGY.md](docs/METHODOLOGY.md), `templates/`, `render/` | metodę, szablony planu i skrypty do grafik i rolek w barwach Toastmasters |
| Claude Code | całe repozytorium | agenta (`.claude/skills/club-social`), który prowadzi cotygodniowy cykl, a Ty akceptujesz każdy wpis |

## Metoda w minutę

1. **Jeden cel:** każdy wpis ma przyprowadzić gościa na najbliższe spotkanie. Mierz zapisy i ludzi na sali, nie polubienia.
2. **Poniedziałek:** album zdjęć z ostatniego spotkania. Albumy dały 6 razy więcej kliknięć niż każdy inny format.
3. **Czwartek 12:00:** przypomnienie o spotkaniu, co tydzień z nowym hakiem, i reakcje członków w pierwszej godzinie.
4. **Pytania z niskim progiem:** „Kawa czy herbata? Napisz jedną literę”, odpowiedzi czytane na spotkaniu.
5. **AI przyspiesza, człowiek decyduje:** tylko imiona, identyfikatory zamazane, nic bez akceptacji.
6. **Przegląd co poniedziałek**, wniosek na piśmie, jedna zmiana w miesiącu.

## Start z Claude Code

```bash
cp club.config.example.pl.json club.config.json
cd render && npm i && cd ..
python3 -m pip install numpy scipy pillow
python3 render/music.py
brew install ffmpeg whisper-cpp
```

Otwórz Claude Code w folderze i napisz: **„skonfiguruj klub”**. Po spotkaniu wrzuć zdjęcia i filmy do `meetings/<RRRR-MM-DD>/` i napisz: **„przygotuj content z meetings/2026-12-03”**. Agent pisze wpisy w języku z `club.config.json` (`"language": "pl"`), a teksty na grafikach bierze z `labels`.

## Prywatność i logo

Zdjęcia, filmy, transkrypcje i gotowe wpisy zostają na Twoim komputerze (`meetings/`, `posts/`, `club/photos/` są w `.gitignore`). Logo Toastmasters nie jest dołączone: pobierz je z Brand Portal i wrzuć do `brand/`.

Licencja: MIT.
