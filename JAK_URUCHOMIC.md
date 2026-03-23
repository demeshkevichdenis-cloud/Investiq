# 🚀 INSTRUKCJA URUCHOMIENIA - PE Company Profiler Backend

## ✅ Już masz zainstalowane Node.js - świetnie!

---

## 📁 KROK 1: Sprawdź pliki

W folderze **backend/** powinny być te pliki:
- ✅ server.js
- ✅ package.json  
- ✅ .env
- ✅ .env.example

Jeśli czegoś brakuje - napisz!

---

## ⚡ KROK 2: Instalacja bibliotek (JEDNORAZOWO)

### Windows:
1. Otwórz folder **backend**
2. W pasku adresu folderu wpisz: **cmd** i naciśnij Enter
3. W czarnym oknie wpisz:

```bash
npm install
```

Poczekaj ~30 sekund. Zobaczysz instalację bibliotek:
```
added 150 packages...
```

---

## 🎯 KROK 3: Uruchom serwer

W tym samym oknie wpisz:

```bash
npm start
```

### ✅ Jeśli wszystko działa, zobaczysz:

```
🚀 PE Company Profiler API server running on port 3000
📊 Health check: http://localhost:3000/api/health
🔧 API endpoint: http://localhost:3000/api/generate-profile
```

### ⚠️ WAŻNE: 
**ZOSTAW TO OKNO OTWARTE!** Serwer musi działać cały czas, gdy używasz aplikacji.

---

## 🌐 KROK 4: Otwórz frontend

### Otwórz w przeglądarce plik:
```
profiler-with-backend.html
```

### Testuj:
1. Wpisz: **Tesla**
2. Kliknij: **Stwórz profil**
3. Poczekaj 15-20 sekund
4. **Gotowe!** 🎉

---

## 🐛 Rozwiązywanie problemów

### Problem 1: "npm nie jest rozpoznawany..."

**Rozwiązanie:**
1. Sprawdź czy Node.js jest zainstalowany:
   ```bash
   node --version
   ```
2. Jeśli nie działa → zrestartuj komputer
3. Sprawdź ponownie

---

### Problem 2: "Port 3000 jest już zajęty"

**Rozwiązanie:**
1. Zamknij wszystkie programy używające port 3000
2. LUB zmień port w pliku `.env`:
   ```
   PORT=3001
   ```
3. Uruchom ponownie: `npm start`

---

### Problem 3: "Cannot find module..."

**Rozwiązanie:**
1. Usuń folder `node_modules` (jeśli istnieje)
2. Uruchom ponownie:
   ```bash
   npm install
   npm start
   ```

---

### Problem 4: "ANTHROPIC_API_KEY is not set"

**Rozwiązanie:**
1. Sprawdź czy plik `.env` istnieje w folderze backend
2. Otwórz `.env` i sprawdź czy jest tam Twój klucz:
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-B8TPg4E07WAnSt0V2u9RYIGN...
   ```

---

## 🔄 Jak zatrzymać serwer?

W oknie terminala:
- **Windows:** Naciśnij **Ctrl + C**
- Potwierdź: **Y** i Enter

---

## 💡 Wskazówki

### Zawsze gdy chcesz użyć aplikacji:
1. Otwórz folder **backend**
2. Wpisz w pasku adresu: **cmd**
3. W oknie: `npm start`
4. Otwórz **profiler-with-backend.html**

### Autostart (opcjonalnie):
Stwórz plik `start.bat` w folderze backend:
```batch
@echo off
cd /d "%~dp0"
npm start
pause
```

Kliknij ten plik → automatycznie uruchomi serwer!

---

## 📊 Test połączenia

Gdy serwer działa, otwórz w przeglądarce:
```
http://localhost:3000/api/health
```

Powinieneś zobaczyć:
```json
{
  "status": "ok",
  "timestamp": "2025-01-13T12:34:56.789Z"
}
```

Jeśli widzisz to ☝️ - **BACKEND DZIAŁA POPRAWNIE!** ✅

---

## 🎉 To wszystko!

Masz pytania? Napisz dokładnie:
1. Na którym kroku jesteś
2. Jaki błąd widzisz (zrzut ekranu pomaga!)
3. Co pokazuje terminal

Pomogę rozwiązać każdy problem! 🚀
