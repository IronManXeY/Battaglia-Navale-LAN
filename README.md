#  Battaglia Navale LAN

Gioco di **Battaglia Navale multiplayer in LAN**, realizzato con **React + Node.js + Socket.IO**, completamente **containerizzato con Docker**.

Due giocatori sulla **stessa rete locale** possono creare o unirsi a una stanza, piazzare le navi e giocare in tempo reale dal browser.

## 📑 Indice

-  [Caratteristiche](#Caratteristiche)
-  [Requisiti](#Requisiti)
-  [Avvio rapido](#Avvio-rapido)
  - [Clona il repository](#Clona-il-repository)
  - [Avvia l'applicazione](#Avvia-l'applicazione)
  - [Apri il browser](#Apri-il-browser)
-  [Giocare in LAN](#Giocare-in-LAN)
-  [Arrestare l'applicazione](#Arrestare-l'applicazione)
-  [Struttura del progetto](#Struttura-del-progetto)
-  [Tecnologie utilizzate](#Tecnologie-utilizzate)
-  [Note](#Note)
-  [Licenza](#Licenza)
-  [Autore](#Autore)

---

##  Caratteristiche

*  Multiplayer LAN in tempo reale
*  Regole classiche della Battaglia Navale
*  Flotta personalizzata:

  * 2 navi da 2
  * 1 nave da 3
  * 1 nave da 4
  * 1 nave da 5
*  Rotazione navi con tasto **R**
*  Preview del piazzamento
*  Le navi non possono toccarsi lato-lato
*  Conferma disposizione prima di iniziare
*  Turni automatici, colpi visibili
*  Messaggio finale di vittoria / sconfitta
*  Avvio con **un solo comando Docker**
*  Funziona su **Windows, macOS e Linux**

---

##  Requisiti

È necessario **solo Docker**.

*  Windows 10/11 → Docker Desktop (con WSL2)
*  macOS (Intel o Apple Silicon) → Docker Desktop
*  Linux → Docker Engine + Docker Compose

 [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)

---

##  Avvio rapido

###  Clona il repository

```bash
git clone https://github.com/IronManXeY/Battaglia-Navale-LAN.git
cd Battaglia-Navale-LAN
```

Oppure scarica lo ZIP e apri la cartella.

---

###  Avvia l'applicazione

```bash
docker compose up --build
```

📌 La prima volta può richiedere 1–3 minuti.

---

###  Apri il browser

Sul computer host:

```
http://localhost:8080
```

---

##  Giocare in LAN (altri dispositivi)

1. Trova l'indirizzo IP del computer host:

### macOS / Linux

```bash
ipconfig getifaddr en0
```

### Windows

```powershell
ipconfig
```

Esempio IP:

```
192.168.1.42
```

2. Sugli altri dispositivi nella stessa rete:

```
http://192.168.1.42:8080
```

📱 Funziona anche da smartphone e tablet.

---

##  Arrestare l'applicazione

```bash
docker compose down
```

Per fermare e cancellare anche i volumi:

```bash
docker compose down -v
```

---

##  Struttura del progetto

```
battaglia-navale-lan/
├── docker-compose.yml
├── server/
│   ├── Dockerfile
│   ├── src/
│   └── package.json
└── web/
    ├── Dockerfile
    ├── src/
    └── package.json
```

---

##  Tecnologie utilizzate

* **Frontend**: React, Vite, Tailwind CSS
* **Backend**: Node.js, Express, Socket.IO
* **Networking**: WebSocket (Socket.IO)
* **Container**: Docker & Docker Compose

---

##  Note

* Il gioco è pensato per **rete locale (LAN)**
* Non è richiesto account o login
* Nessun dato viene salvato su disco

---

##  Licenza

MIT License

---

##  Autore

Sviluppato da **Alessandro** 

Progetto ideale per:

* esame universitario
* portfolio
* demo multiplayer

---

Buon divertimento! 
